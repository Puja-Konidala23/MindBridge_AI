import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

categories = {
    "Academic": [
        "class", "classes", "attendance", "syllabus",
        "assignment", "lecture", "timetable", "subject",
        "curriculum", "teaching", "academic", "course",
        "lecture cancelled", "class cancelled", "study",
        "project", "semester schedule", "notes"
    ],

    "Financial": [
        "fee", "fees", "scholarship", "payment",
        "refund", "money", "tuition", "financial",
        "fine", "charges", "receipt", "stipend",
        "fee reimbursement", "bank", "transaction",
        "extra fee", "overcharged"
    ],

    "Mental wellbeing": [
        "stress", "anxiety", "depression", "depressed",
        "mental health", "lonely", "loneliness",
        "panic", "counselling", "emotional",
        "overwhelmed", "suicide", "self harm",
        "kill myself", "want to die", "hopeless",
        "mental pressure", "burnout"
    ],

    "Harassment": [
        "harassment", "harassed", "harassing",
        "bullying", "bullied", "bully", "ragging",
        "abuse", "abused", "abusive", "assault",
        "threat", "threatened", "threatening",
        "stalking", "blackmail", "discrimination",
        "sexual harassment", "molestation",
        "intimidation", "violence"
    ],

    "Infrastructure": [
        "wifi", "wi fi", "internet", "network",
        "electricity", "power", "fan", "fans",
        "light", "lights", "bench", "benches",
        "chair", "chairs", "classroom", "laboratory",
        "lab", "computer", "computers", "projector",
        "equipment", "water", "washroom", "toilet",
        "library", "building", "broken", "leakage",
        "drinking water", "air conditioning",
        "bus", "transport", "parking", "canteen"
    ],

    "Hostel": [
        "hostel", "mess", "roommate", "warden",
        "accommodation", "dormitory", "hostel room",
        "mess food", "food quality", "unhygienic food",
        "hostel bathroom", "bed", "mattress",
        "hostel maintenance", "dinner", "breakfast",
        "lunch", "food poisoning"
    ],

    "Faculty-related": [
        "teacher", "teachers", "faculty", "professor",
        "lecturer", "staff", "faculty behaviour",
        "teacher behaviour", "partiality",
        "favoritism", "favouritism", "unfair treatment",
        "rude teacher", "teaching staff",
        "faculty misconduct"
    ],

    "Examination": [
        "exam", "exams", "examination", "marks",
        "result", "results", "grading", "grade",
        "hall ticket", "revaluation", "evaluation",
        "backlog", "supplementary", "question paper",
        "answer sheet", "internal marks", "external marks",
        "exam schedule", "exam fee", "exam registration",
        "invigilator", "malpractice"
    ],

    "Other": [
        "general administration", "certificate",
        "documentation", "administrative office",
        "student services", "general enquiry"
    ]
}

routing = {
    "Academic": "Academic Affairs",
    "Financial": "Finance",
    "Mental wellbeing": "Student Counselling",
    "Harassment": "Student Safety",
    "Infrastructure": "Infrastructure",
    "Hostel": "Hostel Administration",
    "Faculty-related": "Academic Affairs",
    "Examination": "Examination Cell",
    "Other": "Student Affairs"
}

examples = {
    "Academic": "Classes are cancelled and syllabus is incomplete. Attendance and assignments are incorrect.",
    "Financial": "Scholarship not received. College fees are excessive and refund is delayed.",
    "Mental wellbeing": "I feel anxious depressed lonely stressed and overwhelmed.",
    "Harassment": "Senior students are bullying threatening harassing and ragging me.",
    "Infrastructure": "Classroom fans computers laboratory equipment and drinking water are not working.",
    "Hostel": "Hostel mess food is unhealthy and hostel rooms are dirty.",
    "Faculty-related": "Professor is rude and teacher shows partiality towards students.",
    "Examination": "Exam results marks hall ticket and revaluation are incorrect.",
    "Other": "General administration and certificate documentation services."
}

