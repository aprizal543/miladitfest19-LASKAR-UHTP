"""Deterministic skill, evidence, priority, and recommendation rules."""

from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import UTC, datetime
from uuid import NAMESPACE_URL, uuid5


def _key(value: str) -> str:
    return re.sub(r"\s+", " ", value.strip()).casefold().replace("®", "").replace("™", "")


@dataclass(frozen=True)
class SkillNormalization:
    source_text: str
    canonical_name: str | None
    alias_used: str | None
    provenance: str | None


def normalize_skill(
    source_text: str,
    canonical_skills: list[str],
    verified_aliases: dict[str, tuple[str, str]],
) -> SkillNormalization:
    """Normalize only exact canonical names and explicitly verified aliases."""
    candidates = {_key(name): name for name in canonical_skills}
    key = _key(source_text)
    canonical = candidates.get(key)
    if canonical is not None:
        return SkillNormalization(source_text, canonical, None, "canonical")
    alias = verified_aliases.get(key)
    if alias is not None and alias[0] in canonical_skills:
        return SkillNormalization(source_text, alias[0], source_text, alias[1])
    # Label lowongan sering berupa kalimat ("Wajib menguasai Python untuk analisis data").
    # Cocokkan nama kanonis atau alias terverifikasi sebagai kata utuh; hanya dipakai kalau
    # tepat satu skill yang ditemukan, supaya kalimat berisi beberapa skill tidak ditebak.
    # Nama terpanjang dicocokkan dulu lalu dibuang dari teks, supaya "pemasaran digital"
    # tidak ikut terbaca sebagai "pemasaran".
    candidates = [
        *((_key(n), n, None, "contained") for n in canonical_skills),
        *((k, v[0], k, v[1]) for k, v in verified_aliases.items() if v[0] in canonical_skills),
    ]
    found: dict[str, tuple[str | None, str]] = {}
    text = key
    for name, canonical, alias_text, provenance in sorted(candidates, key=lambda c: -len(c[0])):
        pattern = rf"(?<!\w){re.escape(name)}(?!\w)"
        if re.search(pattern, text):
            found.setdefault(canonical, (alias_text, provenance))
            text = re.sub(pattern, " ", text)
    if len(found) == 1:
        canonical, (alias_text, provenance) = next(iter(found.items()))
        return SkillNormalization(source_text, canonical, alias_text, provenance)
    return SkillNormalization(source_text, None, None, None)


def _negative(text: str, skill: str) -> bool:
    folded = _key(text)
    negative = re.compile(r"\b(belum|tidak|tanpa|bukan|belum pernah|tidak pernah)\b")
    return any(
        negative.search(sentence) and _key(skill) in sentence
        for sentence in re.split(r"[.!?;\n]", folded)
    )


