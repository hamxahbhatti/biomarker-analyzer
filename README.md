# Biomarker Analyzer

Upload any lab report PDF → extract all biomarkers → classify as **optimal**, **normal**, or **out of range** based on the patient's age and sex.

## How it works

1. **PDF extraction** – PyMuPDF pulls raw text from every page of the report
2. **AI analysis** – Groq (Llama 3.3 70B) reads the text and returns structured JSON with:
   - Biomarker name translated to English
   - Value, unit, and reference range standardized
   - Status classified as `optimal`, `normal`, or `out_of_range`
3. **Frontend** – React app displays a color-coded results table

### Classification logic
| Status | Meaning |
|---|---|
| ✦ Optimal | Within range **and** meets tighter clinical targets (e.g. LDL < 100, HbA1c < 5%) |
| ✓ Normal | Within the reference range shown in the report |
| ! Out of Range | Below or above the reference range |

---

## Local development

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # add your GROQ_API_KEY
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api/*` → `http://localhost:8000` automatically.

---

## Deployment

### Backend → Railway

1. Connect the `backend/` folder to a new Railway service
2. Set the env var `GROQ_API_KEY` in Railway's Variables tab
3. Railway auto-detects the `Dockerfile` and deploys

### Frontend → Vercel

1. Connect the `frontend/` folder to a new Vercel project
2. Set env var `VITE_API_URL=https://your-railway-backend-url.up.railway.app`
3. Vercel auto-builds with `npm run build`

---

## Cloud architecture (production)

For production scale the same architecture maps cleanly to managed cloud services:

| Component | Cloud equivalent |
|---|---|
| FastAPI backend | AWS Lambda + API Gateway (containerized, pay-per-use) |
| PDF temporary storage | S3 (presigned URLs, auto-expiry) |
| Secrets | AWS Secrets Manager |
| Frontend | CloudFront + S3 |
| AI inference | Groq (or Amazon Bedrock with Llama) |

Railway + Vercel is the fastest path to a working demo. Switching to AWS is a config change, not a code change.

---

## Stack

- **Backend**: Python 3.11 · FastAPI · PyMuPDF · Groq SDK
- **AI model**: `llama-3.3-70b-versatile` via Groq free tier
- **Frontend**: React 18 · TypeScript · Vite
- **Deploy**: Railway (backend) · Vercel (frontend)
