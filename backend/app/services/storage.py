import io
import os
import uuid
import aiofiles
import boto3
from botocore.config import Config
from app.config import get_settings

settings = get_settings()

LOCAL_MEDIA_DIR = "/tmp/agri-ai-media"
os.makedirs(LOCAL_MEDIA_DIR, exist_ok=True)


def _get_r2_client():
    if not all([settings.cloudflare_r2_access_key, settings.cloudflare_r2_secret_key, settings.cloudflare_r2_endpoint]):
        return None
    return boto3.client(
        "s3",
        endpoint_url=settings.cloudflare_r2_endpoint,
        aws_access_key_id=settings.cloudflare_r2_access_key,
        aws_secret_access_key=settings.cloudflare_r2_secret_key,
        config=Config(signature_version="s3v4"),
        region_name="auto",
    )


async def upload_image(image_bytes: bytes, key: str) -> str:
    r2 = _get_r2_client()
    if r2 and settings.cloudflare_r2_bucket:
        try:
            r2.put_object(
                Bucket=settings.cloudflare_r2_bucket,
                Key=key,
                Body=image_bytes,
                ContentType="image/jpeg",
            )
            return f"https://{settings.cloudflare_r2_bucket}.r2.cloudflarestorage.com/{key}"
        except Exception:
            pass
    # Local fallback
    path = os.path.join(LOCAL_MEDIA_DIR, key.replace("/", "_"))
    async with aiofiles.open(path, "wb") as f:
        await f.write(image_bytes)
    return f"http://localhost:8000/media/{key}"


async def upload_audio(audio_bytes: bytes, key: str) -> str:
    r2 = _get_r2_client()
    if r2 and settings.cloudflare_r2_bucket:
        try:
            r2.put_object(
                Bucket=settings.cloudflare_r2_bucket,
                Key=key,
                Body=audio_bytes,
                ContentType="audio/mpeg",
            )
            return f"https://{settings.cloudflare_r2_bucket}.r2.cloudflarestorage.com/{key}"
        except Exception:
            pass
    path = os.path.join(LOCAL_MEDIA_DIR, key.replace("/", "_"))
    async with aiofiles.open(path, "wb") as f:
        await f.write(audio_bytes)
    return f"http://localhost:8000/media/{key}"