def classify_evidence(
    requirements: list[dict],
    candidates: list[dict],
    profile: dict,
    canonical_skills: list[str],
    aliases: dict[str, tuple[str, str]],
) -> list[dict]:
    facts = {item["fact_id"]: item for item in profile.get("facts", [])}
    blocks = {item["evidence_id"]: item for item in profile.get("evidence_blocks", [])}
    by_requirement: dict[str, list[dict]] = {}
    for candidate in candidates:
        by_requirement.setdefault(candidate["requirement_id"], []).append(candidate)

    result = []
    for requirement in requirements:
        requirement_id = requirement["requirement_id"]
        linked = []
        valid = []
        for candidate in by_requirement.get(requirement_id, []):
            fact = facts.get(candidate["fact_id"])
            block = blocks.get(candidate["evidence_id"])
            if fact is None or block is None or fact.get("confirmation") != "confirmed":
                continue
            quote = " ".join(candidate["quote"].split())
            source = " ".join(block.get("quote", "").split())
            if (
                not quote
                or quote not in source
                or candidate["evidence_id"] not in fact.get("evidence_refs", [])
            ):
                continue
            linked.append((candidate, fact))
            valid.append(candidate)

        label = requirement["text"]
        skill_match = normalize_skill(label, canonical_skills, aliases)
        target_skill = skill_match.canonical_name or label
        explicit_matches = []
        negative = False
        for candidate, fact in linked:
            source_quote = blocks[candidate["evidence_id"]].get("quote", "")
            source_text = f"{fact.get('text', '')} {source_quote}"
            negative = negative or _negative(source_text, target_skill)
            fact_skill = normalize_skill(fact.get("text", ""), canonical_skills, aliases)
            if (
                fact.get("category") == "skill"
                and fact_skill.canonical_name is not None
                and _key(fact_skill.canonical_name) == _key(target_skill)
            ):
                explicit_matches.append(fact)

        if explicit_matches and not negative:
            status, action = "supported", "maintain"
            rationale = "Keahlian disebutkan secara eksplisit pada fakta CV yang dikonfirmasi."
        elif not linked:
            status, action = "not_found", "clarify"
            rationale = (
                "Bukti belum ditemukan pada CV yang dikirim; hal ini tidak menyatakan "
                "pengguna tidak menguasainya."
            )
        elif negative:
            status, action = "uncertain", "clarify"
            rationale = "CV memuat pernyataan negatif atau bertentangan sehingga perlu konfirmasi."
        elif linked and any(
            re.search(re.escape(target_skill), fact.get("text", ""), re.IGNORECASE)
            for _candidate, fact in linked
        ):
            status, action = "insufficient", "improve_cv"
            rationale = "Keahlian disebut pada konteks CV, tetapi rincian bukti perlu diperjelas."
        else:
            status, action = "uncertain", "clarify"
            rationale = (
                "Kutipan tersedia, tetapi keterkaitan maknanya belum dapat dibuktikan "
                "secara deterministik."
            )

        result.append(
            {
                "requirement_id": requirement_id,
                "evidence_refs": sorted({candidate["evidence_id"] for candidate in valid}),
                "validated_quotes": sorted({candidate["quote"] for candidate in valid}),
                "status": status,
                "importance": requirement["importance"],
                "action": action,
                "rationale": rationale,
            }
        )
    return result


def build_priorities(requirements: list[dict], mappings: list[dict]) -> list[dict]:
    mapping_by_id = {item["requirement_id"]: item for item in mappings}
    priorities = []
    groups: dict[str, list[dict]] = {}
    for requirement in requirements:
        group_id = requirement.get("alternative_group_id")
        key = (
            f"or:{group_id}"
            if group_id and requirement.get("alternative_logic") == "or"
            else f"req:{requirement['requirement_id']}"
        )
        groups.setdefault(key, []).append(requirement)
    for group in groups.values():
        related = [mapping_by_id[item["requirement_id"]] for item in group]
        ids = [item["requirement_id"] for item in group]
        label = " atau ".join(item["text"] for item in group)
        if len(group) > 1 and any(item["status"] == "supported" for item in related):
            action = "maintain"
            rationale = (
                "Satu alternatif yang memenuhi grup OR telah didukung bukti; "
                "alternatif lain bukan syarat tambahan."
            )
        elif all(item["status"] == "insufficient" for item in related):
            action = "improve_cv"
            rationale = "Bukti yang berhubungan tersedia, tetapi perlu diperjelas pada CV."
        elif all(item["status"] == "supported" for item in related):
            action = "maintain"
            rationale = "Persyaratan didukung oleh fakta CV yang dikonfirmasi."
        else:
            action = "clarify"
            rationale = (
                "Konfirmasikan keterampilan atau bukti yang relevan sebelum menentukan "
                "langkah belajar."
            )
        priorities.append(
            {
                "skill_id": None,
                "skill_label": label,
                "related_requirement_ids": ids,
                "action": action,
                "rationale": rationale,
            }
        )
    return priorities


