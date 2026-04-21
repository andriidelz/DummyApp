from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models import Post
from app.schemas import PostCreate, PostUpdate


async def get_posts(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 20,
    sort_by: str = "id",
    sort_order: str = "asc",
    user_id: int | None = None,
) -> tuple[list[Post], int]:
    allowed_sort = {"id", "title", "reactions", "user_id", "created_at"}
    if sort_by not in allowed_sort:
        sort_by = "id"

    col = getattr(Post, sort_by)
    order = col.asc() if sort_order == "asc" else col.desc()

    base_query = select(Post)
    count_query = select(func.count()).select_from(Post)

    if user_id is not None:
        base_query = base_query.where(Post.user_id == user_id)
        count_query = count_query.where(Post.user_id == user_id)

    total_result = await db.execute(count_query)
    total = total_result.scalar_one()

    result = await db.execute(
        base_query.options(selectinload(Post.user)).order_by(order).offset(skip).limit(limit)
    )
    posts = result.scalars().all()
    return list(posts), total


async def get_post(db: AsyncSession, post_id: int) -> Post | None:
    result = await db.execute(
        select(Post).where(Post.id == post_id).options(selectinload(Post.user))
    )
    return result.scalar_one_or_none()


async def create_post(db: AsyncSession, data: PostCreate) -> Post:
    post = Post(**data.model_dump())
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return post


async def update_post(db: AsyncSession, post: Post, data: PostUpdate) -> Post:
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(post, field, value)
    await db.commit()
    await db.refresh(post)
    return post


async def delete_post(db: AsyncSession, post: Post) -> None:
    await db.delete(post)
    await db.commit()
