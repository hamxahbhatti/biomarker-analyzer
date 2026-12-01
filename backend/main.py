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


def _trim_policies(policies: dict) -> dict:
    """Strip verbose recommendation arrays — keeps thresholds and notes only."""
    import copy
    trimmed = copy.deepcopy(policies)
    for section in trimmed.values():
        if not isinstance(section, dict):
            continue
        for marker in section.values():
            if not isinstance(marker, dict):
                continue
            marker.pop("recommendations_on_high", None)
            marker.pop("recommendations_on_low", None)
    return trimmed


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

    # Step 2: Generate recommendations — only pass out-of-range biomarkers
    # and a trimmed policy set to stay within token limits
    flagged = [b for b in analysis.get("biomarkers", []) if b.get("status") == "out_of_range"]
    if not flagged:
        # Include sub-optimal normal markers too if nothing is out of range
        flagged = analysis.get("biomarkers", [])

    trimmed_policies = _trim_policies(POLICIES)

    recs = generate_recommendations(
        biomarkers=flagged,
        patient=analysis.get("patient", {}),
        policies=trimmed_policies,
    )

    return {**analysis, **recs}
