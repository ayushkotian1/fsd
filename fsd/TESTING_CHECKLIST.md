# Testing Checklist

## Pre-Test Setup

- [ ] Backend running: `uvicorn main:app --reload` (port 8000)
- [ ] Frontend running: `npm run dev` (port 3000)
- [ ] Supabase database tables created
- [ ] `.env` file configured with:
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_KEY
  - [ ] TESSERACT_PATH
- [ ] Tesseract installed and working
- [ ] Poppler installed (or conda package)
- [ ] Test files ready (PDF or image with text)

---

## Frontend Pages - Load Test

- [ ] Home page loads: http://localhost:3000
  - [ ] Logo visible
  - [ ] Navigation bar working
  - [ ] 3 feature cards display
  - [ ] Workflow steps visible
  - [ ] Links to other pages work

- [ ] Answer Key page loads: http://localhost:3000/answer-key
  - [ ] Form displays
  - [ ] Question add button works
  - [ ] Question remove button appears
  - [ ] File input accepts PDF/image

- [ ] Student Paper page loads: http://localhost:3000/student-paper
  - [ ] Left column form visible
  - [ ] Right column info visible
  - [ ] File input accepts PDF/image

- [ ] Results page loads: http://localhost:3000/results
  - [ ] Search input visible
  - [ ] Search button functional
  - [ ] No results message shows initially

---

## API Endpoints - Connection Test

### Health Check
- [ ] `http://localhost:8000/health` returns `{"status": "ok"}`

### Swagger Documentation
- [ ] `http://localhost:8000/docs` loads with all endpoints listed

---

## End-to-End Workflow Test

### Step 1: Upload Answer Key
- [ ] Go to `/answer-key`
- [ ] Enter exam name: "Test Math"
- [ ] Add 2 questions:
  - [ ] Q1: "What is 2+2?" → "4" → 5 marks
  - [ ] Q2: "Solve for x: x+3=7" → "x=4" → 5 marks
- [ ] Upload a test image/PDF
- [ ] Click "Upload Answer Key"
- [ ] ✅ Success message appears
- [ ] ✅ Answer Key ID displayed
- [ ] **Copy the ID for next step**

### Step 2: Upload Student Paper
- [ ] Go to `/student-paper`
- [ ] Paste Answer Key ID from Step 1
- [ ] Enter student name: "Test Student"
- [ ] Upload a test image/PDF
- [ ] Click "Upload Paper"
- [ ] ✅ Success message appears
- [ ] ✅ Paper ID displayed (in blue box)

### Step 3: Evaluate Paper
- [ ] Right column shows "Ready for Evaluation"
- [ ] Paper ID is displayed
- [ ] Click "🧠 Evaluate Paper" button
- [ ] ⏳ Loading message: "Evaluating... (this may take a minute)"
- [ ] Wait for evaluation to complete (30-60 seconds)
- [ ] ✅ Green result box appears showing:
  - [ ] Student name
  - [ ] Total score (e.g., 7.5/10)
  - [ ] Percentage (e.g., 75%)
  - [ ] Question breakdown with scores
  - [ ] Expected vs student answers shown

### Step 4: View Results
- [ ] Go to `/results`
- [ ] Paste Answer Key ID from Step 1
- [ ] Click "Search" button
- [ ] ✅ Table appears with:
  - [ ] Student name
  - [ ] Score
  - [ ] Percentage (with colored badge)
  - [ ] Status: "evaluated"
  - [ ] Date/time

### Step 5: Export CSV
- [ ] "📥 Download CSV" button visible
- [ ] Click button
- [ ] ✅ File downloads: `results_[id].csv`
- [ ] Open in Excel/Sheets
- [ ] ✅ Contains:
  - [ ] Student names
  - [ ] Per-question scores
  - [ ] Total score
  - [ ] Max score
  - [ ] Percentage

---

## Error Handling Tests

### Missing Fields
- [ ] Try uploading answer key without exam name
  - [ ] Error message appears: "Please fill in all fields"
- [ ] Try evaluating without uploading paper first
  - [ ] Error message appears: "Please upload a paper first"

### Backend Connection
- [ ] Stop backend server
- [ ] Try to upload answer key
  - [ ] ✅ Error message shows: "Connection error" or similar
- [ ] Restart backend
  - [ ] ✅ Upload works again

### Invalid File Format
- [ ] Try uploading .txt file to answer key
  - [ ] ✅ File input rejects or backend returns error

---

## Performance Tests

- [ ] Answer key upload: < 5 seconds
- [ ] Paper upload: < 5 seconds
- [ ] Evaluation (OCR + SBERT): 30-60 seconds
- [ ] Results fetch: < 2 seconds
- [ ] CSV export: < 2 seconds

---

## Browser Compatibility

- [ ] Chrome/Edge: All features work
- [ ] Firefox: All features work
- [ ] Mobile Safari: Pages load (responsive)

---

## Data Validation

- [ ] Answer key ID can be copied from success message
- [ ] Same ID can be used for multiple student papers
- [ ] Multiple students can be evaluated for same exam
- [ ] Results show all students who were evaluated
- [ ] Scores are calculated correctly (0 to max_marks)

---

## UI/UX Tests

- [ ] Forms have clear labels
- [ ] Success messages are green with ✅
- [ ] Error messages are red with ❌
- [ ] Loading states show appropriate messages
- [ ] Buttons are clickable and provide feedback
- [ ] Font sizes are readable
- [ ] Colors are consistent
- [ ] Mobile view doesn't break (check at 375px width)

---

## Database Tests

- [ ] Check Supabase `answer_keys` table:
  - [ ] Records created when uploading answer key
  - [ ] Exam name saved correctly
  - [ ] Questions saved as JSON

- [ ] Check Supabase `student_papers` table:
  - [ ] Records created when uploading paper
  - [ ] Status changes from "pending" to "evaluated"
  - [ ] Scores saved correctly as JSON
  - [ ] Total score calculated correctly

---

## Final Verification

- [ ] All 4 frontend pages functional
- [ ] All 7 backend endpoints working
- [ ] Database tables populated correctly
- [ ] CSV export contains correct data
- [ ] No console errors (F12 → Console tab)
- [ ] No network errors (F12 → Network tab)

---

## Test Results Summary

| Component | Status | Notes |
|-----------|--------|-------|
| Backend API | ✅/❌ | |
| Frontend Pages | ✅/❌ | |
| Answer Key Upload | ✅/❌ | |
| Paper Upload | ✅/❌ | |
| Evaluation | ✅/❌ | |
| Results View | ✅/❌ | |
| CSV Export | ✅/❌ | |
| Database | ✅/❌ | |

---

**Date Tested**: ___________
**Tester**: ___________
**Notes**: ___________
