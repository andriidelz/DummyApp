from fastapi import APIRouter

from app.api.users import router as users_router
from app.api.posts import router as posts_router
from app.api.dummyjson import router as dummyjson_router
from app.api.seed import router as seed_router

api_router = APIRouter()
api_router.include_router(users_router)
api_router.include_router(posts_router)
api_router.include_router(dummyjson_router)
api_router.include_router(seed_router)
