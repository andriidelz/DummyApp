from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.database import get_db
from app.schemas import PaginatedPosts, PostCreate, PostOut, PostUpdate, PostWithUser

router = APIRouter(prefix="/posts", tags=["posts"])


@router.get("", response_model=PaginatedPosts)
async def list_posts(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=500),
    sort_by: str = Query("id"),
    sort_order: str = Query("asc", pattern="^(asc|desc)$"),
    user_id: int | None = Query(None),
    db: AsyncSession = Depends(get_db),
):
    posts, total = await crud.get_posts(
        db, skip=skip, limit=limit, sort_by=sort_by, sort_order=sort_order, user_id=user_id
    )
    return PaginatedPosts(items=posts, total=total, skip=skip, limit=limit)


@router.get("/{post_id}", response_model=PostWithUser)
async def get_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@router.post("", response_model=PostOut, status_code=201)
async def create_post(data: PostCreate, db: AsyncSession = Depends(get_db)):
    if data.user_id <= 0:
        raise HTTPException(status_code=400, detail="Invalid user_id")
    user = await crud.get_user(db, data.user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return await crud.create_post(db, data)


@router.patch("/{post_id}", response_model=PostOut)
async def update_post(
    post_id: int, data: PostUpdate, db: AsyncSession = Depends(get_db)
):
    post = await crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
 
    # If user_id is being changed, validate the new user exists
    if data.user_id is not None:
        if data.user_id <= 0:
            raise HTTPException(status_code=400, detail="Invalid user_id")
        user = await crud.get_user(db, data.user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
 
    try:
        return await crud.update_post(db, post, data)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Update failed due to a conflict")


@router.delete("/{post_id}", status_code=204)
async def delete_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    await crud.delete_post(db, post)
