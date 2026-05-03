# AI Exam Evaluator - Frontend

Next.js frontend for the AI-Powered Exam Evaluation System.

## Features

- 📄 **Upload Answer Keys** - Define expected answers and marks per question
- ✏️ **Upload Student Papers** - Upload student answer sheets (PDF or images)
- 🧠 **Automatic Evaluation** - OCR + SBERT semantic similarity scoring
- 📊 **Results Dashboard** - View scores, percentages, and detailed breakdowns
- 📥 **Export to CSV** - Download evaluation results as spreadsheet

## Setup

### Prerequisites
- Node.js 18+
- Backend API running on `http://localhost:8000`

### Installation

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

- `app/page.tsx` - Home page with workflow overview
- `app/answer-key/page.tsx` - Answer key upload form
- `app/student-paper/page.tsx` - Student paper upload & evaluation
- `app/results/page.tsx` - Results dashboard and CSV export
- `app/layout.tsx` - Navigation and global layout
- `lib/api.ts` - API endpoints configuration

## Workflow

### Step 1: Upload Answer Key
1. Go to "Upload Answer Key"
2. Enter exam name (e.g., "Math Midterm")
3. Add questions with expected answers and max marks
4. Upload answer key file (PDF or image)
5. Copy the **Answer Key ID** for later use

### Step 2: Upload Student Papers
1. Go to "Upload Paper"
2. Paste the **Answer Key ID** from Step 1
3. Enter student name
4. Upload student's answer sheet (PDF or image)
5. Click "Evaluate Paper" to score

### Step 3: View Results
1. Go to "Results"
2. Paste the **Answer Key ID**
3. Search to view all evaluated students
4. Download CSV for further analysis

## API Integration

The frontend communicates with the backend API:

- **Base URL**: `http://localhost:8000`
- **Endpoints**:
  - `POST /api/answer-key/upload` - Upload answer key
  - `POST /api/exam/upload` - Upload student paper
  - `POST /api/exam/{id}/evaluate` - Evaluate a paper
  - `GET /api/exam/{id}/results` - Get all results for exam
  - `GET /api/exam/{id}/export` - Download CSV

See `lib/api.ts` for full configuration.

## Technologies

- **Framework**: Next.js 16
- **Styling**: Tailwind CSS 4
- **State**: React Hooks
- **Language**: TypeScript

## Development

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

### Production

```bash
npm start
```

## Environment Variables

Create `.env.local` to override the API URL:

```
NEXT_PUBLIC_API_URL=http://your-api-url:8000
```

## Notes

- The system requires the backend to be running
- File uploads are sent to backend storage
- OCR and evaluation may take 30-60 seconds per student
- CSV export includes per-question scores and percentages
