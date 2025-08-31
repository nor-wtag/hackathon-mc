from typing import Dict, List

FLAGGED = {
    "rockstar":"skilled",
    "ninja":"expert",
    "young":"early-career",
    "aggressive":"proactive",
}

def audit_jd(jd_text: str) -> Dict:
    low = jd_text.lower()
    issues: List[Dict] = []
    for term, alt in FLAGGED.items():
        idx = low.find(term)
        if idx != -1:
            issues.append({"term": term, "suggestion": alt, "pos": idx})
    tip = "Split must-haves vs nice-to-haves; keep sentences short."
    return {"issues": issues, "readability_hint": tip}
