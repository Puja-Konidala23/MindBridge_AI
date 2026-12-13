import os
import hmac
from threading import Lock
from fastapi import FastAPI, Header, HTTPException, Depends
from pydantic import BaseModel, Field
from app.intelligence import analyze_intelligently
from app.similarity import compare_complaints

app = FastAPI(title="MindBridge AI Engine")

inference_lock = Lock()


def verify_api_key(x_ai_key: str = Header(default="")):
    expected = os.getenv("AI_API_KEY", "")

    if not expected:
        raise HTTPException(
            status_code=503,
            detail="AI service configuration unavailable"
        )

    if not hmac.compare_digest(
        x_ai_key.encode("utf-8"),
        expected.encode("utf-8")
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized"
        )


class ComplaintInput(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str = Field(min_length=1, max_length=5000)


class Candidate(BaseModel):
    id: str = Field(max_length=100)
    text: str = Field(max_length=5151)


class SimilarityInput(BaseModel):
    text: str = Field(min_length=1, max_length=5151)
    candidates: list[Candidate] = Field(max_length=100)


@app.get("/")
def home():
    return {
        "service": "MindBridge AI Engine",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/analyze", dependencies=[Depends(verify_api_key)])
def analyze(data: ComplaintInput):
    text = f"{data.title} {data.description}"

    with inference_lock:
        return analyze_intelligently(text)


@app.post("/similarity", dependencies=[Depends(verify_api_key)])
def similarity(data: SimilarityInput):

    candidates = [
        {
            "id": candidate.id,
            "text": candidate.text
        }
        for candidate in data.candidates
    ]

    with inference_lock:
        matches = compare_complaints(
            data.text,
            candidates
        )

    return {"matches": matches}