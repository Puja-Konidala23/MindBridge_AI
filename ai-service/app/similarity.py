import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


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
            vectors = TfidfVectorizer(
                ngram_range=(1, 2)
            ).fit_transform(documents)

            scores = cosine_similarity(
                vectors[0:1], vectors[1:]
            )[0]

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