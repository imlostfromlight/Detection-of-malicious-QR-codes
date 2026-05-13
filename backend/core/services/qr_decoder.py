import io
import cv2
import numpy as np
from PIL import Image
from pyzbar.pyzbar import decode as pyzbar_decode


def decode_qr_from_image(image_file) -> str | None:
    """
    Try pyzbar first, fall back to OpenCV.
    Returns the decoded string or None if no QR found.
    """
    image_bytes = image_file.read()
    pil_image = Image.open(io.BytesIO(image_bytes)).convert('RGB')

    # pyzbar attempt
    results = pyzbar_decode(pil_image)
    if results:
        return results[0].data.decode('utf-8', errors='replace')

    # OpenCV fallback
    np_img = np.array(pil_image)
    bgr = cv2.cvtColor(np_img, cv2.COLOR_RGB2BGR)
    detector = cv2.QRCodeDetector()
    data, _, _ = detector.detectAndDecode(bgr)
    return data if data else None
