import re
from urllib.parse import urlparse

SUSPICIOUS_TLDS = {
    '.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.click',
    '.link', '.online', '.site', '.info', '.biz', '.pw', '.cc',
}

PHISHING_KEYWORDS = [
    'login', 'signin', 'verify', 'account', 'secure', 'update',
    'confirm', 'banking', 'paypal', 'netflix', 'amazon', 'apple',
    'microsoft', 'google', 'password', 'credential', 'wallet',
]

IP_URL_RE = re.compile(
    r'^https?://(\d{1,3}\.){3}\d{1,3}(:\d+)?(/|$)'
)

URL_SHORTENERS = {
    'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly',
    'short.link', 'is.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly',
    'shorturl.at', 'tiny.cc', 'bl.ink', 'rb.gy',
}


def analyse(content: str) -> dict:
    """
    Run heuristic checks on a URL or raw QR content.
    Returns a dict with flags and a threat_score contribution (0-100).
    """
    flags = []
    score = 0

    parsed = _try_parse(content)
    hostname = parsed.hostname or '' if parsed else ''
    path = parsed.path or '' if parsed else ''
    full = content.lower()

    # 1. Raw IP address instead of domain
    if IP_URL_RE.match(content):
        flags.append('ip_address_url')
        score += 30

    # 2. Suspicious TLD
    for tld in SUSPICIOUS_TLDS:
        if hostname.endswith(tld):
            flags.append(f'suspicious_tld:{tld}')
            score += 20
            break

    # 3. Phishing keywords in URL
    found_kw = [kw for kw in PHISHING_KEYWORDS if kw in full]
    if found_kw:
        flags.append(f'phishing_keywords:{",".join(found_kw)}')
        score += min(len(found_kw) * 10, 30)

    # 4. URL shortener
    if hostname in URL_SHORTENERS:
        flags.append('url_shortener')
        score += 15

    # 5. Excessive subdomains (more than 3 labels before TLD)
    labels = hostname.split('.')
    if len(labels) > 4:
        flags.append('excessive_subdomains')
        score += 10

    # 6. Hyphen-heavy domain (common in typosquatting)
    domain_part = labels[0] if labels else ''
    if domain_part.count('-') >= 2:
        flags.append('hyphen_heavy_domain')
        score += 10

    # 7. Very long URL
    if len(content) > 200:
        flags.append('long_url')
        score += 5

    # 8. Data URI or javascript: scheme (embedded payload)
    if content.startswith('data:') or content.lower().startswith('javascript:'):
        flags.append('dangerous_scheme')
        score += 50

    # 9. Non-HTTP(S) scheme that isn't a recognised benign type
    if parsed and parsed.scheme not in ('http', 'https', 'mailto', 'tel', ''):
        flags.append(f'unusual_scheme:{parsed.scheme}')
        score += 10

    score = min(score, 100)

    return {
        'flags': flags,
        'threat_score': score,
        'verdict': _verdict(score),
    }


def _try_parse(content: str):
    try:
        return urlparse(content)
    except Exception:
        return None


def _verdict(score: int) -> str:
    if score >= 60:
        return 'malicious'
    if score >= 25:
        return 'suspicious'
    return 'safe'
