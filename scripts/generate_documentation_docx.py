from __future__ import annotations

import datetime as dt
import re
import zipfile
from pathlib import Path
from xml.sax.saxutils import escape


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "APPLICATION_DOCUMENTATION.md"
OUTPUT = ROOT / "docs" / "Dokumentasi-Aplikasi-GCS.docx"


def parse_markdown(text: str) -> list[dict[str, object]]:
    blocks: list[dict[str, object]] = []
    in_code = False
    code_lines: list[str] = []

    for raw_line in text.splitlines():
        line = raw_line.rstrip("\n")

        if line.strip().startswith("```"):
            if in_code:
                blocks.append({"type": "code", "lines": code_lines[:]})
                code_lines = []
                in_code = False
            else:
                in_code = True
            continue

        if in_code:
            code_lines.append(line)
            continue

        if not line.strip():
            blocks.append({"type": "blank"})
            continue

        heading_match = re.match(r"^(#{1,6})\s+(.*)$", line)
        if heading_match:
            level = len(heading_match.group(1))
            blocks.append({"type": "heading", "level": level, "text": heading_match.group(2).strip()})
            continue

        bullet_match = re.match(r"^(\s*)-\s+(.*)$", line)
        if bullet_match:
            indent = len(bullet_match.group(1)) // 2
            blocks.append({"type": "bullet", "indent": indent, "text": bullet_match.group(2).strip()})
            continue

        numbered_match = re.match(r"^(\s*)(\d+)\.\s+(.*)$", line)
        if numbered_match:
            indent = len(numbered_match.group(1)) // 2
            blocks.append(
                {
                    "type": "numbered",
                    "indent": indent,
                    "number": numbered_match.group(2),
                    "text": numbered_match.group(3).strip(),
                }
            )
            continue

        blocks.append({"type": "paragraph", "text": line})

    return blocks


def inline_runs(text: str) -> str:
    parts: list[str] = []
    pattern = re.compile(r"`([^`]+)`")
    last = 0

    for match in pattern.finditer(text):
        if match.start() > last:
            parts.append(text_run(text[last : match.start()]))
        parts.append(text_run(match.group(1), font="Consolas", size=20))
        last = match.end()

    if last < len(text):
        parts.append(text_run(text[last:]))

    return "".join(parts) or text_run("")


def text_run(text: str, *, bold: bool = False, size: int | None = None, font: str | None = None) -> str:
    escaped = escape(text)
    props: list[str] = []

    if bold:
        props.append("<w:b/>")
    if size is not None:
        props.append(f'<w:sz w:val="{size}"/>')
        props.append(f'<w:szCs w:val="{size}"/>')
    if font is not None:
        props.append(f'<w:rFonts w:ascii="{font}" w:hAnsi="{font}"/>')

    rpr = f"<w:rPr>{''.join(props)}</w:rPr>" if props else ""
    return f'<w:r>{rpr}<w:t xml:space="preserve">{escaped}</w:t></w:r>'


def paragraph(text: str, *, style: str | None = None, size: int | None = None, bold: bool = False, indent: int = 0) -> str:
    ppr: list[str] = []
    if style:
        ppr.append(f'<w:pStyle w:val="{style}"/>')
    if indent:
        left = 720 * indent
        ppr.append(f'<w:ind w:left="{left}"/>')
    ppr_xml = f"<w:pPr>{''.join(ppr)}</w:pPr>" if ppr else "<w:pPr/>"
    return f"<w:p>{ppr_xml}{text_run(text, bold=bold, size=size)}</w:p>"


def paragraph_with_inline(text: str, *, style: str | None = None, indent: int = 0) -> str:
    ppr: list[str] = []
    if style:
        ppr.append(f'<w:pStyle w:val="{style}"/>')
    if indent:
        left = 720 * indent
        ppr.append(f'<w:ind w:left="{left}"/>')
    ppr_xml = f"<w:pPr>{''.join(ppr)}</w:pPr>" if ppr else "<w:pPr/>"
    return f"<w:p>{ppr_xml}{inline_runs(text)}</w:p>"


def code_paragraph(line: str) -> str:
    return (
        "<w:p>"
        "<w:pPr>"
        '<w:ind w:left="720"/>'
        "</w:pPr>"
        f"{text_run(line, font='Consolas', size=18)}"
        "</w:p>"
    )


def document_body(blocks: list[dict[str, object]]) -> str:
    pieces: list[str] = []
    heading_sizes = {1: 34, 2: 28, 3: 24, 4: 22, 5: 20, 6: 20}

    for block in blocks:
        kind = block["type"]

        if kind == "blank":
            pieces.append("<w:p><w:pPr/></w:p>")
        elif kind == "heading":
            level = int(block["level"])
            pieces.append(paragraph(str(block["text"]), bold=True, size=heading_sizes.get(level, 20)))
        elif kind == "bullet":
            indent = int(block["indent"])
            pieces.append(paragraph_with_inline(f"- {block['text']}", indent=indent))
        elif kind == "numbered":
            indent = int(block["indent"])
            number = block["number"]
            pieces.append(paragraph_with_inline(f"{number}. {block['text']}", indent=indent))
        elif kind == "code":
            for line in block["lines"]:
                pieces.append(code_paragraph(str(line)))
        else:
            pieces.append(paragraph_with_inline(str(block["text"])))

    pieces.append(
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" '
        'w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>'
    )

    return "".join(pieces)


def build_document_xml(markdown_text: str) -> str:
    blocks = parse_markdown(markdown_text)
    body = document_body(blocks)
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" '
        'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
        'xmlns:o="urn:schemas-microsoft-com:office:office" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" '
        'xmlns:v="urn:schemas-microsoft-com:vml" '
        'xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" '
        'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
        'xmlns:w10="urn:schemas-microsoft-com:office:word" '
        'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
        'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" '
        'xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml" '
        'xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" '
        'xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" '
        'xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml" '
        'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" '
        'mc:Ignorable="w14 w15 wp14"><w:body>'
        f"{body}"
        "</w:body></w:document>"
    )


def content_types_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
"""


def package_rels_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"""


def document_rels_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>
"""


def core_xml() -> str:
    now = dt.datetime.now(dt.UTC).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
 xmlns:dc="http://purl.org/dc/elements/1.1/"
 xmlns:dcterms="http://purl.org/dc/terms/"
 xmlns:dcmitype="http://purl.org/dc/dcmitype/"
 xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Dokumentasi Aplikasi Produksi Pupuk Organik Cair</dc:title>
  <dc:creator>Codex</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">{now}</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">{now}</dcterms:modified>
</cp:coreProperties>
"""


def app_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
 xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Office Word</Application>
  <DocSecurity>0</DocSecurity>
  <ScaleCrop>false</ScaleCrop>
  <Company>GCS</Company>
  <LinksUpToDate>false</LinksUpToDate>
  <SharedDoc>false</SharedDoc>
  <HyperlinksChanged>false</HyperlinksChanged>
  <AppVersion>16.0000</AppVersion>
</Properties>
"""


def generate() -> None:
    markdown_text = SOURCE.read_text(encoding="utf-8")
    document_xml = build_document_xml(markdown_text)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types_xml())
        zf.writestr("_rels/.rels", package_rels_xml())
        zf.writestr("word/document.xml", document_xml)
        zf.writestr("word/_rels/document.xml.rels", document_rels_xml())
        zf.writestr("docProps/core.xml", core_xml())
        zf.writestr("docProps/app.xml", app_xml())

    print(f"Generated: {OUTPUT}")


if __name__ == "__main__":
    generate()
