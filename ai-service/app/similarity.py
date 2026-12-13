import numpy as np
from app.classifier import LightweightTFIDF



def compare_complaints(text, candidates):

    if not candidates:
        return []

    documents = [text] + [
        candidate["text"] for candidate in candidates
    ]

    try:
        from app.semantic_engine import model

        vectors = model.encode(
            documents,
            normalize_embeddings=True
        )

        scores = np.dot(vectors[1:], vectors[0])

        engine = "Multilingual Semantic AI"

    except Exception:

        try:
            vectors = LightweightTFIDF().fit_transform(documents)

            scores = (vectors[0:1] @ vectors[1:].T)[0]

        except ValueError:
            scores = np.zeros(len(candidates))

        engine = "TF-IDF Fallback"

    matches = []

    for index, candidate in enumerate(candidates):

        matches.append({
            "id": candidate["id"],
            "score": round(float(scores[index]), 4),
            "engine": engine
        })

    return sorted(
        matches,
        key=lambda item: item["score"],
        reverse=True
    )