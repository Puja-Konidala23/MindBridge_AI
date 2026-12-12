from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer(
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
)

examples = {
    "Academic": [
        "Classes are frequently cancelled",
        "The syllabus is not completed",
        "Attendance was marked incorrectly",
        "Assignments are creating excessive workload",
        "We are not receiving proper study materials",
        "Classes sarigga cheppatledu",
        "पढ़ाई ठीक से नहीं हो रही है"
    ],

    "Financial": [
        "My scholarship amount has not been received",
        "College is charging unnecessary fees",
        "My payment refund is delayed",
        "I cannot afford the tuition fees",
        "Scholarship dabbu inka raledu",
        "मेरी छात्रवृत्ति नहीं आई है"
    ],

    "Mental wellbeing": [
        "I feel lonely and emotionally exhausted",
        "I cannot handle academic pressure",
        "I am experiencing severe anxiety",
        "I feel hopeless and need emotional support",
        "Naku chala stress ga undi",
        "मैं बहुत तनाव में हूं"
    ],

    "Harassment": [
        "Senior students are bullying me",
        "Someone is threatening and intimidating me",
        "I am being sexually harassed",
        "Students are discriminating against me",
        "Seniors nannu ragging chestunnaru",
        "मुझे परेशान किया जा रहा है"
    ],

    "Infrastructure": [
        "Classroom fans are not functioning",
        "There is no clean drinking water",
        "Laboratory computers are damaged",
        "Internet connection is unreliable",
        "College washrooms are unhygienic",
        "Class lo fans panicheyatledu",
        "कॉलेज में पीने का पानी नहीं है"
    ],

    "Hostel": [
        "The hostel food is making students sick",
        "My hostel room is unhygienic",
        "The hostel warden ignores complaints",
        "Accommodation facilities are inadequate",
        "Maa hostel lo food bagundatledu",
        "హాస్టల్ భోజనం బాగాలేదు",
        "छात्रावास का खाना खराब है"
    ],

    "Faculty-related": [
        "The professor behaves disrespectfully",
        "A teacher shows favoritism",
        "Faculty members are treating students unfairly",
        "The lecturer humiliates students",
        "Teacher partiality chupistunnaru",
        "शिक्षक छात्रों के साथ भेदभाव करते हैं"
    ],

    "Examination": [
        "My examination marks are incorrect",
        "I have not received my hall ticket",
        "My examination result is missing",
        "There is a mistake in the answer evaluation",
        "Exam marks tappuga vachayi",
        "मेरे परीक्षा के अंक गलत हैं"
    ],

    "Other": [
        "I need help obtaining a college certificate",
        "Administrative documentation is delayed",
        "I need assistance from student services"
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

texts = []
labels = []

for category, samples in examples.items():
    for sample in samples:
        texts.append(sample)
        labels.append(category)

embeddings = model.encode(
    texts,
    normalize_embeddings=True
)


def semantic_classify(text):

    vector = model.encode(
        text,
        normalize_embeddings=True
    )

    similarities = np.dot(embeddings, vector)

    category_scores = {}

    for index, category in enumerate(labels):
        score = float(similarities[index])

        category_scores[category] = max(
            category_scores.get(category, -1),
            score
        )

    ranked = sorted(
        category_scores.items(),
        key=lambda item: item[1],
        reverse=True
    )

    category, score = ranked[0]

    margin = score - ranked[1][1]

    return {
        "category": category,
        "department": routing[category],
        "semanticScore": round(score, 3),
        "margin": round(margin, 3),
        "uncertain": score < 0.35 or margin < 0.04,
        "alternatives": [
            {
                "category": name,
                "score": round(value, 3)
            }
            for name, value in ranked[:3]
        ]
    }


def semantic_similarity(first, second):

    vectors = model.encode(
        [first, second],
        normalize_embeddings=True
    )

    return float(np.dot(vectors[0], vectors[1]))