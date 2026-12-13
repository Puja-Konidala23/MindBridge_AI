import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app.intelligence import analyze_intelligently

samples = [
    "My scholarship has not been received",
    "I am receiving death threats",
    "I feel suicidal and need immediate help",
    "Hostel food quality is poor",
    "Seminar hall projector work avvatledu"
]

for text in samples:
    result = analyze_intelligently(text)
    print(
        text,
        result["category"],
        result["urgency"],
        result["aiEngine"],
        sep=" | "
    )

print("Verification completed")