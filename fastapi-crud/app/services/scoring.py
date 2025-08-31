from typing import Tuple, List, Dict
from app.services.embeddings import embed_pair, mean_topk_cosine
from app.services.github_score import github_score

def _skill_sents(jd_text: str) -> List[str]:
    lines = [ln.strip() for ln in jd_text.splitlines() if ln.strip()]
    return lines if lines else [jd_text]

def score_candidate(candidate, jd_text: str, emb_model: str | None) -> Tuple[float, Dict]:
    jd_sents = _skill_sents(jd_text)
    cand_sents = [s["name"] for s in (candidate.skills or [])]

    A, B = embed_pair(jd_sents, cand_sents)
    skill = mean_topk_cosine(A, B, k=5)

    exp = min(max((candidate.years_exp or 0) / 3, 0), 1.0)
    evid = 0.1 if "led" in (candidate.resume_text or "").lower() else 0.0
    gh = github_score(candidate.github_handle)

    final = 0.45*skill + 0.25*exp + 0.20*gh + 0.10*evid
    breakdown = {
        "skill_match": round(skill, 3),
        "experience": round(exp, 3),
        "github": round(gh, 3),
        "evidence": round(evid, 3),
    }
    return round(final, 3), breakdown