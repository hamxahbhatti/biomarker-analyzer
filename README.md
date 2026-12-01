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

## Cloud architecture (Azure — production)

The current stack (Railway + Vercel + Groq) is chosen for rapid prototyping with zero infrastructure overhead. For a production deployment, the same architecture maps directly onto Azure managed services — the application code is unchanged.

```
┌─────────────────────────────────────────────────────────────┐
│                        Azure (Production)                   │
│                                                             │
│  ┌──────────────────┐        ┌──────────────────────────┐   │
│  │  Azure Static    │        │   Azure API Management   │   │
│  │  Web Apps        │───────▶│   (rate limiting, auth,  │   │
│  │  (React frontend)│        │    CORS, usage metering) │   │
│  └──────────────────┘        └────────────┬─────────────┘   │
│                                           │                 │
│                              ┌────────────▼─────────────┐   │
│                              │   Azure Container Apps   │   │
│                              │   (FastAPI backend,      │   │
│                              │    auto-scales to zero)  │   │
│                              └──────┬──────────┬────────┘   │
│                                     │          │            │
│                   ┌─────────────────▼─┐  ┌────▼──────────┐ │
│                   │  Azure Blob       │  │  Azure AI     │ │
│                   │  Storage          │  │  Foundry      │ │
│                   │  (temp PDF store, │  │  (Llama 3.3   │ │
│                   │   auto-expiry 1h) │  │   hosted,     │ │
│                   └───────────────────┘  │   serverless) │ │
│                                          └───────────────┘ │
│                                                             │
│  ┌──────────────────┐   ┌─────────────────────────────┐    │
│  │  Azure Key Vault │   │  Azure Monitor +             │    │
│  │  (API secrets)   │   │  Application Insights        │    │
│  └──────────────────┘   │  (logs, errors, latency)     │    │
│                          └─────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Service breakdown

| Component | Azure service | Why |
|---|---|---|
| **Frontend** | Azure Static Web Apps | Global CDN, free tier, CI/CD built in, custom domains |
| **Backend** | Azure Container Apps | Serverless containers — scales to zero between uploads, pay-per-request |
| **API gateway** | Azure API Management | Rate limiting per user, request logging, CORS, future auth (OAuth / API keys) |
| **PDF staging** | Azure Blob Storage | Presigned upload URLs; lifecycle policy auto-deletes after 1 hour |
| **AI inference** | Azure AI Foundry (Llama 3.3 / Phi-4) | Serverless open-source model endpoints — same Llama model, no GPU management, billed per token |
| **Secrets** | Azure Key Vault | Managed identity access from Container Apps — no secrets in env vars |
| **Observability** | Azure Monitor + Application Insights | Distributed traces, error alerting, per-request latency dashboard |

### Why Azure AI Foundry instead of Groq in production

Groq is used in development because it has a generous free tier and zero setup. In production on Azure:
- **Azure AI Foundry** hosts the same open-source Llama and Phi models as serverless endpoints
- Access is controlled via Azure RBAC and managed identity — no external API keys
- Usage is billed per token through the same Azure subscription, with cost alerts
- SLA-backed uptime vs. Groq's best-effort free tier

Switching is a one-line change in `extractor.py` (endpoint URL + credential), not an architectural change.

### Cost at low volume (estimate)

| Service | Est. monthly cost |
|---|---|
| Azure Static Web Apps | Free |
| Azure Container Apps (< 1M req) | ~$0–5 |
| Azure Blob Storage (< 1 GB) | ~$0.02 |
| Azure AI Foundry (Llama, 10K reports) | ~$5–15 |
| Azure Monitor | Free up to 5 GB logs |
| **Total** | **~$10–20/month** |

---

## Stack

- **Backend**: Python 3.11 · FastAPI · PyMuPDF · Groq SDK
- **AI model**: `llama-3.3-70b-versatile` via Groq free tier
- **Frontend**: React 18 · TypeScript · Vite
- **Deploy**: Railway (backend) · Vercel (frontend)
