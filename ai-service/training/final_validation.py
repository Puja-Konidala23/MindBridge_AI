import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.intelligence import analyze_intelligently
from sklearn.metrics import accuracy_score, f1_score

cases = {
    "Academic": [
        "Our elective lectures are frequently cancelled without replacement.",
        "మాకు పాఠ్యాంశాలు పూర్తిగా బోధించడం లేదు",
        "Lab sessions ki proper schedule ledu",
        "पाठ्यक्रम समय पर पूरा नहीं हो रहा"
    ],
    "Financial": [
        "The accounts office has not returned my excess tuition payment.",
        "ఫీజు రాయితీ ఇంకా అందలేదు",
        "Fee reimbursement amount inka raledu",
        "छात्रवृत्ति की राशि अभी तक नहीं मिली"
    ],
    "Mental wellbeing": [
        "I feel emotionally drained and unable to cope with daily life.",
        "నాకు ఒంటరితనంగా అనిపిస్తోంది",
        "Naku anxiety ekkuva avutundi",
        "मुझे लगातार मानसिक तनाव महसूस हो रहा है"
    ],
    "Harassment": [
        "A group of seniors keeps intimidating me outside classrooms.",
        "కొంతమంది విద్యార్థులు నన్ను బెదిరిస్తున్నారు",
        "Seniors nannu ragging chestunnaru",
        "कुछ छात्र मुझे बार बार धमका रहे हैं"
    ],
    "Infrastructure": [
        "The drinking water dispenser in the academic block is leaking.",
        "తరగతి గదిలో విద్యుత్ సౌకర్యం సరిగా లేదు",
        "Computer lab systems start avvatledu",
        "पुस्तकालय में बैठने की पर्याप्त जगह नहीं है"
    ],
    "Hostel": [
        "The residential mess serves undercooked meals every evening.",
        "హాస్టల్ గదుల్లో దోమలు ఎక్కువగా ఉన్నాయి",
        "Hostel bathroom cleaning cheyatledu",
        "छात्रावास में पानी की समस्या है"
    ],
    "Faculty-related": [
        "A lecturer consistently gives preferential treatment to selected students.",
        "అధ్యాపకులు మా సందేహాలను పట్టించుకోవడం లేదు",
        "Faculty students madhya partiality chupistunnaru",
        "शिक्षक हमारे सवालों का जवाब नहीं देते"
    ],
    "Examination": [
        "My supplementary examination application was not processed.",
        "నా పరీక్ష ఫలితాల్లో తప్పులు ఉన్నాయి",
        "Exam hall ticket download avvatledu",
        "परीक्षा परिणाम में मेरे अंक गलत हैं"
    ],
    "Other": [
        "The administration has not issued my migration certificate.",
        "నా గుర్తింపు కార్డు పోయింది",
        "Bonafide certificate inka ivvaledu",
        "मुझे कॉलेज छोड़ने का प्रमाणपत्र चाहिए"
    ]
}

actual = []
predicted = []
errors = []
uncertain = 0

for category, complaints in cases.items():
    for complaint in complaints:

        result = analyze_intelligently(complaint)

        prediction = result["category"]

        actual.append(category)
        predicted.append(prediction)

        if result.get("uncertain"):
            uncertain += 1

        passed = category == prediction

        print(
            f"{len(actual)}/36",
            "PASS" if passed else "FAIL",
            prediction
        )

        if not passed:
            errors.append({
                "complaint": complaint,
                "expected": category,
                "predicted": prediction
            })

print("\n" + "=" * 50)
print("FINAL MULTILINGUAL VALIDATION")
print("=" * 50)

print("Total samples:", len(actual))

print(
    "Accuracy:",
    f"{accuracy_score(actual, predicted)*100:.2f}%"
)

print(
    "Macro F1:",
    f"{f1_score(actual, predicted, average='macro')*100:.2f}%"
)

print("Correct predictions:", len(actual) - len(errors))
print("Incorrect predictions:", len(errors))
print("Uncertain predictions:", uncertain)

print("\nINCORRECT PREDICTIONS")

for error in errors:
    for key, value in error.items():
        print(f"{key}: {value}")

    print("-" * 50)