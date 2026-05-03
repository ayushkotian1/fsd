# AI Exam Evaluator — Detailed Project Report

## Executive Summary

- **Project Purpose:** Build an end-to-end system to automatically evaluate student exam papers using OCR and semantic similarity scoring.
- **Scope:** Full-stack solution with a FastAPI backend, Next.js frontend, Supabase database, Tesseract OCR, and SBERT-based scoring.
- **Status:** Implementation complete; backend endpoints and frontend pages implemented, tested manually, and documented.


## Architecture Overview

- **Frontend:** Next.js 16 application providing 4 main pages (Home, Answer Key Upload, Student Paper Upload, Results Dashboard). See frontend overview in FRONTEND_BUILD_SUMMARY.md.
- **Backend:** FastAPI application exposing 7 endpoints for upload, evaluation, status, details, results, and CSV export. See backend routers in backend/routers.
- **Services:** OCR service (Tesseract + OpenCV) and scoring service (SBERT, model all-MiniLM-L6-v2).
- **Storage:** Supabase (PostgreSQL) stores answer_keys and student_papers tables; local file storage for uploaded files in backend/uploads.

Architecture diagram: see PROJECT_SUMMARY.md (contains visual diagram).


## API Reference (summary)

- **POST /api/answer-key/upload**: Upload answer key file and questions. Returns answer_key_id.
- **POST /api/exam/upload**: Upload student paper (stores as pending). Returns student_paper_id.
- **POST /api/exam/{student_paper_id}/evaluate**: Run OCR and SBERT scoring; updates DB and returns EvaluationResult.
- **GET /api/exam/{student_paper_id}/status**: Query status (pending/evaluated) and basic result summary.
- **GET /api/exam/{student_paper_id}/details**: Retrieve full EvaluationResult (per-question breakdown).
- **GET /api/exam/{answer_key_id}/results**: List all evaluated students for an exam.
- **GET /api/exam/{answer_key_id}/export**: Download CSV with per-question scores and totals.

See backend code: backend/routers/exam.py and backend/routers/answer_key.py.


## Data Model

- **answer_keys table** (Supabase): id (UUID), exam_name, file_path, extracted_text, questions (JSONB), created_at.
- **student_papers table** (Supabase): id (UUID), answer_key_id (FK), student_name, file_path, extracted_text, scores (JSONB), total_score, max_score, status, created_at.

Pydantic models used for validation: backend/models.py.


## OCR and Scoring Details

- **OCR pipeline:** backend/services/ocr.py
  - Uses pdf2image to convert PDF to images (dpi=200).
  - Uses OpenCV preprocessing: grayscale, Otsu thresholding, denoising.
  - Runs pytesseract to extract text per page; returns concatenated text.
  - Tesseract path is configured via .env variable TESSERACT_PATH.

- **Scoring pipeline:** backend/services/scoring.py
  - Loads SBERT model (environment variable SBERT_MODEL; default all-MiniLM-L6-v2) at server startup.
  - For each question, attempts to extract student's answer by pattern matching (Q1, question 1, 1., ans 1 patterns).
  - Computes cosine similarity using SBERT embeddings and maps similarity (0-1) to marks: marks = similarity * max_marks.
  - Returns per-question scores with rounded values and similarity metric.


## Frontend Summary

- **Pages implemented:**
  - Home: app/page.tsx
  - Answer Key Upload: app/answer-key/page.tsx
  - Student Paper Upload & Evaluate: app/student-paper/page.tsx
  - Results Dashboard: app/results/page.tsx
- **API integration:** lib/api.ts centralizes endpoints.
- **Styling:** Tailwind via app/globals.css; simple, responsive layout in app/layout.tsx.
- **Behavior highlights:** form validation, file inputs with accepted types, loading states, success/error messages, CSV download.

Refer to frontend summary: FRONTEND_BUILD_SUMMARY.md and frontend/README.md.


## Installation and Run Instructions (abridged)

1. Backend

- Create and activate a Python virtual environment, install requirements:

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

- Configure backend/.env with SUPABASE_URL, SUPABASE_KEY, TESSERACT_PATH, SBERT_MODEL.
- Start server:

```powershell
uvicorn main:app --reload
```

2. Frontend

- Install and run:

```bash
cd frontend
npm install
npm run dev
```

- Open http://localhost:3000

Complete setup steps and troubleshooting are in SETUP_COMPLETE.md.


## Testing Summary

- Manual end-to-end flow tested locally (answer key upload → student upload → evaluate → results → CSV export).
- Test checklist created at TESTING_CHECKLIST.md with detailed steps for pre-test setup, functional checks, error handling, and performance expectations.

Key observations:
- SBERT model downloads on first run; expect ~30-60s per evaluation on first use (subsequent runs faster if GPU available).
- OCR accuracy depends on scan quality; preprocessing mitigates some noise.


## Limitations & Risks

- **OCR sensitivity:** Poor image quality or handwriting can reduce accuracy.
- **Semantic scoring boundaries:** SBERT can produce high similarity for superficially similar text; not a perfect grader for complex multi-step solutions.
- **Security:** No authentication implemented; anyone with API access could upload files. Recommend adding Supabase Auth or similar for production.
- **Resource cost:** SBERT and torch can be resource-intensive; consider model size/performance trade-offs or using GPU in production.


## Recommendations & Next Steps

- Add authentication (Supabase Auth) and role-based access for teachers/admins.
- Provide manual override UI for teachers to adjust scores.
- Add batch student uploads and background task queue for large-scale evaluation (Celery/RQ).
- Improve answer extraction heuristics (use layout-based OCR, page segmentation, or anchored markers per question).
- Add logging/monitoring and metrics for evaluation times and OCR failure rates.


## Files and Documentation Index

- Project summary: PROJECT_SUMMARY.md
- Complete setup: SETUP_COMPLETE.md
- Frontend summary: FRONTEND_BUILD_SUMMARY.md
- Testing checklist: TESTING_CHECKLIST.md
- Backend README: backend/README.md
- Key backend source files:
  - backend/main.py
  - backend/routers/answer_key.py
  - backend/routers/exam.py
  - backend/services/ocr.py
  - backend/services/scoring.py
  - backend/database.py
  - backend/models.py
- Frontend main files:
  - frontend/app/page.tsx
  - frontend/app/answer-key/page.tsx
  - frontend/app/student-paper/page.tsx
  - frontend/app/results/page.tsx
  - frontend/app/layout.tsx
  - frontend/app/globals.css
  - frontend/lib/api.ts


## Appendix: Quick Metrics

- Endpoints implemented: 7
- Frontend pages: 4
- Database tables: 2 (answer_keys, student_papers)
- Primary ML model: all-MiniLM-L6-v2 (SBERT)


---

Report generated and saved to PROJECT_DETAILED_REPORT.md
