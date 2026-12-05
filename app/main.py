from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router as api_router

app = FastAPI(
    title="SIKAP-Beasiswa API",
    description="Backend Machine Learning Single-Layer Perceptron From Scratch untuk SIstem Klasifikasi kelAyakan Penerima-Beasiswa (UNM 2026)",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

@app.get("/")
@app.get("/api")
@app.get("/api/health")
def root():
    return {
        "status": "ok",
        "message": "SIKAP-Beasiswa API is running",
        "documentation": "/docs",
        "version": "1.0.0"
    }
