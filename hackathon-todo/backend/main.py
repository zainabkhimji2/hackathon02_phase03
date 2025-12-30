from dotenv import load_dotenv
# Load environment variables FIRST before any other imports
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import router as api_router
from config.settings import settings
from db import create_db_and_tables

app = FastAPI(
    title="Todo App API",
    description="FastAPI backend for the Todo application with JWT authentication",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routes
app.include_router(api_router, prefix="/api/v1")

@app.on_event("startup")
def on_startup():
    import os
    print("=" * 80)
    print("🚀 Backend Starting Up...")
    print(f"✅ OPENAI_API_KEY loaded: {'Yes' if os.getenv('OPENAI_API_KEY') else 'NO - ERROR!'}")
    print(f"✅ OPENAI_MODEL: {os.getenv('OPENAI_MODEL', 'not set')}")
    print(f"✅ DATABASE_URL: {os.getenv('DATABASE_URL', 'not set')[:50]}...")
    print("=" * 80)
    create_db_and_tables()

@app.get("/")
def read_root():
    return {"message": "Todo App API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)