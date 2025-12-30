from fastapi import Request
from fastapi.responses import JSONResponse
from jose import JWTError, jwt
from ..config.settings import settings
import time


class JWTMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        request = Request(scope)

        # Extract token from Authorization header
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]

            try:
                # Decode the JWT token
                payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
                user_id = payload.get("sub")

                if user_id:
                    # Add user info to request state
                    request.state.user_id = user_id
            except JWTError:
                # Invalid token, but we don't block the request here
                # Authentication will be handled by dependency injection
                pass

        await self.app(scope, receive, send)