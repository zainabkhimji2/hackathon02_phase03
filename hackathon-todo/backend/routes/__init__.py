from fastapi import APIRouter
import routes.auth
import routes.tasks
import routes.chat

router = APIRouter()
router.include_router(routes.auth.router, prefix="/auth", tags=["auth"])
router.include_router(routes.tasks.router, prefix="/tasks", tags=["tasks"])
router.include_router(routes.chat.router, tags=["chat"])