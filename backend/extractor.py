import os
import json
import re
import fitz  # PyMuPDF
from groq import Groq

SYSTEM_PROMPT = """You are a medical lab report analyzer. Your job is to extract ALL biomarkers from a lab report,
standardize their names to English, and classify each result.

Always return valid JSON matching this exact schema:
{
  "patient": {
    "age": <number, calculated from date of birth if present>,
    "sex": "male" or "female"
  },
  "biomarkers": [
    {
      "name_english": "<standardized English name>",
      "name_original": "<name as it appears in the report>",
      "value_raw": "<raw value as string>",
      "value_numeric": <numeric value or null if non-numeric>,
      "unit": "<standardized unit in English>",
      "reference_range_text": "<range as shown in report>",
      "reference_low": <lower bound as number or null>,
      "reference_high": <upper bound as number or null>,
      "status": "optimal" | "normal" | "out_of_range"
    }
  ]
}

Classification rules:
- "out_of_range": value is outside the reference range shown in the report
- "optimal": value is within range AND meets tighter optimal thresholds:
    LDL Cholesterol < 100 mg/dL
    Total Cholesterol < 180 mg/dL
    HbA1c < 5.0%
    Triglycerides < 100 mg/dL
    HDL Cholesterol (male) > 50 mg/dL, (female) > 60 mg/dL
    CRP / C-Reactive Protein < 1 mg/L
    Fasting Glucose < 90 mg/dL
    Blood Pressure Systolic < 120, Diastolic < 80
- "normal": within range but optimal criteria not met or not applicable

Extract EVERY test result — including percentages, absolute counts, immunology, and any other reported values.
Translate all Spanish terms to English. Use standard clinical English names.
"""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    pages = []
    for page in doc:
        pages.append(page.get_text())
    return "\n".join(pages)


def analyze_report(pdf_bytes: bytes) -> dict:
    text = extract_text_from_pdf(pdf_bytes)

    client = Groq(api_key=os.environ["GROQ_API_KEY"])

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Analyze this lab report and return JSON:\n\n{text}",
            },
        ],
        temperature=0.1,
        max_tokens=8192,
    )

    content = response.choices[0].message.content
    # Strip markdown code fences if the model wrapped the JSON
    match = re.search(r"```(?:json)?\s*([\s\S]+?)\s*```", content)
    if match:
        content = match.group(1)
    return json.loads(content)
