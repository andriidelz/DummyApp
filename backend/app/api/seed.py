from fastapi import APIRouter, Depends
import httpx
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.config import settings
from app.database import get_db
from app.schemas import PostCreate, UserCreate

router = APIRouter(prefix="/seed", tags=["seed"])

BASE = settings.dummyjson_base_url


@router.post("")
async def seed_database(db: AsyncSession = Depends(get_db)):
    """Import users and their posts from DummyJSON into the local database."""
    async with httpx.AsyncClient(timeout=20) as client:
        users_resp = await client.get(f"{BASE}/users?limit=10")
        users_data = users_resp.json().get("users", [])

        imported_users = 0
        imported_posts = 0
        user_id_map: dict[int, int] = {}

        for u in users_data:
            existing = await crud.get_user_by_username(db, u["username"])
            if existing:
                user_id_map[u["id"]] = existing.id
                continue

            # Check email too
            existing_email = await crud.get_user_by_email(db, u["email"])
            if existing_email:
                user_id_map[u["id"]] = existing_email.id
                continue

            new_user = await crud.create_user(
                db,
                UserCreate(
                    external_id=u["id"],
                    first_name=u["firstName"],
                    last_name=u["lastName"],
                    username=u["username"],
                    email=u["email"],
                    phone=u.get("phone"),
                    age=u.get("age"),
                ),
            )
            user_id_map[u["id"]] = new_user.id
            imported_users += 1

        posts_resp = await client.get(f"{BASE}/posts?limit=30")
        posts_data = posts_resp.json().get("posts", [])

        for p in posts_data:
            external_user_id = p.get("userId")
            local_user_id = user_id_map.get(external_user_id)
            if local_user_id is None:
                continue

            # Skip if already imported
            from sqlalchemy import select
            from app.models import Post
            exists = await db.execute(select(Post).where(Post.external_id == p["id"]))
            if exists.scalar_one_or_none():
                continue

            tags_str = ", ".join(p.get("tags", []))
            reactions = p.get("reactions", 0)
            if isinstance(reactions, dict):
                reactions = reactions.get("likes", 0)

            await crud.create_post(
                db,
                PostCreate(
                    external_id=p["id"],
                    title=p["title"],
                    body=p["body"],
                    tags=tags_str,
                    reactions=reactions,
                    user_id=local_user_id,
                ),
            )
            imported_posts += 1

    return {
        "message": "Seed complete",
        "imported_users": imported_users,
        "imported_posts": imported_posts,
    }
