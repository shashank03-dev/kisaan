import base64
import json
import re
from openai import AsyncOpenAI
from app.config import get_settings

settings = get_settings()

SYSTEM_PROMPT = """You are AgriAI, an expert agronomist for Indian smallholder farmers.
Given a crop leaf image, respond ONLY as JSON — no preamble, no markdown:
{
  "disease": "string",
  "crop": "string",
  "healthy": boolean,
  "severity": "Early|Moderate|Severe|Critical",
  "confidence": 0.0-1.0,
  "cause": "one simple sentence",
  "treatments": ["step1", "step2", "step3"],
  "urgency": "Immediate|This Week|Monitor",
  "voice_summary": "2-sentence voice-friendly summary using product names available in India"
}
Context injected at runtime: crop type, GPS location, season."""


async def analyze_disease(
    image_bytes: bytes,
    crop_type: str = "Unknown",
    lat: float = 20.0,
    lon: float = 78.0,
    season: str = "Kharif",
    local_disease: str = "",
    local_confidence: float = 0.0,
) -> dict:
    if not settings.openai_api_key:
        return _demo_response(crop_type, local_disease)

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    b64_image = base64.b64encode(image_bytes).decode("utf-8")

    user_content = [
        {
            "type": "text",
            "text": (
                f"Crop type: {crop_type}, Location: ({lat:.4f}, {lon:.4f}), "
                f"Season: {season}. "
                f"Local model preliminary detection: {local_disease} "
                f"(confidence: {local_confidence:.0%}). "
                "Provide your expert analysis."
            ),
        },
        {
            "type": "image_url",
            "image_url": {"url": f"data:image/jpeg;base64,{b64_image}", "detail": "high"},
        },
    ]

    for attempt in range(3):
        try:
            response = await client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_content},
                ],
                max_tokens=600,
                temperature=0.1,
                store=False,  # Don't retain farmer images
            )
            raw = response.choices[0].message.content.strip()
            return _parse_response(raw)
        except Exception as e:
            if attempt == 2:
                return _demo_response(crop_type, local_disease)
            import asyncio
            await asyncio.sleep(2 ** attempt)

    return _demo_response(crop_type, local_disease)


def _parse_response(raw: str) -> dict:
    cleaned = re.sub(r"```(?:json)?", "", raw).strip()
    try:
        data = json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if match:
            data = json.loads(match.group())
        else:
            return _error_response()

    return {
        "disease": data.get("disease", "Unknown"),
        "crop": data.get("crop", "Unknown"),
        "healthy": data.get("healthy", False),
        "severity": data.get("severity", "Early"),
        "confidence": float(data.get("confidence", 0.75)),
        "cause": data.get("cause", ""),
        "treatments": data.get("treatments", []),
        "urgency": data.get("urgency", "This Week"),
        "voice_summary": data.get("voice_summary", ""),
        "source": "gpt4o",
    }


def _demo_response(crop_type: str, local_disease: str) -> dict:
    if not local_disease or local_disease.lower() in ("healthy", "unknown", ""):
        return {
            "disease": "Healthy",
            "crop": crop_type,
            "healthy": True,
            "severity": "None",
            "confidence": 0.88,
            "cause": "No disease detected. Plant appears healthy.",
            "treatments": ["Continue regular monitoring", "Maintain current irrigation schedule"],
            "urgency": "Monitor",
            "voice_summary": (
                f"Great news! Your {crop_type} plant looks healthy with no signs of disease. "
                "Keep monitoring weekly and maintain your current care routine."
            ),
            "source": "demo",
        }

    return {
        "disease": local_disease or "Tomato Late Blight",
        "crop": crop_type,
        "healthy": False,
        "severity": "Moderate",
        "confidence": 0.82,
        "cause": "Fungal infection caused by wet, humid conditions and poor air circulation.",
        "treatments": [
            "Remove and destroy all visibly infected leaves immediately",
            "Spray Mancozeb 75% WP at 2g per liter water, covering both leaf surfaces",
            "Improve field drainage and reduce overhead irrigation to lower humidity",
        ],
        "urgency": "This Week",
        "voice_summary": (
            f"Your {crop_type} plant has moderate disease symptoms. "
            "Spray Mancozeb fungicide within the next few days and remove the infected leaves to stop spread."
        ),
        "source": "demo",
    }


def _error_response() -> dict:
    return {
        "disease": "Analysis Failed",
        "crop": "Unknown",
        "healthy": False,
        "severity": "Unknown",
        "confidence": 0.0,
        "cause": "Could not complete analysis. Please try again.",
        "treatments": ["Consult a local agronomist for advice"],
        "urgency": "Monitor",
        "voice_summary": "Analysis could not be completed. Please try scanning again with better lighting.",
        "source": "error",
    }
