import os
import json
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from extractor import analyze_report
from recommender import generate_recommendations

load_dotenv()

app = FastAPI(title="Biomarker Analyzer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

POLICIES = json.loads((Path(__file__).parent / "policies.json").read_text())


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    pdf_bytes = await file.read()
    if len(pdf_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 20MB).")

    if not os.environ.get("GROQ_API_KEY"):
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured.")

    # Step 1: Extract and classify biomarkers
    analysis = analyze_report(pdf_bytes)

    # Step 2: Generate recommendations grounded in clinical policies
    recs = generate_recommendations(
        biomarkers=analysis.get("biomarkers", []),
        patient=analysis.get("patient", {}),
        policies=POLICIES,
    )

    return {**analysis, **recs}
