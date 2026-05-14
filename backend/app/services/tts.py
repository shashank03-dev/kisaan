import uuid
import io
from openai import AsyncOpenAI
from app.config import get_settings
from app.services.storage import upload_audio

settings = get_settings()


async def generate_voice(text: str, voice: str = "nova", speed: float = 1.0) -> str:
    """Generate TTS audio and return URL. Falls back gracefully if no API key."""
    if not settings.openai_api_key:
        return ""

    client = AsyncOpenAI(api_key=settings.openai_api_key)

    try:
        response = await client.audio.speech.create(
            model="tts-1",
            voice=voice,
            input=text[:4096],
            speed=max(0.25, min(4.0, speed)),
        )
        audio_bytes = response.content
        audio_id = str(uuid.uuid4())
        url = await upload_audio(audio_bytes, f"audio/{audio_id}.mp3")
        return url
    except Exception:
        return ""


async def generate_disease_voice(analysis: dict) -> str:
    summary = analysis.get("voice_summary", "")
    if not summary:
        disease = analysis.get("disease", "Unknown condition")
        severity = analysis.get("severity", "")
        urgency = analysis.get("urgency", "")
        treatments = analysis.get("treatments", [])
        first_treatment = treatments[0] if treatments else "consult an agronomist"
        summary = (
            f"Your crop has {disease}. "
            f"Severity is {severity}. "
            f"Action needed: {first_treatment}. "
            f"Urgency: {urgency}."
        )
    return await generate_voice(summary)


async def generate_yield_voice(prediction: dict) -> str:
    summary = prediction.get("voice_summary", "")
    if not summary:
        crop = prediction.get("crop", "your crop")
        yield_val = prediction.get("predicted_yield", 0)
        area = prediction.get("area_acres", 1)
        total = yield_val * area
        summary = (
            f"Your yield prediction for {crop} is {yield_val:.1f} tons per acre, "
            f"with a total expected harvest of {total:.1f} tons from your farm. "
            "Check the app for detailed recommendations."
        )
    return await generate_voice(summary)
