from typing import Tuple, List, Dict
import re

def _extract_text_from_pdf_bytes(content: bytes) -> str:
    # Minimal stub; swap for pdfminer.six / docx parser and OCR fallback if needed
    try:
        return content.decode(errors="ignore")
    except Exception:
        return ""

SKILL_ALIASES = {
    "python": {"python","py"},
    "react": {"react","react.js","reactjs"},
    "fastapi": {"fastapi"},
    "postgres": {"postgres","postgresql"},
    "docker": {"docker"},
    "aws": {"aws","amazon web services"},
}

def extract_skills(text: str) -> List[Dict]:
    found = []
    t = text.lower()
    for canon, aliases in SKILL_ALIASES.items():
        if any(re.search(rf"\b{re.escape(a)}\b", t) for a in aliases):
            found.append({"name": canon, "confidence": 0.9})
    return found

def infer_years_exp(text: str) -> int:
    m = re.search(r"(\d+)\+?\s+years?", text.lower())
    return int(m.group(1)) if m else 0

def parse_resume(file_bytes: bytes) -> Tuple[str, List[Dict], int]:
    txt = _extract_text_from_pdf_bytes(file_bytes)
    skills = extract_skills(txt)
    years = infer_years_exp(txt)
    return txt, skills, years
