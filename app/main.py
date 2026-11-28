from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router

app = FastAPI(
    title="Academic Perceptron API",
    description="Backend Machine Learning Single-Layer Perceptron From Scratch untuk Klasifikasi Beasiswa (UNM 2026)",
    version="1.0.0"
)

# Enable CORS for Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

@app.get("/")
def root():
    return {
        "message": "Academic Perceptron API is running",
        "documentation": "/docs",
        "version": "1.0.0"
    }
