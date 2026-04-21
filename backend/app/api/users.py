from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.exc import IntegrityError 
from sqlalchemy.ext.asyncio import AsyncSession

from app import crud
from app.database import get_db
from app.schemas import PaginatedUsers, UserCreate, UserOut, UserUpdate, UserWithPosts

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=PaginatedUsers)
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=500),
    sort_by: str = Query("id"),
    sort_order: str = Query("asc", pattern="^(asc|desc)$"),
    db: AsyncSession = Depends(get_db),
):
    users, total = await crud.get_users(db, skip=skip, limit=limit, sort_by=sort_by, sort_order=sort_order)
    return PaginatedUsers(items=users, total=total, skip=skip, limit=limit)


@router.get("/{user_id}", response_model=UserWithPosts)
async def get_user(user_id: int, db: AsyncSession = Depends(get_db)):
    user = await crud.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("", response_model=UserOut, status_code=201)
async def create_user(data: UserCreate, db: AsyncSession = Depends(get_db)):
    if await crud.get_user_by_username(db, data.username):
        raise HTTPException(status_code=400, detail="Username already exists")
    if await crud.get_user_by_email(db, data.email):
        raise HTTPException(status_code=400, detail="Email already exists")
    return await crud.create_user(db, data)


@router.patch("/{user_id}", response_model=UserOut)
async def update_user(
    user_id: int, data: UserUpdate, db: AsyncSession = Depends(get_db)
):
    user = await crud.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
 
    # Validate uniqueness only for fields being changed
    if data.username and data.username != user.username:
        if await crud.get_user_by_username(db, data.username):
            raise HTTPException(status_code=400, detail="Username already exists")
    if data.email and data.email != user.email:
        if await crud.get_user_by_email(db, data.email):
            raise HTTPException(status_code=400, detail="Email already exists")
 
    try:
        return await crud.update_user(db, user, data)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status_code=400, detail="Username or email already exists")


@router.delete("/{user_id}", status_code=204)
async def delete_user(user_id: int, db: AsyncSession = Depends(get_db)):
    user = await crud.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    await crud.delete_user(db, user)