labels = list(categories.keys())

documents = [
    " ".join(categories[label]) + " " + examples[label]
    for label in labels
]

vectorizer = TfidfVectorizer(
    ngram_range=(1, 2),
    sublinear_tf=True,
    stop_words="english"
)

vectors = vectorizer.fit_transform(documents)

sentiment_engine = SentimentIntensityAnalyzer()


def normalize(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def contains(text, phrase):
    return bool(re.search(
        r"\b" + re.escape(phrase) + r"\b",
        text
    ))


def classify(text):
    clean = normalize(text)

    vector = vectorizer.transform([clean])

    similarities = cosine_similarity(
        vector, vectors
    )[0]

    scores = {}

    for index, category in enumerate(labels):
        keyword_score = 0

        for keyword in categories[category]:
            if contains(clean, keyword):
                keyword_score += 4 if " " in keyword else 2

        scores[category] = (
            keyword_score + float(similarities[index]) * 8
        )

    abuse = any(
        contains(clean, word)
        for word in categories["Harassment"]
    )

    mental_crisis = any(
        contains(clean, word)
        for word in [
            "suicide", "kill myself",
            "want to die", "self harm"
        ]
    )

    critical = mental_crisis or any(
        contains(clean, word)
        for word in [
            "death threat", "sexual assault",
            "immediate danger", "physical attack"
        ]
    )

    if mental_crisis:
        category = "Mental wellbeing"

    elif abuse:
        category = "Harassment"

    elif any(
        contains(clean, word)
        for word in [
            "hostel", "mess", "warden", "roommate"
        ]
    ):
        category = "Hostel"

    else:
        category = max(scores, key=scores.get)

        if scores[category] == 0:
            category = "Other"

    total = sum(scores.values())

    confidence = (
        scores[category] / total
        if total > 0 else 0.0
    )

    sentiment_score = sentiment_engine.polarity_scores(
        text
    )["compound"]

    if sentiment_score <= -0.05:
        sentiment = "negative"
    elif sentiment_score >= 0.05:
        sentiment = "positive"
    else:
        sentiment = "neutral"

    if critical:
        urgency = "critical"
        priority = 100

    elif category in ["Harassment", "Mental wellbeing"]:
        urgency = "high"
        priority = 85

    elif any(
        contains(clean, word)
        for word in [
            "urgent", "emergency",
            "immediately", "dangerous"
        ]
    ):
        urgency = "high"
        priority = 80

    elif sentiment == "negative":
        urgency = "medium"
        priority = 55

    else:
        urgency = "low"
        priority = 25

    possible_pii = bool(re.search(
        r"\b[\w.+-]+@[\w.-]+\.\w+\b|"
        r"\b\d{10,12}\b|"
        r"\bmy name is\b|"
        r"\broll number\b|"
        r"\bstudent id\b",
        text.lower()
    ))

    actions = {
        "Academic": "Review academic scheduling and teaching concerns.",
        "Financial": "Verify financial records and resolve payment issues.",
        "Mental wellbeing": "Arrange confidential wellbeing support.",
        "Harassment": "Conduct confidential human assessment of reported abuse.",
        "Infrastructure": "Inspect facilities and arrange maintenance.",
        "Hostel": "Inspect hostel facilities and resolve accommodation concerns.",
        "Faculty-related": "Review faculty-related concerns confidentially.",
        "Examination": "Verify examination records and resolve discrepancies.",
        "Other": "Student Affairs should review and redirect if necessary."
    }

    return {
        "category": category,
        "confidence": round(confidence, 3),
        "sentiment": sentiment,
        "urgency": urgency,
        "priorityScore": priority,
        "department": routing[category],
        "abuseDetected": abuse,
        "possiblePII": possible_pii,
        "moderationRequired": possible_pii,
        "recommendedAction": (
            "Immediate confidential human assessment required."
            if critical else actions[category]
        )
    }