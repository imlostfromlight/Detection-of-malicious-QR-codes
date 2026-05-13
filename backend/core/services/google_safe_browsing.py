import requests
from django.conf import settings

GSB_BASE = 'https://safebrowsing.googleapis.com/v4/threatMatches:find'

THREAT_TYPES = [
    'MALWARE',
    'SOCIAL_ENGINEERING',
    'UNWANTED_SOFTWARE',
    'POTENTIALLY_HARMFUL_APPLICATION',
]


def scan_url(url: str) -> dict:
    """
    Check a URL against Google Safe Browsing v4.
    Returns a normalised dict always; on missing API key returns a stub.
    """
    api_key = settings.GOOGLE_SAFE_BROWSING_API_KEY
    if not api_key:
        return {'available': False, 'reason': 'API key not configured'}

    payload = {
        'client': {'clientId': 'malicious-qr-scanner', 'clientVersion': '1.0'},
        'threatInfo': {
            'threatTypes': THREAT_TYPES,
            'platformTypes': ['ANY_PLATFORM'],
            'threatEntryTypes': ['URL'],
            'threatEntries': [{'url': url}],
        },
    }

    try:
        resp = requests.post(
            GSB_BASE,
            params={'key': api_key},
            json=payload,
            timeout=10,
        )
    except requests.RequestException as exc:
        return {'available': True, 'error': str(exc)}

    if resp.status_code != 200:
        return {'available': True, 'error': f'HTTP {resp.status_code}'}

    body = resp.json()
    matches = body.get('matches', [])

    if matches:
        threat_types = list({m['threatType'] for m in matches})
        return {
            'available': True,
            'verdict': 'malicious',
            'threat_types': threat_types,
            'matches': matches,
        }

    return {
        'available': True,
        'verdict': 'safe',
        'threat_types': [],
        'matches': [],
    }
