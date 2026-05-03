"""SBERT semantic scoring service"""
import os
import re
from typing import List
from sentence_transformers import SentenceTransformer, util
import torch
from dotenv import load_dotenv

load_dotenv()

MODEL_NAME = os.getenv("SBERT_MODEL", "all-MiniLM-L6-v2")
_model: SentenceTransformer | None = None

# Similarity below this threshold → 0 marks (noise floor for unrelated text)
SIMILARITY_THRESHOLD = 0.25


def _get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
        if torch.cuda.is_available():
            _model = _model.to("cuda")
    return _model


def _normalize_similarity(similarity: float) -> float:
    """
    Map raw cosine similarity to a [0, 1] score.

    SBERT cosine similarity for unrelated text is ~0.0–0.25, and for
    a perfect paraphrase is typically 0.85–0.98 (rarely 1.0).
    Mapping [THRESHOLD, 1.0] → [0, 1] gives fair grading.
    """
    if similarity <= SIMILARITY_THRESHOLD:
        return 0.0
    normalized = (similarity - SIMILARITY_THRESHOLD) / (1.0 - SIMILARITY_THRESHOLD)
    return min(1.0, normalized)


def _split_into_segments(text: str) -> List[str]:
    """Split OCR text into paragraph-level segments for fallback matching."""
    segments = re.split(r'\n{2,}', text.strip())
    return [s.strip() for s in segments if len(s.strip()) > 10]


def extract_student_answer(student_text: str, question_number: int) -> str:
    """
    Extract the student's answer for a specific question from OCR text.

    Strategy:
    1. Try regex patterns for common question numbering formats.
    2. If no match, fall back to the SBERT-ranked paragraph most similar
       to the question number marker — i.e. just return the whole text
       divided by detected question count so we still attempt scoring.
    3. Last resort: return the full text (for single-question papers).
    """
    text = student_text.strip()
    text_lower = text.lower()
    n = question_number
    n_next = question_number + 1

    # Lookahead: next question boundary OR end of string
    next_q_lookahead = (
        rf"(?="
        rf"(?:q\.?\s*|question\s*){n_next}[\s:.\)]"
        rf"|(?:ans(?:wer)?\s*){n_next}[\s:.\)]"
        rf"|\b{n_next}\s*[.\):]"
        rf"|$)"
    )

    patterns = [
        # "Q1:", "Q.1", "Question 1:", "Q1)"
        rf"(?:q\.?\s*|question\s*){n}[\s:.\)]+(.+?){next_q_lookahead}",
        # "1.", "1)", "1:"
        rf"(?<!\d){n}\s*[.\):]+\s*(.+?){next_q_lookahead}",
        # "Answer 1:", "Ans 1:"
        rf"(?:ans(?:wer)?\s*){n}[\s:.\)]+(.+?){next_q_lookahead}",
        # "(1)" or "[1]"
        rf"[(\[]{n}[)\]]\s*(.+?){next_q_lookahead}",
    ]

    for pattern in patterns:
        match = re.search(pattern, text_lower, re.IGNORECASE | re.DOTALL)
        if match:
            answer_text = match.group(1).strip()
            if len(answer_text) > 5:
                # Return from the original (non-lowercased) text at same position
                start = match.start(1)
                end = match.end(1)
                return text[start:end].strip()[:600]

    # --- Fallback: SBERT-based segment selection ---
    # Find the paragraph most likely to be the answer for this question
    segments = _split_into_segments(text)
    if not segments:
        return text[:600]  # single block of text, use all of it

    if len(segments) == 1:
        return segments[0][:600]

    # If we have roughly as many segments as question_number, return that segment
    if question_number <= len(segments):
        # Heuristic: assume segments map to questions in order
        return segments[question_number - 1][:600]

    # Last resort: encode segments and pick the one most relevant to "question N answer"
    try:
        model = _get_model()
        query = f"answer to question {question_number}"
        query_emb = model.encode(query, convert_to_tensor=True)
        seg_embs = model.encode(segments, convert_to_tensor=True)
        scores = util.cos_sim(query_emb, seg_embs)[0]
        best_idx = int(scores.argmax())
        return segments[best_idx][:600]
    except Exception:
        return text[:600]


def score_paper(student_text: str, questions: List[dict]) -> List[dict]:
    """
    Score a student paper using SBERT semantic similarity with proper normalization.

    Args:
        student_text: Full extracted text from student paper
        questions: List of {number, expected_answer, max_marks}

    Returns:
        List of {question_number, student_answer, expected_answer, score, max_marks, similarity}
    """
    if not student_text or not student_text.strip():
        return [
            {
                "question_number": q["number"],
                "student_answer": "[BLANK PAPER]",
                "expected_answer": q["expected_answer"],
                "score": 0.0,
                "max_marks": q["max_marks"],
                "similarity": 0.0,
            }
            for q in questions
        ]

    model = _get_model()
    results = []

    # Pre-encode all expected answers in one batch for efficiency
    expected_answers = [q["expected_answer"] for q in questions]
    expected_embeddings = model.encode(expected_answers, convert_to_tensor=True)

    for idx, q in enumerate(questions):
        question_num = q["number"]
        expected = q["expected_answer"]
        max_marks = float(q["max_marks"])

        student_answer = extract_student_answer(student_text, question_num)

        if student_answer in ("[NOT FOUND]", "[NO ANSWER]", "[BLANK PAPER]"):
            similarity_score = 0.0
            normalized = 0.0
        else:
            student_embedding = model.encode(student_answer, convert_to_tensor=True)
            raw_similarity = util.cos_sim(student_embedding, expected_embeddings[idx]).item()
            similarity_score = max(0.0, min(1.0, raw_similarity))
            normalized = _normalize_similarity(similarity_score)

        marks = round(normalized * max_marks, 2)

        results.append({
            "question_number": question_num,
            "student_answer": student_answer,
            "expected_answer": expected,
            "score": marks,
            "max_marks": max_marks,
            "similarity": round(similarity_score, 3),
        })

    return results
