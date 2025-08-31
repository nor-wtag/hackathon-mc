# app/services/embeddings.py
import os
import numpy as np
from typing import List, Tuple
from math import sqrt

BACKEND = os.getenv("EMBEDDING_BACKEND", "sklearn").lower()  # sklearn | openai | fake
EMB_FALLBACK_TO_FAKE = os.getenv("EMB_FALLBACK_TO_FAKE", "1") == "1"


# ---------- FAKE (always available) ----------
def _fake_embed(texts: List[str]) -> List[List[float]]:
    import hashlib
    dim = 512
    out: List[List[float]] = []
    for t in texts:
        v = [0.0] * dim
        for tok in (t or "").lower().split():
            h = int.from_bytes(hashlib.md5(tok.encode()).digest()[:4], "little") % dim
            v[h] += 1.0
        n = sqrt(sum(x*x for x in v)) or 1.0
        out.append([x / n for x in v])
    return out


# ---------- SKLEARN (local TF-IDF) ----------
def _sklearn_embed(sentences: List[str]) -> np.ndarray:
    """Embeds a single list; not safe for cross-list similarity (use embed_pair for that)."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    if not sentences:
        return np.empty((0, 1), dtype=float)
    vec = TfidfVectorizer(max_features=4096, ngram_range=(1, 2))
    X = vec.fit_transform(sentences).toarray()
    n = np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
    return X / n

def _sklearn_embed_pair(a_list: List[str], b_list: List[str]) -> Tuple[np.ndarray, np.ndarray]:
    """Fit one vectorizer on the union so A and B share the same space."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    all_text = (a_list or []) + (b_list or [])
    if not all_text:
        return np.empty((0,1), dtype=float), np.empty((0,1), dtype=float)
    vec = TfidfVectorizer(max_features=4096, ngram_range=(1, 2))
    M = vec.fit_transform(all_text).toarray()
    A = M[:len(a_list)] if a_list else np.empty((0, M.shape[1]))
    B = M[len(a_list):] if b_list else np.empty((0, M.shape[1]))
    if A.size:
        A = A / (np.linalg.norm(A, axis=1, keepdims=True) + 1e-12)
    if B.size:
        B = B / (np.linalg.norm(B, axis=1, keepdims=True) + 1e-12)
    return A, B


# ---------- OPENAI ----------
def _openai_embed(sentences: List[str]) -> np.ndarray:
    from app.services.llm_client import embed_batch_openai
    if not sentences:
        return np.empty((0, 1), dtype=float)
    vecs = embed_batch_openai(sentences)
    X = np.array(vecs, dtype=float)
    n = np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
    return X / n

def _openai_embed_pair(a_list: List[str], b_list: List[str]) -> Tuple[np.ndarray, np.ndarray]:
    # OpenAI embeddings come from the same model space, so separate calls are OK.
    return _openai_embed(a_list or []), _openai_embed(b_list or [])


# ---------- Public API ----------
def embed(sentences: List[str]) -> np.ndarray:
    try:
        if BACKEND == "sklearn":
            return _sklearn_embed(sentences)
        if BACKEND == "openai":
            return _openai_embed(sentences)
        # default fake
        X = np.array(_fake_embed(sentences), dtype=float)
        n = np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
        return X / n
    except Exception:
        if EMB_FALLBACK_TO_FAKE:
            X = np.array(_fake_embed(sentences), dtype=float)
            n = np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
            return X / n
        raise

def embed_pair(a_list: List[str], b_list: List[str]) -> Tuple[np.ndarray, np.ndarray]:
    try:
        if BACKEND == "sklearn":
            return _sklearn_embed_pair(a_list, b_list)
        if BACKEND == "openai":
            return _openai_embed_pair(a_list, b_list)
        # fake: same hash space, independent calls are fine
        A = np.array(_fake_embed(a_list or []), dtype=float)
        B = np.array(_fake_embed(b_list or []), dtype=float)
        return A, B
    except Exception:
        if EMB_FALLBACK_TO_FAKE:
            A = np.array(_fake_embed(a_list or []), dtype=float)
            B = np.array(_fake_embed(b_list or []), dtype=float)
            return A, B
        raise

def mean_topk_cosine(a: np.ndarray, b: np.ndarray, k: int = 5) -> float:
    if a.size == 0 or b.size == 0:
        return 0.0
    sims = a @ b.T
    k = min(k, sims.shape[1])
    topk = np.partition(sims, -k, axis=1)[:, -k:]
    return float(topk.mean())