from fastapi import APIRouter, HTTPException
import httpx

from app.config import settings

router = APIRouter(prefix="/dummyjson", tags=["dummyjson"])

BASE = settings.dummyjson_base_url


async def _fetch(path: str) -> dict:
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(f"{BASE}{path}")
    if resp.status_code != 200:
        raise HTTPException(status_code=resp.status_code, detail="DummyJSON error")
    return resp.json()


@router.get("/users")
async def proxy_users(limit: int = 30, skip: int = 0):
    return await _fetch(f"/users?limit={limit}&skip={skip}")


@router.get("/users/{user_id}")
async def proxy_user(user_id: int):
    return await _fetch(f"/users/{user_id}")


@router.get("/posts")
async def proxy_posts(limit: int = 30, skip: int = 0):
    return await _fetch(f"/posts?limit={limit}&skip={skip}")


@router.get("/posts/{post_id}")
async def proxy_post(post_id: int):
    return await _fetch(f"/posts/{post_id}")
