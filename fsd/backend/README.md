# AI-Powered Exam Evaluation System - Backend

FastAPI-based backend for automated exam evaluation using OCR (Tesseract + OpenCV) and semantic similarity scoring (SBERT).

## Features

- 📄 **OCR Processing**: Extracts text from PDFs and images with preprocessing (threshold, denoise)
- 🧠 **SBERT Scoring**: Uses `all-MiniLM-L6-v2` for semantic similarity-based grading
- 💾 **Supabase Database**: PostgreSQL backend for answer keys and student papers
- 📁 **Local File Storage**: PDFs/images stored in `/uploads/` folder
- 📊 **CSV Export**: Download student results as spreadsheet
- 🔄 **CORS Enabled**: Ready for Next.js frontend at `localhost:3000`

## Quick Start

### Prerequisites
- Python 3.10+
- Tesseract-OCR (system-wide installation)
- Poppler (for PDF conversion)
- Supabase account with project credentials

### Setup
```bash
# 1. Create virtual environment
python -m venv venv
venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure .env with Supabase credentials
# See SETUP.md for details

# 4. Start server
uvicorn main:app --reload
```

Server runs on `http://localhost:8000`
- Swagger UI: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

---

## API Endpoints

### Answer Key Management

#### `POST /api/answer-key/upload`
Upload an answer key file with expected answers.

**Request:**
```
Content-Type: multipart/form-data

exam_name: string (e.g., "Math Midterm")
questions: JSON string
  [
    {
      "number": 1,
      "expected_answer": "The derivative of x² is 2x",
      "max_marks": 5
    },
    ...
  ]
file: PDF or image file
```

**Response (200):**
```json
{
  "answer_key_id": "550e8400-e29b-41d4-a716-446655440000",
  "exam_name": "Math Midterm",
  "message": "Answer key uploaded successfully with 5 questions"
}
```

---

### Student Paper Evaluation

#### `POST /api/exam/upload`
Upload a student's answer sheet.

**Request:**
```
Content-Type: multipart/form-data

answer_key_id: uuid
student_name: string
file: PDF or image file
```

**Response (200):**
```json
{
  "student_paper_id": "550e8400-e29b-41d4-a716-446655440001",
  "message": "Student paper uploaded for John Doe. Ready for evaluation."
}
```

---

#### `POST /api/exam/{student_paper_id}/evaluate`
Run evaluation (OCR + SBERT scoring).

**Response (200):**
```json
{
  "student_paper_id": "550e8400-e29b-41d4-a716-446655440001",
  "student_name": "John Doe",
  "extracted_text": "Q1: The derivative of x² is 2x\nQ2: ...",
  "scores": [
    {
      "question_number": 1,
      "student_answer": "The derivative of x² is 2x",
      "expected_answer": "The derivative of x² is 2x",
      "score": 5.0,
      "max_marks": 5,
      "similarity": 0.999
    }
  ],
  "total_score": 48.5,
  "max_score": 50,
  "percentage": 97.0,
  "status": "evaluated"
}
```

---

#### `GET /api/exam/{answer_key_id}/results`
Get all student results for an exam.

**Response (200):**
```json
[
  {
    "student_paper_id": "550e8400-e29b-41d4-a716-446655440001",
    "student_name": "John Doe",
    "total_score": 48.5,
    "max_score": 50,
    "percentage": 97.0,
    "status": "evaluated",
    "created_at": "2024-04-22T10:30:00Z"
  },
  {
    "student_paper_id": "550e8400-e29b-41d4-a716-446655440002",
    "student_name": "Jane Smith",
    "total_score": 42.0,
    "max_score": 50,
    "percentage": 84.0,
    "status": "evaluated",
    "created_at": "2024-04-22T10:35:00Z"
  }
]
```

---

#### `GET /api/exam/{answer_key_id}/export`
Download results as CSV.

**Response:** 
```
Content-Type: text/csv
Content-Disposition: attachment; filename=Math_Midterm_results.csv

student_name,q1,q2,q3,q4,q5,total_score,max_score,percentage
John Doe,5.0,4.8,5.0,4.5,5.0,24.3,25,97.2
Jane Smith,4.5,3.2,4.0,3.8,4.2,19.7,25,78.8
```

