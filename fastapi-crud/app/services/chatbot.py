# app/services/chatbot.py
import os, json
from typing import List, Dict
from app.services.llm_client import chat

LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

_FAKE_QS = [
    {"id":"q1","text":"Explain how you optimize a heavy Postgres read query.","rubric":["Off-topic","Mentions index","Index+EXPLAIN","Index+EXPLAIN+partitioning/caching"]},
    {"id":"q2","text":"How do you containerize & deploy a FastAPI service?","rubric":["Generic","Dockerfile","Docker+gunicorn","Docker+gunicorn+health checks+CI/CD"]},
    {"id":"q3","text":"Debug a 99th percentile latency spike in an API.","rubric":["Generic","Logs","Logs+metrics","Tracing+profiling+DB tuning"]},
    {"id":"q4","text":"Deep-dive: a project you led and trade-offs.","rubric":["No detail","Some detail","Trade-offs","Trade-offs with metrics"]},
    {"id":"q5","text":"Team process & code review approach.","rubric":["None","Basic","Testing","Testing+small PRs+postmortems"]},
]

def _safe_json_array(s: str) -> List[Dict]:
    raw = (s or "").strip()
    if raw.startswith("```"):
        raw = raw.strip("`")
    if not raw.startswith("["):
        lb, rb = raw.find("["), raw.rfind("]")
        if lb != -1 and rb != -1 and rb > lb:
            raw = raw[lb:rb+1]
    try:
        data = json.loads(raw)
        return data if isinstance(data, list) and len(data) == 5 else []
    except Exception:
        return []

def _with_ids(qs: List[Dict]) -> List[Dict]:
    out = []
    for i, q in enumerate(qs, 1):
        qq = dict(q)
        qq["id"] = qq.get("id") or f"q{i}"
        out.append(qq)
    return out

def generate_questions(jd_text: str) -> List[Dict]:
    prompt = (
        "Given this job description, produce EXACTLY 5 screening questions as a JSON array. "
        "Each item must be an object with keys: id (string), text (string), rubric (array of 4 short strings for scores 0..3). "
        "Return ONLY the JSON array, no extra text.\n\n"
        f"JD:\n{jd_text}"
    )
    msgs = [
        {"role":"system","content":"You are a concise technical interviewer."},
        {"role":"user","content":prompt},
    ]
    out = chat(msgs, model=LLM_MODEL, temperature=0.2)
    qs = _safe_json_array(out)
    return _with_ids(qs or _FAKE_QS)

def score_answer(question: Dict, answer: str) -> int:
    # Local heuristic scorer (free & robust).
    a = (answer or "").lower()
    hits = sum(kw in a for kw in [
        "index","explain","docker","gunicorn","tracing","profiling","partition","caching",
        "tests","postmortem","redis","pgbouncer","ci/cd","pooling","metrics","rollback"
    ])
    return 3 if hits >= 3 else 2 if hits == 2 else 1 if hits == 1 else 0
