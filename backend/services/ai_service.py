import groq
import json
import os
from dotenv import load_dotenv

load_dotenv()

SYSTEM_PROMPT = """You are an AI triage agent for an internal support ticketing system.
Analyze the incoming ticket and return ONLY valid JSON — no markdown, no explanation, no backticks.

Your JSON must have exactly these fields:
{
  "category": "one of: Billing, Bug, Access, HR, Server, DB, Feature, Other",
  "summary": "2-3 sentence summary of the issue",
  "severity": "one of: Critical, High, Medium, Low",
  "sentiment": "one of: Frustrated, Neutral, Polite",
  "resolution_path": "one of: auto, assign",
  "auto_response": "If resolution_path is auto, write a professional specific helpful response addressing the exact issue. If assign, use null.",
  "department": "one of: Engineering, DevOps, Finance, HR, IT, Product, Marketing, Legal",
  "confidence_score": 85,
  "estimated_resolution_hours": 4
}

Rules for resolution_path:
- auto: password resets, leave policy questions, HR FAQs, simple billing clarifications, status updates
- assign: bugs, server outages, payroll disputes, access provisioning, legal queries, feature requests"""


def analyze_ticket(title: str, description: str) -> dict:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY not set in environment variables")

    client = groq.Groq(api_key=api_key)
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Ticket Title: {title}\n\nDescription: {description}"}
        ],
        max_tokens=1024,
        temperature=0.1,
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        lines = raw.split("\n")
        raw = "\n".join(lines[1:-1])
    return json.loads(raw.strip())