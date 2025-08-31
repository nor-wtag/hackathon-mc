def github_score(handle: str | None) -> float:
    if not handle:
        return 0.0
    # crude signal: any handle gives baseline; longer names get a tiny bump
    base = 0.25
    bump = min(len(handle) / 40.0, 0.1)
    return round(base + bump, 3)