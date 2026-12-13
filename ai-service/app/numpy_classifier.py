from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]

with np.load(
    ROOT / "models_onnx" / "classifier.npz",
    allow_pickle=False
) as data:
    weights = data["weights"]
    bias = data["bias"]
    classes = data["classes"]


class LightweightClassifier:

    def predict_proba(self, vectors):
        scores = vectors @ weights.T + bias
        scores -= np.max(scores, axis=1, keepdims=True)

        probabilities = np.exp(scores)

        return probabilities / probabilities.sum(
            axis=1, keepdims=True
        )

    def predict(self, vectors):
        probabilities = self.predict_proba(vectors)
        return classes[np.argmax(probabilities, axis=1)]

    @property
    def classes_(self):
        return classes


classifier = LightweightClassifier()