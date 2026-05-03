"use client";

import Link from "next/link";

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          AI-Powered Exam Evaluation
        </h1>
        <p className="text-xl text-gray-100 mb-8">
          Automatically evaluate student papers using OCR and AI-powered semantic scoring
        </p>
      </div>

      {/* Main Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {/* Card 1: Upload Answer Key */}
        <Link href="/answer-key">
          <div className="card cursor-pointer transform hover:scale-105 transition-transform">
            <div className="text-4xl mb-3">📋</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Upload Answer Key
            </h2>
            <p className="text-gray-600">
              Upload your exam answer key with expected answers and marking scheme
            </p>
          </div>
        </Link>

        {/* Card 2: Upload Student Papers */}
        <Link href="/student-paper">
          <div className="card cursor-pointer transform hover:scale-105 transition-transform">
            <div className="text-4xl mb-3">📄</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Upload Student Papers
            </h2>
            <p className="text-gray-600">
              Upload scanned student answer sheets for automated evaluation
            </p>
          </div>
        </Link>

        {/* Card 3: View Results */}
        <Link href="/results">
          <div className="card cursor-pointer transform hover:scale-105 transition-transform">
            <div className="text-4xl mb-3">📊</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              View Results
            </h2>
            <p className="text-gray-600">
              Check evaluation results and download detailed reports
            </p>
          </div>
        </Link>
      </div>

      {/* Features Section */}
      <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Key Features</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="flex gap-4">
            <span className="text-2xl">🔍</span>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Advanced OCR</h3>
              <p className="text-gray-600">
                Uses Tesseract OCR with image preprocessing for accurate text extraction
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">🧠</span>
            <div>
              <h3 className="font-bold text-lg text-gray-800">AI Scoring</h3>
              <p className="text-gray-600">
                SBERT semantic similarity for intelligent, context-aware grading
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">💾</span>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Secure Storage</h3>
              <p className="text-gray-600">
                All data securely stored in Supabase PostgreSQL database
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="text-2xl">📥</span>
            <div>
              <h3 className="font-bold text-lg text-gray-800">CSV Export</h3>
              <p className="text-gray-600">
                Download results as CSV for further analysis and record keeping
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">How It Works</h2>
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              1
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Upload Answer Key</h3>
              <p className="text-gray-600">
                Start by uploading your exam answer key with expected answers
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              2
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Upload Student Papers</h3>
              <p className="text-gray-600">
                Upload scanned or photographed student answer sheets
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              3
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">Automatic Evaluation</h3>
              <p className="text-gray-600">
                System extracts text and scores using AI-powered semantic analysis
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0">
              4
            </div>
            <div>
              <h3 className="font-bold text-lg text-gray-800">View & Export Results</h3>
              <p className="text-gray-600">
                Review results and export detailed reports as CSV files
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
