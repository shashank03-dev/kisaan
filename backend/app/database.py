from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
import redis.asyncio as aioredis
from app.config import get_settings

settings = get_settings()

# Auto-detect SQLite vs PostgreSQL
_raw_url = settings.database_url
if _raw_url.startswith("sqlite"):
    # aiosqlite path — no pool_size/max_overflow
    db_url = _raw_url if "aiosqlite" in _raw_url else _raw_url.replace("sqlite://", "sqlite+aiosqlite://")
    engine = create_async_engine(db_url, echo=settings.debug, connect_args={"check_same_thread": False})
else:
    db_url = _raw_url.replace("postgresql://", "postgresql+asyncpg://")
    engine = create_async_engine(db_url, echo=settings.debug, pool_size=10, max_overflow=20)

AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


_redis_client = None
_redis_unavailable = False


async def get_redis() -> aioredis.Redis | None:
    global _redis_client, _redis_unavailable
    if _redis_unavailable:
        return None
    if _redis_client is None:
        try:
            client = aioredis.from_url(settings.redis_url, decode_responses=True, socket_connect_timeout=2)
            await client.ping()
            _redis_client = client
        except Exception:
            _redis_unavailable = True
            return None
    return _redis_client
