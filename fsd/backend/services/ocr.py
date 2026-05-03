"""OCR service for extracting text from PDFs and images"""
import os
import cv2
import pytesseract
import numpy as np
from pathlib import Path
from pdf2image import convert_from_path
from dotenv import load_dotenv

load_dotenv()

# Tesseract path (Windows)
tesseract_path = os.getenv("TESSERACT_PATH")
if tesseract_path and os.path.exists(tesseract_path):
    pytesseract.pytesseract.tesseract_cmd = tesseract_path

# Poppler path (Windows — needed by pdf2image)
POPPLER_PATH = os.getenv("POPPLER_PATH") or None


def preprocess_image(image: np.ndarray) -> np.ndarray:
    """Grayscale → Otsu threshold → denoise."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    denoised = cv2.fastNlMeansDenoising(thresh, h=10)  # fixed: was fastNlMearsDenoising
    return denoised


def extract_text_from_image(image_path: str) -> str:
    """Extract text from a single image file."""
    image = cv2.imread(image_path)
    if image is None:
        raise ValueError(f"Could not read image: {image_path}")
    processed = preprocess_image(image)
    return pytesseract.image_to_string(processed).strip()


def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract text from PDF by converting pages to images via pdf2image."""
    try:
        kwargs = {"dpi": 200}
        if POPPLER_PATH:
            kwargs["poppler_path"] = POPPLER_PATH

        pages = convert_from_path(pdf_path, **kwargs)
    except Exception as e:
        raise ValueError(
            f"PDF conversion failed: {e}. "
            "Make sure Poppler is installed on Windows and POPPLER_PATH is set in .env "
            "(e.g. C:\\poppler\\Library\\bin)."
        )

    extracted = []
    for i, page in enumerate(pages, 1):
        arr = cv2.cvtColor(np.array(page), cv2.COLOR_RGB2BGR)
        processed = preprocess_image(arr)
        text = pytesseract.image_to_string(processed).strip()
        if text:
            extracted.append(f"--- Page {i} ---\n{text}")

    return "\n".join(extracted)


def extract_text(file_path: str) -> str:
    """
    Extract text from a PDF or image file.

    Raises:
        ValueError: if the file is missing, unsupported, or extraction fails.
    """
    if not os.path.exists(file_path):
        raise ValueError(f"File not found: {file_path}")

    ext = Path(file_path).suffix.lower()

    if ext == ".pdf":
        return extract_text_from_pdf(file_path)

    if ext in {".jpg", ".jpeg", ".png", ".bmp", ".tiff"}:
        return extract_text_from_image(file_path)

    raise ValueError(f"Unsupported file type: {ext}")
