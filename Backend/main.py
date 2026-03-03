from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from rag_engine import RAGEngine
import pandas as pd
from datetime import datetime, timedelta
import uvicorn
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(title="AlfredCorp RAG API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, we can refine this later with the actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

rag = RAGEngine()

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

class SensorData(BaseModel):
    sensor_id: str
    value: float
    unit: str
    timestamp: datetime

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        response = rag.query(request.message)
        return ChatResponse(response=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/reports/work-time")
async def get_work_time_report():
    # Mock data for reports
    data = {
        "Machine": ["CAT-320", "CAT-950", "Komatsu-D155"],
        "Working Hours": [8.5, 7.2, 9.0],
        "Breaks (min)": [30, 45, 20],
        "Fuel Level (%)": [75, 50, 85]
    }
    df = pd.DataFrame(data)
    return df.to_dict(orient="records")

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    # Get port from environment variable for Render/Cloud deployment
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
