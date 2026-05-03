"""Student exam paper router"""
import os
import csv
import io
import uuid
from pathlib import Path
from typing import List
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import StreamingResponse
from database import get_supabase
from services.ocr import extract_text
from services.scoring import score_paper
from models import (
    StudentPaperUploadResponse,
    EvaluationResult,
    StudentResult,
    QuestionScore,
)

router = APIRouter(prefix="/api/exam", tags=["exam"])

UPLOAD_DIR = Path("uploads/students")


@router.post("/upload", response_model=StudentPaperUploadResponse)
async def upload_student_paper(
    answer_key_id: str = Form(...),
    student_name: str = Form(...),
    file: UploadFile = File(...),
) -> StudentPaperUploadResponse:
    """
    Upload a student paper for evaluation.
    
    Args:
        answer_key_id: UUID of the answer key this paper belongs to
        student_name: Name of the student
        file: PDF or image file
    
    Returns:
        StudentPaperUploadResponse with student_paper_id
    """
    try:
        # Verify answer key exists
        ak_response = get_supabase().table("answer_keys").select("id").eq("id", answer_key_id).execute()
        if not ak_response.data:
            raise HTTPException(status_code=404, detail="Answer key not found")
        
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
        
        # Insert into Supabase with status="pending"
        response = get_supabase().table("student_papers").insert({
            "answer_key_id": answer_key_id,
            "student_name": student_name,
            "file_path": str(file_path),
            "status": "pending",
        }).execute()
        
        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to save to database")
        
        student_paper_id = response.data[0]["id"]
        
        return StudentPaperUploadResponse(
            student_paper_id=student_paper_id,
            message=f"Student paper uploaded for {student_name}. Ready for evaluation."
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@router.post("/{student_paper_id}/evaluate", response_model=EvaluationResult)
async def evaluate_paper(student_paper_id: str) -> EvaluationResult:
    """
    Evaluate a student paper using OCR and SBERT scoring.
    
    Args:
        student_paper_id: UUID of the student paper
    
    Returns:
        EvaluationResult with detailed scores
    """
    try:
        import logging
        log = logging.getLogger("evaluate")

        log.warning(f"[evaluate] START paper={student_paper_id}")

        # Fetch student paper
        sp_response = get_supabase().table("student_papers").select("*").eq("id", student_paper_id).execute()
        if not sp_response.data:
            raise HTTPException(status_code=404, detail="Student paper not found")

        student_paper = sp_response.data[0]
        answer_key_id = student_paper["answer_key_id"]
        file_path = student_paper["file_path"]
        log.warning(f"[evaluate] file_path={file_path}, answer_key_id={answer_key_id}")

        # Fetch answer key with questions
        ak_response = get_supabase().table("answer_keys").select("*").eq("id", answer_key_id).execute()
        if not ak_response.data:
            raise HTTPException(status_code=404, detail="Answer key not found")

        answer_key = ak_response.data[0]
        questions = answer_key["questions"]
        log.warning(f"[evaluate] questions count={len(questions)}")

        # Extract text and score — both are blocking; run in thread pool
        log.warning("[evaluate] calling extract_text...")
        student_text = await run_in_threadpool(extract_text, file_path)
        log.warning(f"[evaluate] OCR done, text length={len(student_text)}, preview={student_text[:80]!r}")
        raw_scores = await run_in_threadpool(score_paper, student_text, questions)
        log.warning(f"[evaluate] scoring done, scores={raw_scores}")
        
        # Convert to QuestionScore objects and calculate totals
        scores_list = [
            QuestionScore(
                question_number=s["question_number"],
                student_answer=s["student_answer"],
                expected_answer=s["expected_answer"],
                score=s["score"],
                max_marks=s["max_marks"],
            )
            for s in raw_scores
        ]
        
        total_score = sum(s.score for s in scores_list)
        max_score = sum(s.max_marks for s in scores_list)
        percentage = (total_score / max_score * 100) if max_score > 0 else 0
        
        # Update database with results
        get_supabase().table("student_papers").update({
            "extracted_text": student_text,
            "scores": raw_scores,
            "total_score": total_score,
            "max_score": max_score,
            "status": "evaluated",
        }).eq("id", student_paper_id).execute()
        
        return EvaluationResult(
            student_paper_id=student_paper_id,
            student_name=student_paper["student_name"],
            extracted_text=student_text,
            scores=scores_list,
            total_score=round(total_score, 2),
            max_score=max_score,
            percentage=round(percentage, 2),
            status="evaluated",
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Evaluation failed: {str(e)}")


@router.get("/{answer_key_id}/results", response_model=List[StudentResult])
async def get_results(answer_key_id: str) -> List[StudentResult]:
    """
    Get all evaluated student results for an answer key.
    
    Args:
        answer_key_id: UUID of the answer key
    
    Returns:
        List of StudentResult objects
    """
    try:
        # Verify answer key exists
        ak_response = get_supabase().table("answer_keys").select("id").eq("id", answer_key_id).execute()
        if not ak_response.data:
            raise HTTPException(status_code=404, detail="Answer key not found")
        
        # Fetch all student papers for this answer key
        response = get_supabase().table("student_papers") \
            .select("*") \
            .eq("answer_key_id", answer_key_id) \
            .execute()
        
        results = []
        for paper in response.data:
            if paper["total_score"] is not None:  # Only include evaluated papers
                max_score = paper["max_score"] or 1
                percentage = (paper["total_score"] / max_score * 100) if max_score > 0 else 0
                
                results.append(StudentResult(
                    student_paper_id=paper["id"],
                    student_name=paper["student_name"],
                    total_score=paper["total_score"],
                    max_score=max_score,
                    percentage=round(percentage, 2),
                    status=paper["status"],
                    created_at=paper["created_at"],
                ))
        
        return results
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch results: {str(e)}")


@router.get("/{answer_key_id}/export")
async def export_results(answer_key_id: str):
    """
    Export all student results as CSV.
    
    Args:
        answer_key_id: UUID of the answer key
    
    Returns:
        CSV file download
    """
    try:
        # Verify answer key exists
        ak_response = get_supabase().table("answer_keys").select("*").eq("id", answer_key_id).execute()
        if not ak_response.data:
            raise HTTPException(status_code=404, detail="Answer key not found")
        
        answer_key = ak_response.data[0]
        exam_name = answer_key["exam_name"]
        questions = answer_key["questions"]
        
        # Fetch all student papers
        response = get_supabase().table("student_papers") \
            .select("*") \
            .eq("answer_key_id", answer_key_id) \
            .execute()
        
        # Build CSV
        output = io.StringIO()
        fieldnames = ["student_name"]
        
        # Add question columns
        for q in sorted(questions, key=lambda x: x["number"]):
            fieldnames.append(f"q{q['number']}")
        
        fieldnames.extend(["total_score", "max_score", "percentage"])
        
        writer = csv.DictWriter(output, fieldnames=fieldnames)
        writer.writeheader()
        
        for paper in response.data:
            if paper["total_score"] is not None:  # Only export evaluated papers
                row = {"student_name": paper["student_name"]}
                
                # Add question scores
                if paper["scores"]:
                    for score in paper["scores"]:
                        row[f"q{score['question_number']}"] = score["score"]
                
                max_score = paper["max_score"] or 1
                percentage = (paper["total_score"] / max_score * 100) if max_score > 0 else 0
                
                row["total_score"] = paper["total_score"]
                row["max_score"] = max_score
                row["percentage"] = round(percentage, 2)
                
                writer.writerow(row)
        
        # Create response
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={exam_name}_results.csv"}
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Export failed: {str(e)}")


@router.get("/{student_paper_id}/status")
async def check_status(student_paper_id: str):
    """
    Check the status of a student paper (pending or evaluated).
    
    Args:
        student_paper_id: UUID of the student paper
    
    Returns:
        Status and optional evaluation details
    """
    try:
        response = get_supabase().table("student_papers").select("*").eq("id", student_paper_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Student paper not found")
        
        paper = response.data[0]
        return {
            "student_paper_id": paper["id"],
            "student_name": paper["student_name"],
            "status": paper["status"],
            "total_score": paper["total_score"],
            "max_score": paper["max_score"],
            "percentage": (paper["total_score"] / paper["max_score"] * 100) if paper["total_score"] and paper["max_score"] else None,
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to check status: {str(e)}")


@router.get("/{student_paper_id}/details", response_model=EvaluationResult)
async def get_evaluation_details(student_paper_id: str) -> EvaluationResult:
    """
    Get detailed evaluation breakdown for a specific student paper.
    
    Args:
        student_paper_id: UUID of the student paper
    
    Returns:
        Full EvaluationResult with all question scores
    """
    try:
        response = get_supabase().table("student_papers").select("*").eq("id", student_paper_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Student paper not found")
        
        paper = response.data[0]
        
        if paper["status"] != "evaluated":
            raise HTTPException(status_code=400, detail="Paper has not been evaluated yet")
        
        # Convert scores to QuestionScore objects
        scores_list = [
            QuestionScore(
                question_number=s["question_number"],
                student_answer=s["student_answer"],
                expected_answer=s["expected_answer"],
                score=s["score"],
                max_marks=s["max_marks"],
            )
            for s in paper["scores"]
        ]
        
        total_score = paper["total_score"]
        max_score = paper["max_score"]
        percentage = (total_score / max_score * 100) if max_score > 0 else 0
        
        return EvaluationResult(
            student_paper_id=paper["id"],
            student_name=paper["student_name"],
            extracted_text=paper["extracted_text"],
            scores=scores_list,
            total_score=round(total_score, 2),
            max_score=max_score,
            percentage=round(percentage, 2),
            status=paper["status"],
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch details: {str(e)}")