def build_learning_needs(
    session_id: str,
    analysis_revision: int,
    requirements: list[dict],
    mappings: list[dict],
    canonical_skills: list[str] | None = None,
    aliases: dict[str, tuple[str, str]] | None = None,
) -> list[dict]:
    mapping_by_id = {item["requirement_id"]: item for item in mappings}
    grouped: dict[str, list[dict]] = {}
    for requirement in requirements:
        group_id = requirement.get("alternative_group_id")
        key = (
            f"or:{group_id}"
            if group_id and requirement.get("alternative_logic") == "or"
            else f"req:{requirement['requirement_id']}"
        )
        grouped.setdefault(key, []).append(requirement)

    result = []
    for key, members in grouped.items():
        first = members[0]
        relevant = [mapping_by_id[item["requirement_id"]] for item in members]
        if all(item["status"] == "supported" for item in relevant) or (
            key.startswith("or:") and any(item["status"] == "supported" for item in relevant)
        ):
            continue
        normalized_members = [
            normalize_skill(member["text"], canonical_skills or [], aliases or {})
            for member in members
        ]
        # Hanya keterampilan di taksonomi yang bisa dipelajari lewat kursus. Syarat pendidikan,
        # pengalaman kerja, industri, atau domisili tetap tampil di analisis tahap 4.
        if not any(item.canonical_name for item in normalized_members):
            continue
        need_id = uuid5(NAMESPACE_URL, f"fixkarier:{session_id}:{analysis_revision}:{key}")
        status = (
            "uncertain"
            if any(item["status"] == "uncertain" for item in relevant)
            else (
                "insufficient"
                if any(item["status"] == "insufficient" for item in relevant)
                else "not_found"
            )
        )
        normalized_names = []
        alias_notes = []
        for normalized in normalized_members:
            # Kartu hanya menampilkan nama skill; teks persyaratan lengkap ada di tahap 4.
            name = normalized.canonical_name
            if name and name not in normalized_names:
                normalized_names.append(name)
            if normalized.alias_used and normalized.canonical_name:
                alias_notes.append(
                    f"{normalized.source_text} → {normalized.canonical_name} "
                    f"({normalized.provenance})"
                )
        reason = (
            "Kandidat ini menunggu keputusan pengguna; bukti yang belum ditemukan "
            "tidak otomatis berarti kebutuhan belajar."
        )
        if alias_notes:
            reason += " Normalisasi alias yang ditinjau: " + "; ".join(alias_notes) + "."
        result.append(
            {
                "learning_need_id": str(need_id),
                "requirement_id": first["requirement_id"],
                "skill_names": normalized_names,
                "alternative_group_id": first.get("alternative_group_id"),
                "alternative_logic": first.get("alternative_logic"),
                "evidence_status": status,
                "reason": reason,
                "confirmation_state": "pending",
            }
        )
    return result


def build_grounded_suggestions(profile: dict, mappings: list[dict]) -> list[dict]:
    """Create safe prompts to clarify existing confirmed facts; never reuse free-form LLM text."""
    facts = {item["fact_id"]: item for item in profile.get("facts", [])}
    suggestions = []
    seen: set[str] = set()
    for mapping in mappings:
        for fact_id in mapping.get("fact_refs", []):
            fact = facts.get(fact_id)
            if not fact or fact.get("confirmation") != "confirmed" or fact_id in seen:
                continue
            seen.add(fact_id)
            suggestions.append(
                {
                    "suggestion": f"Perjelas konteks fakta yang telah dikonfirmasi: {fact['text']}",
                    "fact_refs": [fact_id],
                    "rationale": (
                        "Saran hanya merujuk fakta CV yang telah dikonfirmasi; tambahkan "
                        "rincian hanya jika benar."
                    ),
                }
            )
    return suggestions


def new_learning_need_id(session_id: str, analysis_revision: int, key: str) -> str:
    return str(uuid5(NAMESPACE_URL, f"fixkarier:{session_id}:{analysis_revision}:{key}"))


@dataclass(frozen=True)
class RankedCourse:
    course: dict
    rank: float
    skill_relevance: float


