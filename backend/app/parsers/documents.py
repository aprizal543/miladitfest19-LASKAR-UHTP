"""Bounded text extraction; no CV bytes are written to persistent storage."""

import re
from dataclasses import dataclass
from io import BytesIO
from zipfile import BadZipFile, ZipFile

import pdfplumber
from docx import Document
from docx.table import Table
from pypdf import PdfReader

MAX_UPLOAD = 10 * 1024 * 1024
MAX_PAGES = 10
MAX_DOCX_UNCOMPRESSED = 50 * 1024 * 1024
MAX_CV_CHARS = 50_000
MAX_JD_CHARS = 15_000

EMAIL = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE = re.compile(r"(?<!\w)(?:\+62|62|0)8(?:[\s().-]*\d){8,11}(?!\w)")
PROFILE = re.compile(r"https?://(?:www\.)?(?:linkedin\.com/in|github\.com)/[^\s]+", re.I)


class DocumentError(ValueError):
    def __init__(self, code: str):
        self.code = code
        super().__init__(code)


@dataclass(frozen=True)
class EvidenceBlock:
    evidence_id: str
    source: str
    text: str
    page: int | None = None
    paragraph: int | None = None


@dataclass(frozen=True)
class ParsedDocument:
    text: str
    evidence: tuple[EvidenceBlock, ...]


def _normalize(value: str) -> str:
    return " ".join(value.split())


def _redact(value: str) -> str:
    value = EMAIL.sub("[KONTAK]", value)
    value = PHONE.sub("[KONTAK]", value)
    return PROFILE.sub("[KONTAK]", value)


def _assemble(blocks: list[EvidenceBlock], limit: int) -> ParsedDocument:
    if not blocks:
        raise DocumentError("no_text")
    text = "\n".join(block.text for block in blocks)
    if len(text) > limit:
        raise DocumentError("text_too_long")
    return ParsedDocument(text=text, evidence=tuple(blocks))


def _pdf(data: bytes) -> ParsedDocument:
    if not data.startswith(b"%PDF-"):
        raise DocumentError("invalid_signature")
    try:
        reader = PdfReader(BytesIO(data), strict=True)
        if reader.is_encrypted:
            raise DocumentError("encrypted_document")
        if len(reader.pages) > MAX_PAGES:
            raise DocumentError("too_many_pages")
        blocks = []
        with pdfplumber.open(BytesIO(data)) as pdf:
            for page_no, page in enumerate(pdf.pages, 1):
                for index, line in enumerate((page.extract_text() or "").splitlines(), 1):
                    clean = _redact(_normalize(line))
                    if clean:
                        blocks.append(
                            EvidenceBlock(f"cv-p{page_no}-b{index}", "cv", clean, page=page_no)
                        )
                        if sum(len(block.text) for block in blocks) > MAX_CV_CHARS:
                            raise DocumentError("text_too_long")
        return _assemble(blocks, MAX_CV_CHARS)
    except DocumentError:
        raise
    except Exception as exc:
        raise DocumentError("invalid_document") from exc


def _docx(data: bytes) -> ParsedDocument:
    if not data.startswith(b"PK\x03\x04"):
        raise DocumentError("invalid_signature")
    try:
        with ZipFile(BytesIO(data)) as archive:
            members = archive.infolist()
            if (
                len(members) > 2_000
                or sum(info.file_size for info in members) > MAX_DOCX_UNCOMPRESSED
            ):
                raise DocumentError("docx_decompression_limit")
            if "word/document.xml" not in archive.namelist():
                raise DocumentError("invalid_document")
        document = Document(BytesIO(data))
        blocks = []
        index = 0
        for element in document.iter_inner_content():
            paragraphs = (
                [element]
                if not isinstance(element, Table)
                else [
                    paragraph
                    for row in element.rows
                    for cell in row.cells
                    for paragraph in cell.paragraphs
                ]
            )
            for paragraph in paragraphs:
                clean = _redact(_normalize(paragraph.text))
                if clean:
                    index += 1
                    blocks.append(EvidenceBlock(f"cv-b{index}", "cv", clean, paragraph=index))
                    if sum(len(block.text) for block in blocks) > MAX_CV_CHARS:
                        raise DocumentError("text_too_long")
        return _assemble(blocks, MAX_CV_CHARS)
    except DocumentError:
        raise
    except (BadZipFile, ValueError, KeyError, OSError) as exc:
        raise DocumentError("invalid_document") from exc


def parse_cv(filename: str, data: bytes) -> ParsedDocument:
    if not data:
        raise DocumentError("empty_document")
    if len(data) > MAX_UPLOAD:
        raise DocumentError("upload_too_large")
    extension = filename.lower().rsplit(".", 1)[-1]
    if extension == "pdf":
        return _pdf(data)
    if extension == "docx":
        return _docx(data)
    raise DocumentError("unsupported_media")


def parse_job_description(value: str) -> ParsedDocument:
    if len(value) > MAX_JD_CHARS:
        raise DocumentError("jd_too_long")
    blocks = []
    for index, line in enumerate(value.splitlines(), 1):
        clean = _redact(_normalize(line))
        if clean:
            blocks.append(EvidenceBlock(f"jd-b{index}", "jd", clean, paragraph=index))
    return _assemble(blocks, MAX_JD_CHARS)
