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


def _get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
        if torch.cuda.is_available():
            _model = _model.to("cuda")
    return _model


def extract_student_answer(student_text: str, question_number: int) -> str:
    """
    Extract student's answer for a specific question from full text.
    Searches for patterns like: "Q1", "Question 1", "1.", "Answer 1", etc.
    
    Returns the text after the question marker until the next question or end.
    """
    student_text_lower = student_text.lower()
    
    # Try multiple patterns: "Q1", "question 1", "1.", "ans 1"
    patterns = [
        rf"(?:q|question)\s*{question_number}[:\s]*(.+?)(?=(?:q|question)\s*{question_number + 1}|$)",
        rf"\b{question_number}\s*[\.\):\s]+(.+?)(?=\b{question_number + 1}\s*[\.\):\s]|$)",
        rf"(?:ans|answer)\s*{question_number}[:\s]*(.+?)(?=(?:ans|answer)\s*{question_number + 1}|$)",
    ]
    
    for pattern in patterns:
        match = re.search(pattern, student_text_lower, re.IGNORECASE | re.DOTALL)
        if match:
            answer_text = match.group(1).strip()
            # Limit to first 500 characters for scoring
            return answer_text[:500] if answer_text else "[NO ANSWER]"
    
    return "[NOT FOUND]"


def score_paper(student_text: str, questions: List[dict]) -> List[dict]:
    """
    Score a student paper using SBERT semantic similarity.
    
    Args:
        student_text: Full extracted text from student paper
        questions: List of question dicts with: number, expected_answer, max_marks
    
    Returns:
        List of score dicts: {question_number, student_answer, expected_answer, score, max_marks}
    """
    results = []
    
    for q in questions:
        question_num = q["number"]
        expected = q["expected_answer"]
        max_marks = q["max_marks"]
        
        # Extract student's answer
        student_answer = extract_student_answer(student_text, question_num)
        
        # Score using cosine similarity
        if student_answer in ["[NOT FOUND]", "[NO ANSWER]"]:
            similarity_score = 0.0
        else:
            # Encode answers
            expected_embedding = _get_model().encode(expected, convert_to_tensor=True)
            student_embedding = _get_model().encode(student_answer, convert_to_tensor=True)
            
            # Cosine similarity (0-1)
            similarity = util.cos_sim(student_embedding, expected_embedding).item()
            similarity_score = max(0.0, min(1.0, similarity))  # Clamp to [0, 1]
        
        # Convert similarity to marks
        marks = similarity_score * max_marks
        
        results.append({
            "question_number": question_num,
            "student_answer": student_answer,
            "expected_answer": expected,
            "score": round(marks, 2),
            "max_marks": max_marks,
            "similarity": round(similarity_score, 3)
        })
    
    return results
