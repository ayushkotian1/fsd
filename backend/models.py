"""Pydantic models for request/response validation"""
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime


class QuestionSchema(BaseModel):
    """Represents a single exam question"""
    number: int
    expected_answer: str
    max_marks: float


class AnswerKeyUploadResponse(BaseModel):
    """Response when uploading answer key"""
    answer_key_id: str
    exam_name: str
    message: str


class StudentPaperUploadResponse(BaseModel):
    """Response when uploading student paper"""
    student_paper_id: str
    message: str


class QuestionScore(BaseModel):
    """Score details for a single question"""
    question_number: int
    student_answer: str
    expected_answer: str
    score: float
    max_marks: float


class EvaluationResult(BaseModel):
    """Full evaluation result for a student paper"""
    student_paper_id: str
    student_name: str
    extracted_text: str
    scores: List[QuestionScore]
    total_score: float
    max_score: float
    percentage: float
    status: str


class StudentResult(BaseModel):
    """Student result for listing in GET /results"""
    student_paper_id: str
    student_name: str
    total_score: float
    max_score: float
    percentage: float
    status: str
    created_at: datetime


class ExportRow(BaseModel):
    """CSV export row structure"""
    student_name: str
    scores: dict  # { "q1": score, "q2": score, ... }
    total_score: float
