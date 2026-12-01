import os
import json
import re
from groq import Groq

RECOMMENDATION_PROMPT = """You are a longevity medicine AI trained on clinical guidelines from ADA 2024, AHA/ACC 2024, WHO, and ESC 2023.

You will receive:
1. A patient's biomarker analysis (name, value, unit, reference range, status)
2. Clinical policies with evidence-based thresholds and specific recommendations

Your task: generate a personalized health assessment with actionable recommendations.

RULES:
- Only generate recommendations for biomarkers that are "out_of_range" or sub-optimal (within normal range but not optimal per policies)
- Personalize every recommendation to the patient's specific age and sex
- Rank by clinical urgency: urgent > high > moderate > low
- Maximum 6 recommendations total — focus on the most impactful ones
- If any value exceeds 3x its upper reference limit, flag it as urgent
- For combinations of related markers (e.g., high LDL + high total cholesterol + low HDL), combine into one recommendation
- Always cite the guideline source
- Keep language clear, empathetic, and actionable — not clinical jargon

Return ONLY valid JSON with this exact structure:
{
  "health_summary": {
    "cardiovascular_risk": "low" | "moderate" | "high" | "very_high",
    "metabolic_risk": "low" | "moderate" | "high",
    "inflammatory_risk": "low" | "moderate" | "high",
    "headline": "one sentence plain-language overall assessment",
    "positive_findings": ["specific good finding 1", "specific good finding 2"],
    "key_concerns": ["specific concern 1", "specific concern 2"]
  },
  "recommendations": [
    {
      "biomarker": "English biomarker name",
      "priority": "urgent" | "high" | "moderate" | "low",
      "current_value": "value + unit",
      "why_it_matters": "1–2 sentences personalized to this patient's age/sex explaining clinical significance",
      "actions": ["specific action 1", "specific action 2", "specific action 3"],
      "foods_to_increase": ["food 1", "food 2"],
      "foods_to_reduce": ["food 1", "food 2"],
      "timeframe": "when to expect improvement and when to retest",
      "policy_source": "guideline name and year"
    }
  ],
  "urgent_flags": [
    {
      "biomarker": "name",
      "message": "clear urgent message",
      "action": "see a doctor immediately / within X days"
    }
  ]
}
"""


def generate_recommendations(biomarkers: list, patient: dict, policies: dict) -> dict:
    client = Groq(api_key=os.environ["GROQ_API_KEY"])

    payload = {
        "patient": patient,
        "biomarkers": biomarkers,
        "clinical_policies": policies,
    }

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {"role": "system", "content": RECOMMENDATION_PROMPT},
            {
                "role": "user",
                "content": f"Generate recommendations for this patient:\n\n{json.dumps(payload, indent=2)}",
            },
        ],
        temperature=0.2,
        max_tokens=8192,
    )

    content = response.choices[0].message.content
    match = re.search(r"```(?:json)?\s*([\s\S]+?)\s*```", content)
    if match:
        content = match.group(1)

    # Find the outermost JSON object in case there's surrounding text
    brace_start = content.find("{")
    if brace_start != -1:
        content = content[brace_start:]

    return json.loads(content)
