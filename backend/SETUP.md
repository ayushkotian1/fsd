# FastAPI Exam Evaluation Backend - Setup Instructions

## Phase 1: System Dependencies (Windows)

### 1. Install Tesseract-OCR
1. Download the installer: https://github.com/UB-Mannheim/tesseract/wiki
2. Run the installer (choose default path: `C:\Program Files\Tesseract-OCR`)
3. Verify installation:
   ```powershell
   "C:\Program Files\Tesseract-OCR\tesseract.exe" --version
   ```

### 2. Install Poppler (for PDF to Image conversion)
1. Download from: https://github.com/oschwartz10612/poppler-windows/releases/
2. Extract to a folder (e.g., `C:\poppler`)
3. Add to PATH or configure in code (already configured in `services/ocr.py`)

**OR** use conda (easier):
```powershell
conda install -c conda-forge poppler
```

---

## Phase 2: Python Environment Setup

### 1. Create Virtual Environment
```powershell
cd backend
python -m venv venv
venv\Scripts\activate
```

### 2. Install Dependencies
```powershell
pip install -r requirements.txt
```

**Note:** The first time `sentence-transformers` runs, it will download the SBERT model (~80-100 MB). This happens when you first start the server.

---

## Phase 3: Supabase Configuration

### 1. Get Your Credentials
**You need to provide:**
- `SUPABASE_URL`: Your Supabase project URL (e.g., `https://xxxxx.supabase.co`)
- `SUPABASE_KEY`: Your Supabase Anon Key (public key, safe to use in frontend)

> 📌 **Where to find them:**
> 1. Go to your Supabase project dashboard
> 2. Click Settings → API
> 3. Copy the Project URL and Anon Key

### 2. Update `.env` File
Edit `backend/.env` and replace:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key-here
TESSERACT_PATH=C:\\Program Files\\Tesseract-OCR\\tesseract.exe
SBERT_MODEL=all-MiniLM-L6-v2
```

### 3. Create Database Tables in Supabase

Go to your Supabase dashboard → SQL Editor and run this SQL:

```sql
-- Create answer_keys table
CREATE TABLE answer_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    exam_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    extracted_text TEXT,
    questions JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create student_papers table
CREATE TABLE student_papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    answer_key_id UUID NOT NULL REFERENCES answer_keys(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    extracted_text TEXT,
    scores JSONB,
    total_score FLOAT,
    max_score FLOAT,
    status TEXT DEFAULT 'pending', -- pending or evaluated
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX idx_student_papers_answer_key ON student_papers(answer_key_id);
CREATE INDEX idx_student_papers_status ON student_papers(status);
```

---

## Phase 4: Run the Server

### 1. Activate Virtual Environment
```powershell
cd backend
venv\Scripts\activate
```

### 2. Start the Server
```powershell
uvicorn main:app --reload
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
```

### 3. Test Health Endpoint
```powershell
curl http://localhost:8000/health
# Response: {"status":"ok"}
```

### 4. Access Swagger UI
Open in browser: **http://localhost:8000/docs**

---

## Phase 5: Testing the API

### Using Swagger UI (Recommended)
1. Go to http://localhost:8000/docs
2. Try endpoints interactively

### Using PowerShell/curl

#### Test 1: Upload Answer Key
```powershell
$questions = '[
  {"number": 1, "expected_answer": "The capital of France is Paris", "max_marks": 5},
  {"number": 2, "expected_answer": "The Great Wall of China", "max_marks": 5}
]'

curl -X POST "http://localhost:8000/api/answer-key/upload" `
  -F "exam_name=History Quiz" `
  -F "questions=$questions" `
  -F "file=@path/to/answer_key.pdf"
```

#### Test 2: Upload Student Paper
```powershell
curl -X POST "http://localhost:8000/api/exam/upload" `
  -F "answer_key_id=<ID_FROM_ABOVE>" `
  -F "student_name=John Doe" `
  -F "file=@path/to/student_paper.pdf"
```

#### Test 3: Evaluate Paper
```powershell
curl -X POST "http://localhost:8000/api/exam/<STUDENT_PAPER_ID>/evaluate"
```

#### Test 4: Get Results
```powershell
curl "http://localhost:8000/api/exam/<ANSWER_KEY_ID>/results"
```

#### Test 5: Export CSV
```powershell
curl "http://localhost:8000/api/exam/<ANSWER_KEY_ID>/export" `
  -o results.csv
```

---

## Troubleshooting

### Issue: Tesseract not found
**Solution:** Update `TESSERACT_PATH` in `.env` to your actual installation path
```powershell
cmd /c where tesseract
# Copy the path and put it in TESSERACT_PATH
```

### Issue: PDF files not being processed
**Solution:** Ensure poppler is installed
```powershell
# If using conda:
conda install -c conda-forge poppler

# Or install manually and add to PATH
```

### Issue: SBERT model not downloading
**Solution:** First run will be slow (100+ MB download). Wait and check logs.

### Issue: Database connection errors
**Solution:** Check that:
1. `SUPABASE_URL` and `SUPABASE_KEY` are correct in `.env`
2. Tables were created with the SQL above
3. You're using the **Anon Key** (not Service Role Key)

---

## Architecture Summary

```
FastAPI Backend
├── main.py                  # App entry, CORS, routing
├── database.py              # Supabase client
├── models.py                # Pydantic schemas
├── services/
│   ├── ocr.py              # Text extraction (Tesseract + OpenCV)
│   └── scoring.py          # SBERT semantic scoring (cached)
├── routers/
│   ├── answer_key.py       # POST /api/answer-key/upload
│   └── exam.py             # Student operations
└── uploads/                 # Local file storage
    ├── answer-keys/
    └── students/

Supabase (PostgreSQL)
├── answer_keys              # Exam metadata + extracted text
└── student_papers           # Paper submissions + scores
```

---

## Next Steps

1. ✅ Set up system dependencies (Tesseract, Poppler)
2. ✅ Create Python virtual environment
3. ✅ Install dependencies
4. ✅ Provide Supabase credentials
5. ✅ Create database tables
6. ✅ Test API endpoints
7. ✅ Integrate with frontend at `http://localhost:3000`

---

## Environment Variables Checklist

```env
SUPABASE_URL=https://your-project.supabase.co          # ← ADD YOUR PROJECT URL
SUPABASE_KEY=your-anon-key-here                         # ← ADD YOUR ANON KEY
TESSERACT_PATH=C:\\Program Files\\Tesseract-OCR\\tesseract.exe
SBERT_MODEL=all-MiniLM-L6-v2
```

---

**Once you've provided your Supabase credentials and followed the setup steps, the backend will be ready for testing!**
