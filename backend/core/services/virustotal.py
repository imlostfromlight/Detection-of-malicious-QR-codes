import hashlib
import base64
import requests
from django.conf import settings

VT_BASE = 'https://www.virustotal.com/api/v3'


def scan_url(url: str) -> dict:
    """
    Submit a URL to VirusTotal and return analysis results.
    Returns a normalised dict always; on missing API key returns a stub.
    """
    api_key = settings.VIRUSTOTAL_API_KEY
    if not api_key:
        return {'available': False, 'reason': 'API key not configured'}

    headers = {'x-apikey': api_key}

    # VirusTotal URL ID = url-safe base64 of the URL (no padding)
    url_id = base64.urlsafe_b64encode(url.encode()).decode().rstrip('=')

    # Try to fetch existing analysis first
    resp = requests.get(f'{VT_BASE}/urls/{url_id}', headers=headers, timeout=10)

    if resp.status_code == 404:
        # Submit for scanning
        submit = requests.post(
            f'{VT_BASE}/urls',
            headers=headers,
            data={'url': url},
            timeout=10,
        )
        if submit.status_code != 200:
            return {'available': True, 'error': 'submission failed', 'raw': submit.text}
        analysis_id = submit.json()['data']['id']
        resp = requests.get(f'{VT_BASE}/analyses/{analysis_id}', headers=headers, timeout=10)

    if resp.status_code != 200:
        return {'available': True, 'error': f'HTTP {resp.status_code}'}

    data = resp.json().get('data', {})
    stats = data.get('attributes', {}).get('last_analysis_stats', {})
    malicious = stats.get('malicious', 0)
    suspicious = stats.get('suspicious', 0)
    total = sum(stats.values()) if stats else 0

    verdict = 'safe'
    if malicious >= 3:
        verdict = 'malicious'
    elif malicious >= 1 or suspicious >= 3:
        verdict = 'suspicious'

    return {
        'available': True,
        'malicious': malicious,
        'suspicious': suspicious,
        'total_engines': total,
        'verdict': verdict,
        'stats': stats,
    }
