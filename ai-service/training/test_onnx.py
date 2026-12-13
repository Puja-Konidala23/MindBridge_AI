import sys
import csv
import joblib
import numpy as np
from pathlib import Path
from sklearn.metrics import accuracy_score, f1_score

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.onnx_engine import model

classifier = joblib.load(
    ROOT / "models_v2" / "complaint_classifier.joblib"
)

with open(
    ROOT / "dataset" / "independent_test_results.csv",
    encoding="utf-8-sig"
) as file:
    rows = list(csv.DictReader(file))

texts = [row["complaint"] for row in rows]
actual = [row["actual_category"] for row in rows]
original = [row["Model V2"] for row in rows]

print("Testing quantized model...")

vectors = model.encode(
    texts,
    normalize_embeddings=True,
    batch_size=4
)

predicted = classifier.predict(vectors)

accuracy = accuracy_score(actual, predicted)
f1 = f1_score(actual, predicted, average="macro")
agreement = accuracy_score(original, predicted)

print("\n========== ONNX RESULTS ==========")
print(f"Total samples: {len(texts)}")
print(f"Original accuracy: {accuracy_score(actual, original)*100:.2f}%")
print(f"ONNX accuracy: {accuracy*100:.2f}%")
print(f"Macro F1: {f1*100:.2f}%")
print(f"Original model agreement: {agreement*100:.2f}%")

print("\nMisclassified complaints:")

for text, expected, prediction in zip(
    texts, actual, predicted
):
    if expected != prediction:
        print(f"\nComplaint: {text}")
        print(f"Expected: {expected}")
        print(f"Predicted: {prediction}")

print("\n========== TEST COMPLETED ==========")