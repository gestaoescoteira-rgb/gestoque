#!/usr/bin/env python3
"""Extrai texto de DOCX mestres sem alterar os arquivos de origem.

Uso: python tools/extracao_temporaria_docx.py
Saída: /tmp/gestoque-docx-texto/*.txt
Somente a biblioteca padrão do Python é utilizada.
"""
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs" / "mestre"
OUTPUT = Path("/tmp/gestoque-docx-texto")
EXPECTED = [
    "000_1 - DOCUMENTO MESTRE DE REQUISITOS.docx",
    "000_2  - ROADMAP MESTRE DE DESENVOLVIMENTO.docx",
    "000_3 - MATRIZ OPERACIONAL DE IMPLEMENTAÇÃO.docx",
    "000_4 - MATRIZ DE PERFIS.docx",
]
NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
}
W = "{" + NS["w"] + "}"


def paragraph_text(node):
    parts = []
    for child in node.iter():
        if child.tag == W + "t":
            parts.append(child.text or "")
        elif child.tag == W + "tab":
            parts.append("\t")
        elif child.tag in (W + "br", W + "cr"):
            parts.append("\n")
    return "".join(parts).strip()


def render_block(node):
    if node.tag == W + "p":
        value = paragraph_text(node)
        return [value] if value else []
    if node.tag == W + "tbl":
        rows = []
        for tr in node.findall("./w:tr", NS):
            cells = []
            for tc in tr.findall("./w:tc", NS):
                cell_parts = []
                for child in list(tc):
                    cell_parts.extend(render_block(child))
                cells.append(" / ".join(cell_parts))
            rows.append(" | ".join(cells))
        return ["\n".join(rows)] if rows else []
    return []


def extract(path):
    with ZipFile(path) as archive:
        xml = archive.read("word/document.xml")
    root = ET.fromstring(xml)
    body = root.find(".//w:body", NS)
    if body is None:
        raise RuntimeError(f"Corpo Word não encontrado: {path.name}")
    blocks = []
    for child in list(body):
        blocks.extend(render_block(child))
    return "\n\n".join(blocks).strip() + "\n"


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    missing = [name for name in EXPECTED if not (SOURCE / name).is_file()]
    if missing:
        raise SystemExit("DOCX esperado não encontrado: " + "; ".join(missing))
    for name in EXPECTED:
        source = SOURCE / name
        target = OUTPUT / (source.stem + ".txt")
        text = extract(source)
        if not text.strip():
            raise SystemExit(f"Extração vazia: {name}")
        target.write_text(
            f"FONTE: {name}\nAVISO: extração auxiliar; o DOCX/PDF oficial não foi alterado.\n\n{text}",
            encoding="utf-8",
        )
        print(f"OK: {name} -> {target.name} ({len(text)} caracteres)")
    print(f"Concluído: {len(EXPECTED)} documentos extraídos.")


if __name__ == "__main__":
    main()
