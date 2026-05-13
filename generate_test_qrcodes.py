"""
Generate test QR code images covering all verdict categories.
Run from project root:  python generate_test_qrcodes.py
"""
import qrcode
from pathlib import Path

OUTPUT_DIR = Path('test_qrcodes')
OUTPUT_DIR.mkdir(exist_ok=True)

TEST_CASES = [
    # ── Safe ──────────────────────────────────────────────────────────────────
    ('safe_github',      'https://github.com'),
    ('safe_wikipedia',   'https://en.wikipedia.org/wiki/QR_code'),
    ('safe_plain_text',  'Hello, this is a plain text QR code'),

    # ── Heuristic triggers (suspicious / malicious without real threat) ────────
    ('heur_ip_url',      'http://192.168.1.1/admin/login'),
    ('heur_bad_tld',     'https://free-prize.tk/claim?user=victim'),
    ('heur_shortener',   'https://bit.ly/3xAb1Cd'),
    ('heur_phish_kw',    'https://secure-paypal-login.com/verify-account'),
    ('heur_data_uri',    'data:text/html,<script>alert(1)</script>'),
    ('heur_js_scheme',   'javascript:alert(document.cookie)'),
    ('heur_long_sub',    'https://login.secure.verify.bank.com.evil.xyz/auth'),

    # ── Google Safe Browsing official test URL ────────────────────────────────
    # This URL always returns MALWARE from the GSB API — safe to use.
    ('gsb_malware_test', 'http://malware.testing.google.test/testing/malware/'),

    # ── VirusTotal detectable (commonly flagged) ───────────────────────────────
    # EICAR-equivalent URL pattern — not actual malware, but flagged by many engines
    ('vt_suspicious',    'http://eicar.org/download/eicar.com'),
]

for name, content in TEST_CASES:
    img = qrcode.make(content)
    path = OUTPUT_DIR / f'{name}.png'
    img.save(path)
    print(f'  {path}  ←  {content[:60]}')

print(f'\n{len(TEST_CASES)} QR code images saved to ./{OUTPUT_DIR}/')
