import joblib
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

classifier = joblib.load(
    ROOT / "models_v2" / "complaint_classifier.joblib"
)

output = ROOT / "models_onnx" / "classifier.npz"

np.savez_compressed(
    output,
    weights=classifier.coef_,
    bias=classifier.intercept_,
    classes=np.asarray(classifier.classes_, dtype=str)
)

print("Classifier exported successfully!")
print("Size:", round(output.stat().st_size / 1024, 2), "KB")