"""Answer key upload router"""
import os
import json
import uuid
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.concurrency import run_in_threadpool
from typing import Optional
from database import get_supabase
from services.ocr import extract_text
from services.question_parser import parse_questions_from_text
from models import AnswerKeyUploadResponse

router = APIRouter(prefix="/api/answer-key", tags=["answer-key"])

UPLOAD_DIR = Path("uploads/answer-keys")


@router.post("/upload", response_model=AnswerKeyUploadResponse)
async def upload_answer_key(
    exam_name: str = Form(...),
    file: UploadFile = File(...),
    questions: Optional[str] = Form(None),  # Now optional — extracted from OCR text
) -> AnswerKeyUploadResponse:
    """
    Upload answer key file and extract text via OCR.

    Args:
        exam_name: Name of the exam
        file: PDF or image file of the answer key
        questions: (optional) JSON array of questions with number, expected_answer, max_marks

    Returns:
        AnswerKeyUploadResponse with answer_key_id
    """
    try:
        # Save file
        file_id = str(uuid.uuid4())
        file_ext = Path(file.filename).suffix
        file_path = UPLOAD_DIR / f"{file_id}{file_ext}"

        # Ensure directory exists
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

        # Write file
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)

        # Extract text using OCR (run in thread pool — blocking call)
        extracted_text = await run_in_threadpool(extract_text, str(file_path))

        # Parse questions from form field if provided, else auto-extract from OCR text
        questions_dict = []
        if questions:
            try:
                questions_dict = json.loads(questions)
            except (json.JSONDecodeError, Exception):
                pass

        if not questions_dict:
            questions_dict = parse_questions_from_text(extracted_text)

        # Insert into Supabase
        response = get_supabase().table("answer_keys").insert({
            "exam_name": exam_name,
            "file_path": str(file_path),
            "extracted_text": extracted_text,
            "questions": questions_dict,
        }).execute()

        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to save to database")

        answer_key_id = response.data[0]["id"]

        return AnswerKeyUploadResponse(
            answer_key_id=answer_key_id,
            exam_name=exam_name,
            message=f"Answer key '{exam_name}' uploaded successfully"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
