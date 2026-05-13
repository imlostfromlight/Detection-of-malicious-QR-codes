from . import heuristics, virustotal, google_safe_browsing


def run_full_scan(content: str) -> dict:
    """
    Run all three detection engines and merge into a single verdict.
    Returns a dict suitable for saving to ScanResult fields.
    """
    heur = heuristics.analyse(content)
    vt = virustotal.scan_url(content)
    gsb = google_safe_browsing.scan_url(content)

    # Aggregate threat score
    score = heur['threat_score']

    vt_verdict = vt.get('verdict', 'safe') if vt.get('available') else 'safe'
    gsb_verdict = gsb.get('verdict', 'safe') if gsb.get('available') else 'safe'

    if vt_verdict == 'malicious' or gsb_verdict == 'malicious':
        score = max(score, 80)
    elif vt_verdict == 'suspicious' or gsb_verdict == 'suspicious':
        score = max(score, 50)

    score = min(score, 100)

    final_verdict = _final_verdict(score)

    return {
        'verdict': final_verdict,
        'threat_score': score,
        'heuristics_result': heur,
        'virustotal_result': vt,
        'google_safebrowsing_result': gsb,
    }


def _final_verdict(score: int) -> str:
    if score >= 60:
        return 'malicious'
    if score >= 25:
        return 'suspicious'
    return 'safe'
