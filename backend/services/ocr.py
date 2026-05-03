"""OCR service — GPT-4o Vision primary, Tesseract fallback."""
import os
import base64
import cv2
import pytesseract
import numpy as np
from pathlib import Path
from pdf2image import convert_from_path
from dotenv import load_dotenv

load_dotenv()

tesseract_path = os.getenv("TESSERACT_PATH")
if tesseract_path and os.path.exists(tesseract_path):
    pytesseract.pytesseract.tesseract_cmd = tesseract_path

POPPLER_PATH = os.getenv("POPPLER_PATH") or None

_openai_client = None
_openai_client_key = None  # track which key the client was built with


def _get_openai():
    """Return an OpenAI client, rebuilding it if the key changed."""
    global _openai_client, _openai_client_key
    # Re-read from env each call so changes to .env after startup are picked up
    load_dotenv(override=True)
    key = os.getenv("OPENAI_API_KEY", "").strip()
    if not key or key == "your-openai-api-key-here":
        return None
    if _openai_client is None or key != _openai_client_key:
        from openai import OpenAI
        _openai_client = OpenAI(api_key=key)
        _openai_client_key = key
    return _openai_client


def _gpt4o_ocr(image_png_bytes: bytes) -> str:
    """Send image to GPT-4o and extract all handwritten/printed text."""
    b64 = base64.b64encode(image_png_bytes).decode("utf-8")
    response = _openai_client.chat.completions.create(
        model="gpt-4o",
        messages=[{
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": (
                        "Transcribe ALL text visible in this image exactly as written. "
                        "Preserve question labels (Q1, Q2, etc.) and answer text. "
                        "Output only the transcribed text, nothing else."
                    ),
                },
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:image/png;base64,{b64}", "detail": "high"},
                },
            ],
        }],
        max_tokens=1000,
    )
    return response.choices[0].message.content.strip()


def _tesseract_fallback(image: np.ndarray) -> str:
    """Tesseract with multiple PSM modes — used when OpenAI key is absent."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    gray = clahe.apply(gray)
    thresh = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 25, 10
    )
    best = ""
    for config in ["--oem 1 --psm 11", "--oem 1 --psm 6", "--oem 0 --psm 11"]:
        try:
            result = pytesseract.image_to_string(thresh, config=config).strip()
            if len(result) > len(best):
                best = result
            if len(best) > 50:
                break
        except Exception:
            continue
    return best


def _ocr_array(arr: np.ndarray) -> str:
    """OCR a BGR numpy array. Uses GPT-4o if key is set, else Tesseract."""
    client = _get_openai()
    if client:
        _, buf = cv2.imencode(".png", arr)
        return _gpt4o_ocr(buf.tobytes())
    return _tesseract_fallback(arr)


def extract_text_from_image(image_path: str) -> str:
    image = cv2.imread(image_path)
    if image is None:
        raise ValueError(f"Could not read image: {image_path}")
    return _ocr_array(image)


def extract_text_from_pdf(pdf_path: str) -> str:
    try:
        kwargs = {"dpi": 200}
        if POPPLER_PATH:
            kwargs["poppler_path"] = POPPLER_PATH
        pages = convert_from_path(pdf_path, **kwargs)
    except Exception as e:
        raise ValueError(f"PDF conversion failed: {e}")

    extracted = []
    for i, page in enumerate(pages, 1):
        arr = cv2.cvtColor(np.array(page), cv2.COLOR_RGB2BGR)
        text = _ocr_array(arr)
        del arr
        if text:
            extracted.append(f"--- Page {i} ---\n{text}")

    return "\n".join(extracted)


def extract_text(file_path: str) -> str:
    if not os.path.exists(file_path):
        raise ValueError(f"File not found: {file_path}")
    ext = Path(file_path).suffix.lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    if ext in {".jpg", ".jpeg", ".png", ".bmp", ".tiff"}:
        return extract_text_from_image(file_path)
    raise ValueError(f"Unsupported file type: {ext}")
