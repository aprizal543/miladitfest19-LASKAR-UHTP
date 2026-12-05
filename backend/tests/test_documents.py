from io import BytesIO

import pytest
from docx import Document
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from app.parsers import documents
from app.parsers.documents import DocumentError, parse_cv, parse_job_description


def pdf_bytes(text="Pendidikan 2022-2026"):
    writer = PdfWriter()
    page = writer.add_blank_page(width=612, height=792)
    font = DictionaryObject(
        {
            NameObject("/Type"): NameObject("/Font"),
            NameObject("/Subtype"): NameObject("/Type1"),
            NameObject("/BaseFont"): NameObject("/Helvetica"),
        }
    )
    page[NameObject("/Resources")] = DictionaryObject(
        {NameObject("/Font"): DictionaryObject({NameObject("/F1"): writer._add_object(font)})}
    )
    stream = DecodedStreamObject()
    stream.set_data(f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode("ascii"))
    page[NameObject("/Contents")] = writer._add_object(stream)
    out = BytesIO()
    writer.write(out)
    return out.getvalue()


def docx_bytes():
    document = Document()
    document.add_paragraph("Kuliah 2022–2026. Sertifikasi 2025.")
    table = document.add_table(rows=1, cols=1)
    table.cell(
        0, 0
    ).text = "Magang 2023-2024; 081234567890; nama@example.com; https://github.com/nama"
    out = BytesIO()
    document.save(out)
    return out.getvalue()


def test_pdf_text_and_evidence():
    parsed = parse_cv("cv.pdf", pdf_bytes())
    assert "2022-2026" in parsed.text
    assert parsed.evidence[0].evidence_id == "cv-p1-b1"
    assert parsed.evidence[0].page == 1


def test_docx_order_redaction_and_year_ranges():
    parsed = parse_cv("cv.docx", docx_bytes())
    assert "2022–2026" in parsed.text
    assert "2023-2024" in parsed.text
    assert "2025" in parsed.text
    assert parsed.text.index("Kuliah") < parsed.text.index("Magang")
    assert "081234567890" not in parsed.text
    assert "nama@example.com" not in parsed.text
    assert "https://github.com/nama" not in parsed.text
    assert "[KONTAK]" in parsed.text
    assert all(block.text in parsed.text for block in parsed.evidence)


@pytest.mark.parametrize(
    ("filename", "data", "code"),
    [
        ("cv.pdf", b"not a PDF", "invalid_signature"),
        ("cv.docx", b"PK\x03\x04wrong archive", "invalid_document"),
        ("cv.docx", b"not zip", "invalid_signature"),
        ("cv.txt", b"hello", "unsupported_media"),
        ("cv.pdf", b"", "empty_document"),
        ("cv.pdf", b"%PDF-1.7 bad", "invalid_document"),
    ],
)
def test_invalid_documents(filename, data, code):
    with pytest.raises(DocumentError, match=code):
        parse_cv(filename, data)


def test_upload_limit_precedes_parsing():
    with pytest.raises(DocumentError, match="upload_too_large"):
        parse_cv("cv.pdf", b"X" * (10 * 1024 * 1024 + 1))


def test_pdf_page_limit():
    writer = PdfWriter()
    for _ in range(11):
        writer.add_blank_page(width=612, height=792)
    out = BytesIO()
    writer.write(out)
    with pytest.raises(DocumentError, match="too_many_pages"):
        parse_cv("cv.pdf", out.getvalue())


def test_empty_pdf_is_rejected_as_scan_or_no_text():
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    out = BytesIO()
    writer.write(out)
    with pytest.raises(DocumentError, match="no_text"):
        parse_cv("cv.pdf", out.getvalue())


def test_encrypted_pdf_is_rejected():
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)
    writer.encrypt("synthetic-password")
    out = BytesIO()
    writer.write(out)
    with pytest.raises(DocumentError, match="encrypted_document"):
        parse_cv("cv.pdf", out.getvalue())


def test_docx_decompression_limit_precedes_extraction(monkeypatch):
    monkeypatch.setattr(documents, "MAX_DOCX_UNCOMPRESSED", 100)
    with pytest.raises(DocumentError, match="docx_decompression_limit"):
        parse_cv("cv.docx", docx_bytes())


def test_cv_text_length_limit(monkeypatch):
    monkeypatch.setattr(documents, "MAX_CV_CHARS", 10)
    with pytest.raises(DocumentError, match="text_too_long"):
        parse_cv("cv.docx", docx_bytes())


def test_job_description_limit_and_evidence():
    parsed = parse_job_description("Python wajib\nSQL diutamakan")
    assert [block.evidence_id for block in parsed.evidence] == ["jd-b1", "jd-b2"]
    with pytest.raises(DocumentError, match="jd_too_long"):
        parse_job_description("x" * 15_001)


def test_no_temporary_file_created(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    parse_cv("cv.pdf", pdf_bytes())
    assert list(tmp_path.iterdir()) == []
