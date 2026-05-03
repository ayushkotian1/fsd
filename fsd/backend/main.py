"""FastAPI main application"""
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import answer_key, exam, auth

# Initialize FastAPI app
app = FastAPI(
    title="AI-Powered Exam Evaluation System",
    description="FastAPI backend for OCR-based exam scoring using SBERT",
    version="1.0.0",
)

# CORS middleware for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directories exist
Path("uploads/answer-keys").mkdir(parents=True, exist_ok=True)
Path("uploads/students").mkdir(parents=True, exist_ok=True)

# Register routers
app.include_router(auth.router)
app.include_router(answer_key.router)
app.include_router(exam.router)


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
