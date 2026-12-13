import sys
import os
import psutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

process = psutil.Process(os.getpid())

def memory():
    return process.memory_info().rss / (1024 ** 2)

print(f"Initial RAM: {memory():.2f} MB")

from app.onnx_engine import model

print(f"ONNX loaded RAM: {memory():.2f} MB")

from app.numpy_classifier import classifier

print(f"Classifier loaded RAM: {memory():.2f} MB")

samples = [
    "My scholarship has not been received",
    "Students are facing harassment",
    "Hostel food quality is very poor",
    "I am experiencing severe anxiety",
    "Library computers are not working"
]

peak = memory()

for text in samples:
    vector = model.encode(
        [text],
        normalize_embeddings=True
    )

    prediction = classifier.predict(vector)[0]

    current = memory()
    peak = max(peak, current)

    print(f"{prediction} | RAM: {current:.2f} MB")

print("\n========== MEMORY RESULTS ==========")
print(f"Maximum sampled RAM: {peak:.2f} MB")
print(f"Render RAM limit: 512 MB")
print(f"Remaining RAM: {512 - peak:.2f} MB")

if peak < 350:
    print("PASS: Promising for deployment")
elif peak < 512:
    print("WARNING: Limited memory headroom")
else:
    print("FAIL: Further optimization required")