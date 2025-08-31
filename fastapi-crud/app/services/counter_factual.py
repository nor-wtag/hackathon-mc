import re
def neutralize_entities(text: str) -> str:
    t = re.sub(r"\b(Mr\.|Ms\.|Mrs\.)\s+\w+\b", "Mx. Candidate", text)
    t = re.sub(r"\b(he|she|his|her|him)\b", "they", t, flags=re.I)
    return t
