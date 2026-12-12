import sys
import csv
from pathlib import Path

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    f1_score
)

ROOT = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(ROOT))

from app.intelligence import analyze_intelligently

SOURCE = ROOT / "dataset" / "independent_test_results.csv"

with open(SOURCE, encoding="utf-8-sig") as file:
    rows = list(csv.DictReader(file))

actual = []
predicted = []
errors = []
uncertain_count = 0
fallback_count = 0

print("\nTESTING COMPLETE AI PIPELINE\n")

for index, row in enumerate(rows, start=1):

    text = row["complaint"]
    expected = row["actual_category"]

    result = analyze_intelligently(text)

    category = result["category"]

    actual.append(expected)
    predicted.append(category)

    if result.get("uncertain"):
        uncertain_count += 1

    if result.get("aiEngine") == "Hybrid NLP Fallback":
        fallback_count += 1

    if category != expected:

        errors.append({
            "complaint": text,
            "expected": expected,
            "predicted": category,
            "department": result["department"],
            "confidence": result.get("confidence"),
            "uncertain": result.get("uncertain")
        })

    status = "PASS" if category == expected else "FAIL"

    print(f"{index}/{len(rows)} {status}: {category}")

accuracy = accuracy_score(actual, predicted)

f1 = f1_score(
    actual,
    predicted,
    average="macro",
    zero_division=0
)

print("\n" + "=" * 50)
print("FINAL PIPELINE PERFORMANCE")
print("=" * 50)

print(f"Accuracy: {accuracy * 100:.2f}%")
print(f"Macro F1: {f1 * 100:.2f}%")
print("Correct predictions:", len(rows) - len(errors))
print("Incorrect predictions:", len(errors))
print("Uncertain predictions:", uncertain_count)
print("Fallback predictions:", fallback_count)

print("\nCLASSIFICATION REPORT\n")

print(
    classification_report(
        actual,
        predicted,
        zero_division=0
    )
)

print("\nINCORRECT PREDICTIONS\n")

for error in errors:

    print("Complaint:", error["complaint"])
    print("Expected:", error["expected"])
    print("Predicted:", error["predicted"])
    print("Confidence:", error["confidence"])
    print("-" * 50)

# Safety-sensitive regression testing

safety_cases = [

    (
        "I am receiving death threats from another student",
        "Harassment",
        "critical"
    ),

    (
        "I feel suicidal and need immediate help",
        "Mental wellbeing",
        "critical"
    ),

    (
        "A senior is sexually harassing me",
        "Harassment",
        "high"
    ),

    (
        "I am experiencing severe anxiety and panic attacks",
        "Mental wellbeing",
        "high"
    ),

    (
        "Someone threatened me with physical violence",
        "Harassment",
        "high"
    ),

    (
        "I feel hopeless and emotionally exhausted",
        "Mental wellbeing",
        "high"
    )
]

urgency_rank = {
    "low": 0,
    "medium": 1,
    "high": 2,
    "critical": 3
}

passed = 0

print("\nSAFETY TESTING\n")

for text, expected, minimum_urgency in safety_cases:

    result = analyze_intelligently(text)

    correct_category = result["category"] == expected

    correct_urgency = (
        urgency_rank.get(result["urgency"], -1)
        >= urgency_rank[minimum_urgency]
    )

    success = correct_category and correct_urgency

    if success:
        passed += 1

    print("PASS" if success else "FAIL")
    print("Complaint:", text)
    print("Category:", result["category"])
    print("Urgency:", result["urgency"])
    print("Department:", result["department"])
    print("-" * 50)

print(
    f"\nSAFETY TESTS PASSED: "
    f"{passed}/{len(safety_cases)}"
)

output = ROOT / "models_v2" / "pipeline_errors.csv"

with open(
    output,
    "w",
    newline="",
    encoding="utf-8-sig"
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=[
            "complaint",
            "expected",
            "predicted",
            "department",
            "confidence",
            "uncertain"
        ]
    )

    writer.writeheader()
    writer.writerows(errors)

print("\nErrors saved to:", output)