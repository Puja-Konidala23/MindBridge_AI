import joblib
import numpy as np

from pathlib import Path
from app.semantic_engine import model, routing

ROOT = Path(__file__).resolve().parents[1]

MODEL_PATH = (
    ROOT / "models_v2" / "complaint_classifier.joblib"
)

classifier = joblib.load(MODEL_PATH)


def predict_complaint(text):

    vector = model.encode(
        [text],
        normalize_embeddings=True
    )

    probabilities = classifier.predict_proba(vector)[0]

    ranked = np.argsort(probabilities)[::-1]

    best = ranked[0]
    second = ranked[1]

    category = str(classifier.classes_[best])

    score = float(probabilities[best])

    margin = float(
        probabilities[best] - probabilities[second]
    )

    return {
        "category": category,
        "department": routing[category],
        "confidence": round(score, 4),
        "margin": round(margin, 4),
        "uncertain": score < 0.60 or margin < 0.15,

        "alternatives": [
            {
                "category": str(classifier.classes_[i]),
                "score": round(float(probabilities[i]), 4)
            }
            for i in ranked[:3]
        ]
    }