def rank_courses(
    courses: list[dict],
    learning_needs: list[dict],
    requirements: dict[str, dict],
    preferences: dict,
    *,
    now: datetime | None = None,
) -> list[RankedCourse]:
    now = now or datetime.now(UTC)
    willing = [
        item for item in learning_needs if item.get("confirmation_state") == "willing_to_learn"
    ]
    ranked: list[RankedCourse] = []
    for course in courses:
        if not course.get("eligible") or not course.get("skill_tags"):
            continue
        if course.get("metadata_verified_at") is None or course.get("next_check_at") is None:
            continue
        if course["next_check_at"] <= now:
            continue
        price = course.get("access_price_amount")
        # Kursus gratis lolos anggaran apa pun, apa pun mata uangnya.
        if preferences.get("max_budget") is not None and price != 0:
            if price is None or course.get("currency") != preferences.get("currency"):
                continue
            if price > preferences["max_budget"]:
                continue
        language = course.get("language")
        if preferences.get("language_mandatory") and (
            language is None or _key(language) != _key(preferences.get("language", ""))
        ):
            continue
        duration = course.get("duration_minutes")
        if preferences.get("duration_mandatory") and (
            duration is None or duration > preferences.get("max_duration_minutes", 0)
        ):
            continue
        difficulty = course.get("difficulty")
        if preferences.get("difficulty_mandatory") and (
            difficulty is None or _key(difficulty) != _key(preferences.get("difficulty", ""))
        ):
            continue

        skill_scores = []
        matched_skills: set[str] = set()
        for need in willing:
            alternatives = [_key(name) for name in need.get("skill_names", [])]
            matched = [
                name
                for name in alternatives
                if any(_key(tag) == name for tag in course["skill_tags"])
            ]
            if matched:
                matched_skills.update(matched)
                weights = [
                    float(course.get("skill_weights", {}).get(name, 1.0)) for name in matched
                ]
                score = (
                    max(weights)
                    if need.get("alternative_logic") == "or"
                    else sum(weights) / len(alternatives)
                )
                if score > 0:
                    skill_scores.append(score)
        if not skill_scores:
            continue
        skill_relevance = sum(skill_scores) / len(willing)
        linked_importance = [
            requirements[need["requirement_id"]].get("importance", "unspecified")
            for need in willing
            if need["requirement_id"] in requirements
            and any(_key(name) in matched_skills for name in need.get("skill_names", []))
        ]
        importance_values = {"required": 1.0, "preferred": 0.6, "unspecified": 0.5}
        importance = sum(importance_values[value] for value in linked_importance) / max(
            1, len(linked_importance)
        )
        difficulty_preference = preferences.get("difficulty")
        levels = ["beginner", "intermediate", "advanced"]
        aliases = {"pemula": "beginner", "menengah": "intermediate", "lanjut": "advanced"}
        normalized_course_level = aliases.get(_key(difficulty or ""), _key(difficulty or ""))
        normalized_target_level = aliases.get(
            _key(difficulty_preference or ""), _key(difficulty_preference or "")
        )
        if not difficulty_preference or not difficulty:
            difficulty_fit = 0.5
        elif normalized_course_level == normalized_target_level:
            difficulty_fit = 1.0
        elif (
            normalized_course_level in levels
            and normalized_target_level in levels
            and abs(levels.index(normalized_course_level) - levels.index(normalized_target_level))
            == 1
        ):
            difficulty_fit = 0.5
        else:
            difficulty_fit = 0.0
        known_prereqs = course.get("prerequisite_fit")
        prerequisite_fit = 0.5 if known_prereqs is None else float(known_prereqs)
        fit = (difficulty_fit + prerequisite_fit) / 2
        target_duration = preferences.get("max_duration_minutes")
        time_fit = (
            0.5
            if not target_duration or not duration
            else 1.0
            if duration <= target_duration
            else max(0.0, target_duration / duration)
        )
        preferred_language = preferences.get("language")
        language_fit = (
            0.5
            if not preferred_language or not language
            else 1.0
            if _key(language) == _key(preferred_language)
            else 0.0
        )
        rank = (
            0.5 * skill_relevance
            + 0.2 * importance
            + 0.15 * fit
            + 0.1 * time_fit
            + 0.05 * language_fit
        )
        ranked.append(RankedCourse(course, rank, skill_relevance))
    ranked.sort(
        key=lambda row: (
            -row.skill_relevance,
            -row.course["metadata_verified_at"].timestamp(),
            row.course["course_id"],
        )
    )
    return ranked