---

## Folder Structure

```
backend/
├── venv/                      # Python virtual environment
├── uploads/
│   ├── answer-keys/          # Answer key files
│   └── students/             # Student paper files
├── services/
│   ├── __init__.py
│   ├── ocr.py               # extract_text(file_path) -> str
│   └── scoring.py           # score_paper(text, questions) -> list
├── routers/
│   ├── __init__.py
│   ├── answer_key.py        # /api/answer-key/*
│   └── exam.py              # /api/exam/*
├── main.py                   # FastAPI app & CORS setup
├── database.py               # Supabase client initialization
├── models.py                 # Pydantic schemas
├── requirements.txt          # Python dependencies
├── .env                      # Supabase credentials (NOT in git)
├── .gitignore
├── SETUP.md                  # Installation & configuration guide
└── README.md                 # This file
```

---

## Database Schema

### `answer_keys` Table
```sql
CREATE TABLE answer_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    extracted_text TEXT,
    questions JSONB,  -- Array of {number, expected_answer, max_marks}
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### `student_papers` Table
```sql
CREATE TABLE student_papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    answer_key_id UUID REFERENCES answer_keys(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    extracted_text TEXT,
    scores JSONB,     -- Array of {question_number, student_answer, score, ...}
    total_score FLOAT,
    max_score FLOAT,
    status TEXT DEFAULT 'pending',  -- 'pending' or 'evaluated'
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Scoring Algorithm

The system uses **cosine similarity** to score student answers against expected answers:

1. **Extract Text**: OCR extracts text from PDF/image
2. **Find Answers**: Regex patterns identify student's answer for each question
3. **Encode**: SBERT encodes both student and expected answers to embeddings
4. **Similarity**: Calculates cosine similarity (0-1)
5. **Score**: `score = similarity × max_marks`

### Example
```
Q1: "What is the capital of France?"
Expected: "The capital of France is Paris"
Student: "The capital of France is Paris"
Similarity: 0.999 (nearly perfect match)
Score: 0.999 × 5 = 4.995 ≈ 5.0/5
```

---

## Configuration

Edit `.env` to customize:

```env
# Required
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key

# Optional (defaults provided)
TESSERACT_PATH=C:\\Program Files\\Tesseract-OCR\\tesseract.exe
SBERT_MODEL=all-MiniLM-L6-v2
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **ModuleNotFoundError: No module named 'pytesseract'** | Run `pip install -r requirements.txt` |
| **TesseractNotFoundError** | Install Tesseract system-wide, update `TESSERACT_PATH` in `.env` |
| **PDFPageCountError** | Install poppler: `conda install -c conda-forge poppler` |
| **Supabase connection error** | Check `SUPABASE_URL` and `SUPABASE_KEY` in `.env` |
| **SBERT model download timeout** | First run downloads ~100MB model. Requires internet. |

See [SETUP.md](SETUP.md) for detailed troubleshooting.

---

## Performance Notes

- **SBERT Model**: Loaded once at startup, cached in memory (~500MB)
- **GPU Support**: Automatically uses CUDA if available
- **File Uploads**: Stored locally in `/uploads/` (not Supabase Storage)
- **Concurrent Requests**: Limited by worker count (use `uvicorn --workers N`)

---

## Development

### Run with Hot Reload
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Run Tests (Future)
```bash
pytest tests/ -v
```

### Format Code
```bash
black .
```

---

## Production Deployment

For production, use a production ASGI server:

```bash
# Using Gunicorn + Uvicorn
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000

# Or use Docker
docker build -t exam-backend .
docker run -p 8000:8000 --env-file .env exam-backend
```

---

## License

MIT

---

## Support

For issues or questions, refer to:
- [SETUP.md](SETUP.md) - Installation guide
- [Swagger UI](http://localhost:8000/docs) - Interactive API docs
- Supabase documentation: https://supabase.com/docs
