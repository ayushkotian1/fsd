"""Auto-parse answer key OCR text into structured questions."""
import re
from typing import List


def parse_questions_from_text(text: str, default_marks: float = 10.0) -> List[dict]:
    """
    Extract questions and expected answers from answer key OCR text.

    Handles formats like:
      Q1: answer...    Q1. answer...   Question 1: answer...
      1. answer...     1) answer...    (1) answer...

    Returns list of {number, expected_answer, max_marks}.
    Returns [] if no question markers are found.
    """
    text = text.strip()
    if not text:
        return []

    # Regex that matches any common question marker at the start of a line
    # Captures the question number
    marker_pattern = re.compile(
        r'^\s*(?:q(?:uestion)?\s*\.?\s*|)(\d+)\s*[.):]\s*',
        re.IGNORECASE | re.MULTILINE,
    )

    matches = list(marker_pattern.finditer(text))
    if not matches:
        return []

    questions = []
    for i, match in enumerate(matches):
        number = int(match.group(1))
        start = match.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        answer_text = text[start:end].strip()

        # Remove trailing question number artifacts (e.g. "Q2" at end of segment)
        answer_text = re.sub(
            r'\s*(?:q(?:uestion)?\s*\.?\s*)?\d+\s*[.):]\s*$', '', answer_text,
            flags=re.IGNORECASE,
        ).strip()

        if answer_text:
            questions.append({
                "number": number,
                "expected_answer": answer_text,
                "max_marks": default_marks,
            })

    return questions
