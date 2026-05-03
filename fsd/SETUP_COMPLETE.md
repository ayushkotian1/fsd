# Complete Setup Guide - AI Exam Evaluator

This guide covers setting up both the backend and frontend for the AI-Powered Exam Evaluation System.

## Prerequisites

- **Python 3.10+** (for backend)
- **Node.js 18+** (for frontend)
- **Git** (optional, for version control)
- **Tesseract-OCR** (for text extraction from documents)
- **Poppler** (for PDF processing)
- **Supabase Account** (free tier available)

---

## Phase 1: System Dependencies (Windows)

### Install Tesseract-OCR

1. Download from: https://github.com/UB-Mannheim/tesseract/wiki
2. Run the installer (default path: `C:\Program Files\Tesseract-OCR`)
3. Verify installation:
   ```powershell
   "C:\Program Files\Tesseract-OCR\tesseract.exe" --version
   ```

### Install Poppler

**Option A: Download manually**
1. Download from: https://github.com/oschwartz10612/poppler-windows/releases/
2. Extract to a folder (e.g., `C:\poppler`)
3. Add to system PATH

**Option B: Use Conda (easier)**
```powershell
conda install -c conda-forge poppler
```

---

## Phase 2: Backend Setup

### 1. Create Python Virtual Environment

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
```

### 2. Install Dependencies

```powershell
pip install -r requirements.txt
```

*Note: First startup will download the SBERT model (~80-100 MB). This is cached for future use.*

### 3. Configure Supabase

1. **Get Supabase Credentials**:
   - Go to https://supabase.com
   - Create a new project (or use existing)
   - Go to Settings → API
   - Copy the **Project URL** and **Anon Key**

2. **Update `.env` file**:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-anon-key
   TESSERACT_PATH=C:\\Program Files\\Tesseract-OCR\\tesseract.exe
   SBERT_MODEL=all-MiniLM-L6-v2
   ```

3. **Create Database Tables**:
   - Go to Supabase Dashboard → SQL Editor
   - Paste and run the SQL from `SETUP.md`

### 4. Start Backend Server

```powershell
uvicorn main:app --reload
```

Server runs on: `http://localhost:8000`
- Swagger UI: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/health`

---

## Phase 3: Frontend Setup

### 1. Install Dependencies

```powershell
cd frontend
npm install
```

### 2. Start Development Server

```powershell
npm run dev
```

Open browser: `http://localhost:3000`

### 3. (Optional) Configure API URL

Create `.env.local` if backend is on different host:
```
NEXT_PUBLIC_API_URL=http://your-backend-url:8000
```

---

## Complete Workflow Test

### 1. Prepare Test Files

Create two files for testing:
- **answer_key.pdf** or **answer_key.jpg** - Expected answers
- **student_paper.pdf** or **student_paper.jpg** - A student's answers

### 2. Upload Answer Key

1. Go to http://localhost:3000/answer-key
2. Enter exam name: "Test Exam"
3. Add 2-3 questions with expected answers and marks
4. Upload answer key file
5. **Copy the Answer Key ID**

### 3. Upload & Evaluate Student Paper

1. Go to http://localhost:3000/student-paper
2. Paste the Answer Key ID
3. Enter student name: "John Doe"
4. Upload student paper file
5. Click "Evaluate Paper" (may take 30-60 seconds)

### 4. View Results

1. Go to http://localhost:3000/results
2. Paste Answer Key ID
3. Click Search
4. View student scores and download CSV

---

## Troubleshooting

### Backend Issues

**Issue: "TESSERACT_PATH not found"**
- Verify Tesseract is installed at the correct path
- Update `.env` with correct path

**Issue: "Supabase connection failed"**
- Check SUPABASE_URL and SUPABASE_KEY in `.env`
- Verify Supabase tables are created
- Check internet connection

**Issue: "Module not found" (Python)**
- Ensure virtual environment is activated
- Run `pip install -r requirements.txt` again

### Frontend Issues

**Issue: "Cannot connect to backend"**
- Ensure backend server is running on `http://localhost:8000`
- Check `lib/api.ts` for correct API URL
- Check browser console for CORS errors

**Issue: "Node modules error"**
- Delete `node_modules` folder
- Run `npm install` again

---

## Directory Structure

```
fsd/
├── backend/
│   ├── main.py                 # FastAPI app
│   ├── database.py             # Supabase client
│   ├── models.py               # Pydantic models
│   ├── requirements.txt        # Python dependencies
│   ├── .env                    # Configuration (create)
│   ├── routers/
│   │   ├── answer_key.py       # Answer key endpoints
│   │   └── exam.py             # Evaluation endpoints
│   └── services/
│       ├── ocr.py              # OCR + image preprocessing
│       └── scoring.py          # SBERT semantic scoring
│
└── frontend/
    ├── package.json            # Node dependencies
    ├── next.config.ts          # Next.js config
    ├── app/
    │   ├── layout.tsx          # Navigation + layout
    │   ├── page.tsx            # Home page
    │   ├── globals.css         # Global styles
    │   ├── answer-key/page.tsx # Answer key upload
    │   ├── student-paper/page.tsx # Paper upload & eval
    │   └── results/page.tsx    # Results dashboard
    └── lib/
        └── api.ts              # API configuration
```

---

## Key API Endpoints

### Answer Keys
- `POST /api/answer-key/upload` - Upload answer key

### Student Papers
- `POST /api/exam/upload` - Upload student paper
- `POST /api/exam/{id}/evaluate` - Evaluate paper (OCR + SBERT)
- `GET /api/exam/{id}/status` - Check if evaluated
- `GET /api/exam/{id}/details` - Get evaluation details

### Results
- `GET /api/exam/{id}/results` - Get all results for exam
- `GET /api/exam/{id}/export` - Download as CSV

---

## Features Implemented

✅ **Backend**
- FastAPI with CORS enabled
- OCR using Tesseract + OpenCV preprocessing
- SBERT semantic similarity scoring
- Supabase PostgreSQL database
- CSV export functionality

✅ **Frontend**
- Next.js 16 with TypeScript
- Tailwind CSS 4 styling
- Answer key upload form
- Student paper upload with evaluation
- Results dashboard with statistics
- CSV download

---

## Next Steps (Optional Enhancements)

- [ ] Add user authentication (Supabase Auth)
- [ ] Add exam templates for quick setup
- [ ] Implement real-time evaluation progress
- [ ] Add plagiarism detection
- [ ] Mobile-responsive improvements
- [ ] Dark mode support
- [ ] Batch student upload

---

## Support & Documentation

- **Backend**: See `backend/README.md` and `backend/SETUP.md`
- **Frontend**: See `frontend/README.md`
- **API**: Access Swagger UI at `http://localhost:8000/docs`

---

## License

MIT
