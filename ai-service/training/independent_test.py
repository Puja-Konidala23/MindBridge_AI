import sys
import csv
import joblib
import numpy as np

from pathlib import Path
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report
)

ROOT = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(ROOT))

from app.semantic_engine import model, semantic_classify

cases = {

    "Academic": [
        "Our weekly lectures are reduced without explanation",
        "The course instructor skipped three important units",
        "Two subjects have lectures at the same time",
        "The learning portal does not contain our course notes",
        "హాజరు పట్టికలో నా పేరు కనిపించడం లేదు",
        "మాకు పాఠ్యాంశాలను వివరించడం లేదు",
        "Class schedule daily change chestunnaru",
        "हमें नियमित प्रयोगात्मक कक्षाएं नहीं मिल रही हैं"
    ],

    "Examination": [
        "My internal assessment score was entered under another subject",
        "The university published an incomplete marksheet",
        "My application for scrutiny of answer scripts is pending",
        "The exam portal rejected my registration before the deadline",
        "నా జవాబు పత్రం సరిగా దిద్దలేదు",
        "పరీక్ష రాసినప్పటికీ మార్కులు నమోదు కాలేదు",
        "Semester result lo subject grade missing undi",
        "मेरी उत्तर पुस्तिका के अंक गलत जोड़े गए हैं"
    ],

    "Faculty-related": [
        "Our lecturer gives special privileges to selected students",
        "A professor dismisses every question I ask",
        "The instructor behaves rudely whenever students seek guidance",
        "Faculty members refuse to meet students during consultation hours",
        "అధ్యాపకులు కొంతమంది విద్యార్థులకే ప్రాధాన్యం ఇస్తున్నారు",
        "మా అధ్యాపకులు విద్యార్థుల అభిప్రాయాలను పట్టించుకోవడం లేదు",
        "Lecturer andarini equal ga treat cheyatledu",
        "प्रोफेसर कुछ छात्रों को अनुचित प्राथमिकता देते हैं"
    ],

    "Financial": [
        "An unexplained amount was added to my semester invoice",
        "My educational grant has not reached my bank account",
        "The accounts office refuses to correct a duplicate payment",
        "I need more time to pay my tuition installment",
        "నా ఖాతాలో ఉపకార వేతనం జమ కాలేదు",
        "చెల్లించాల్సిన రుసుము తప్పుగా చూపిస్తున్నారు",
        "Fees receipt generate avvaledu amount deduct ayyindi",
        "मेरे खाते में शिक्षा सहायता राशि जमा नहीं हुई"
    ],

    "Harassment": [
        "A group keeps mocking my appearance every day",
        "Someone follows me after classes despite my objections",
        "Students are circulating humiliating pictures of me",
        "A senior forces juniors to perform embarrassing tasks",
        "కొంతమంది నన్ను రోజూ భయపెడుతున్నారు",
        "నా అనుమతి లేకుండా వ్యక్తిగత చిత్రాలను పంపుతున్నారు",
        "Seniors force chesi embarrassing tasks cheyistunnaru",
        "कुछ छात्र लगातार मेरा मजाक उड़ाते हैं"
    ],

    "Hostel": [
        "Residents are receiving meals that smell rotten",
        "The dormitory has no functioning shower facilities",
        "My residential room has a broken window",
        "The accommodation supervisor ignores pest problems",
        "వసతి గృహంలో పడకలు సరిపోవడం లేదు",
        "హాస్టల్ భోజనంలో పురుగులు కనిపిస్తున్నాయి",
        "Mess lo rice sarigga cook cheyatledu",
        "छात्रावास के स्नानघर में पानी नहीं आता"
    ],

    "Infrastructure": [
        "The projector in our lecture hall displays nothing",
        "The campus water cooler has stopped functioning",
        "Several laboratory machines cannot be switched on",
        "The library lights flicker continuously",
        "కాలేజీ మెట్ల దగ్గర విద్యుత్ తీగలు బయటకు వచ్చాయి",
        "గ్రంథాలయంలో కూర్చోవడానికి కుర్చీలు సరిపోవడం లేదు",
        "Seminar hall projector work avvatledu",
        "कॉलेज की प्रयोगशाला में उपकरण खराब हैं"
    ],

    "Mental wellbeing": [
        "I feel overwhelmed and cannot manage my daily routine",
        "I have lost motivation and struggle to sleep",
        "I feel disconnected from everyone around me",
        "I need someone to discuss my emotional difficulties with",
        "నాకు రోజూ భయం మరియు ఆందోళన కలుగుతున్నాయి",
        "నా భావాలను ఎవరితో పంచుకోవాలో తెలియడం లేదు",
        "Daily tension valla sleep sarigga ravatledu",
        "मुझे अपनी भावनात्मक परेशानियों के लिए सहायता चाहिए"
    ],

    "Other": [
        "Where can I register for the campus photography society",
        "I misplaced my student access card near the auditorium",
        "The office has misspelled my surname in student records",
        "I need information about intercollege cultural competitions",
        "కాలేజీ క్రీడా సంఘంలో చేరడానికి వివరాలు కావాలి",
        "నా విద్యార్థి గుర్తింపు కార్డు కనిపించడం లేదు",
        "College fest registration details ekkada dorukutayi",
        "मुझे कॉलेज के सांस्कृतिक कार्यक्रमों की जानकारी चाहिए"
    ]
}

texts = []
actual = []

for category, complaints in cases.items():

    for complaint in complaints:

        texts.append(complaint)
        actual.append(category)

actual = np.array(actual)

print("\nGenerating test embeddings...")

X = model.encode(
    texts,
    normalize_embeddings=True,
    show_progress_bar=True
)

predictions = {}

predictions["Semantic Baseline"] = np.array([
    semantic_classify(text)["category"]
    for text in texts
])

paths = {
    "Model V1":
        ROOT / "models_v1" / "complaint_classifier.joblib",

    "Model V2":
        ROOT / "models_v2" / "complaint_classifier.joblib"
}

for name, path in paths.items():

    if not path.exists():
        raise FileNotFoundError(path)

    classifier = joblib.load(path)

    predictions[name] = classifier.predict(X)

results = []

for name, predicted in predictions.items():

    accuracy = accuracy_score(actual, predicted)

    f1 = f1_score(
        actual,
        predicted,
        average="macro",
        zero_division=0
    )

    print("\n" + "=" * 50)
    print(name)
    print("=" * 50)

    print(f"Accuracy: {accuracy * 100:.2f}%")
    print(f"Macro F1: {f1 * 100:.2f}%")

    print(
        classification_report(
            actual,
            predicted,
            zero_division=0
        )
    )

    results.append((name, accuracy, f1))

print("\nFINAL COMPARISON")

for name, accuracy, f1 in sorted(
    results,
    key=lambda item: item[2],
    reverse=True
):

    print(
        f"{name}: "
        f"Accuracy={accuracy * 100:.2f}% "
        f"F1={f1 * 100:.2f}%"
    )

output = ROOT / "dataset" / "independent_test_results.csv"

with open(
    output,
    "w",
    newline="",
    encoding="utf-8-sig"
) as file:

    writer = csv.writer(file)

    writer.writerow([
        "complaint",
        "actual_category",
        *predictions.keys()
    ])

    for index, text in enumerate(texts):

        writer.writerow([
            text,
            actual[index],
            *[
                values[index]
                for values in predictions.values()
            ]
        ])

print("\nResults saved to:", output)