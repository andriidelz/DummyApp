from datetime import datetime

from pydantic import BaseModel, EmailStr


# ── User schemas ──────────────────────────────────────────────────────────────


class UserBase(BaseModel):
    first_name: str
    last_name: str
    username: str
    email: str
    phone: str | None = None
    age: int | None = None


class UserCreate(UserBase):
    external_id: int | None = None


class UserUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    username: str | None = None
    email: str | None = None
    phone: str | None = None
    age: int | None = None


class UserOut(UserBase):
    id: int
    external_id: int | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class UserWithPosts(UserOut):
    posts: list["PostOut"] = []


# ── Post schemas ──────────────────────────────────────────────────────────────


class PostBase(BaseModel):
    title: str
    body: str
    tags: str | None = None
    reactions: int = 0


class PostCreate(PostBase):
    user_id: int
    external_id: int | None = None


class PostUpdate(BaseModel):
    title: str | None = None
    body: str | None = None
    tags: str | None = None
    reactions: int | None = None
    user_id: int | None = None


class PostOut(PostBase):
    id: int
    external_id: int | None
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PostWithUser(PostOut):
    user: UserOut | None = None


# ── Pagination ────────────────────────────────────────────────────────────────


class PaginatedUsers(BaseModel):
    items: list[UserOut]
    total: int
    skip: int
    limit: int


class PaginatedPosts(BaseModel):
    items: list[PostOut]
    total: int
    skip: int
    limit: int


UserWithPosts.model_rebuild()
