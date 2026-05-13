from django.db import models
from django.contrib.auth.models import User


class ScanResult(models.Model):
    VERDICT_CHOICES = [
        ('safe', 'Safe'),
        ('suspicious', 'Suspicious'),
        ('malicious', 'Malicious'),
        ('unknown', 'Unknown'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='scans')
    scanned_at = models.DateTimeField(auto_now_add=True)

    # Input
    input_type = models.CharField(max_length=20, choices=[
        ('image', 'Image Upload'),
        ('url', 'URL/Text'),
        ('webcam', 'Webcam'),
    ])
    raw_content = models.TextField()  # decoded QR content or pasted URL

    # Verdict
    verdict = models.CharField(max_length=20, choices=VERDICT_CHOICES, default='unknown')
    threat_score = models.IntegerField(default=0)  # 0-100

    # Detection engine results (JSON blobs)
    heuristics_result = models.JSONField(default=dict)
    virustotal_result = models.JSONField(default=dict)
    google_safebrowsing_result = models.JSONField(default=dict)

    # Optional: stored image path
    image = models.ImageField(upload_to='qr_images/', null=True, blank=True)

    class Meta:
        ordering = ['-scanned_at']

    def __str__(self):
        return f"{self.user.username} | {self.verdict} | {self.scanned_at:%Y-%m-%d %H:%M}"
