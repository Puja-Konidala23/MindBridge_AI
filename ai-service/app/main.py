from fastapi import FastAPI
from pydantic import BaseModel, Field
from app.classifier import classify
from app.similarity import compare_complaints
from app.intelligence import analyze_intelligently
from app.similarity import compare_complaints

app = FastAPI(title="MindBridge AI Engine")


class ComplaintInput(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str = Field(min_length=1, max_length=5000)


@app.get("/")
def home():
    return {
        "service": "MindBridge AI Engine",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/analyze")
def analyze(data: ComplaintInput):
    text = f"{data.title} {data.description}"
    return analyze_intelligently(text)
class Candidate(BaseModel):
    id: str
    text: str


class SimilarityInput(BaseModel):
    text: str
    candidates: list[Candidate] = Field(max_length=100)


@app.post("/similarity")
def similarity(data: SimilarityInput):

    candidates = [
        {
            "id": candidate.id,
            "text": candidate.text
        }
        for candidate in data.candidates
    ]

    return {
        "matches": compare_complaints(
            data.text,
            candidates
        )
    }   