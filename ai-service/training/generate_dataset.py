import csv
import random
from pathlib import Path

random.seed(42)

ROOT = Path(__file__).resolve().parents[1]

DATASET = ROOT / "dataset"
DATASET.mkdir(exist_ok=True)

categories = {

    "Academic": {
        "English": [
            "Classes are frequently cancelled",
            "The syllabus is incomplete",
            "Attendance is recorded incorrectly",
            "Study materials are unavailable",
            "Assignment deadlines are unreasonable",
            "Practical sessions are not conducted",
            "The timetable is inconsistent",
            "We need additional programming classes"
        ],
        "Telugu": [
            "పాఠాలు సరిగ్గా చెప్పడం లేదు",
            "హాజరు తప్పుగా నమోదు చేశారు",
            "సిలబస్ ఇంకా పూర్తి కాలేదు",
            "ప్రాక్టికల్ క్లాసులు నిర్వహించడం లేదు"
        ],
        "Mixed": [
            "Classes sarigga cheppatledu",
            "Attendance tappuga vesaru",
            "Syllabus inka complete avvaledu",
            "Lab classes conduct cheyatledu"
        ],
        "Hindi": [
            "कक्षाएं नियमित रूप से नहीं हो रही हैं",
            "पाठ्यक्रम पूरा नहीं हुआ है",
            "उपस्थिति गलत दर्ज की गई है",
            "अध्ययन सामग्री उपलब्ध नहीं है"
        ]
    },

    "Financial": {
        "English": [
            "My scholarship payment is delayed",
            "The college charged excessive fees",
            "My tuition refund is pending",
            "I cannot afford the semester fees",
            "My education loan documents are delayed",
            "The payment receipt is incorrect",
            "I was charged twice for tuition",
            "My fee concession was rejected"
        ],
        "Telugu": [
            "నా స్కాలర్‌షిప్ డబ్బులు ఇంకా రాలేదు",
            "కాలేజీ ఫీజులు చాలా ఎక్కువగా ఉన్నాయి",
            "చెల్లించిన డబ్బులు తిరిగి ఇవ్వలేదు",
            "ఫీజు రాయితీ ఇవ్వడం లేదు"
        ],
        "Mixed": [
            "Scholarship dabbu inka raledu",
            "College fees chala ekkuva unnayi",
            "Fee refund inka ivvaledu",
            "Payment rendu sarlu cut ayyindi"
        ],
        "Hindi": [
            "मेरी छात्रवृत्ति अभी तक नहीं आई है",
            "कॉलेज की फीस बहुत ज्यादा है",
            "मेरी फीस वापस नहीं मिली",
            "भुगतान की रसीद गलत है"
        ]
    },

    "Mental wellbeing": {
        "English": [
            "I feel emotionally exhausted",
            "I am struggling with anxiety",
            "I feel isolated from everyone",
            "Academic pressure is overwhelming me",
            "I need psychological support",
            "I cannot concentrate because of stress",
            "I feel hopeless about my future",
            "I am experiencing frequent panic attacks"
        ],
        "Telugu": [
            "నాకు చాలా ఒత్తిడిగా ఉంది",
            "నేను చాలా ఒంటరిగా అనిపిస్తున్నాను",
            "నాకు మానసిక సహాయం కావాలి",
            "నాకు చాలా ఆందోళనగా ఉంది"
        ],
        "Mixed": [
            "Naku chala stress ga undi",
            "Nenu chala lonely ga feel avuthunna",
            "Naku counselling kavali",
            "Anxiety valla concentrate cheyalekapothunna"
        ],
        "Hindi": [
            "मैं बहुत तनाव में हूं",
            "मुझे बहुत अकेलापन महसूस होता है",
            "मुझे मानसिक सहायता चाहिए",
            "मुझे लगातार घबराहट होती है"
        ]
    },

    "Harassment": {
        "English": [
            "Senior students are bullying me",
            "Someone is threatening me repeatedly",
            "I am experiencing sexual harassment",
            "Students are discriminating against me",
            "A group of seniors is ragging juniors",
            "Someone keeps sending unwanted messages",
            "I am being intimidated on campus",
            "Students are spreading humiliating rumors about me"
        ],
        "Telugu": [
            "సీనియర్లు నన్ను వేధిస్తున్నారు",
            "నన్ను బెదిరిస్తున్నారు",
            "కాలేజీలో ర్యాగింగ్ జరుగుతోంది",
            "నాపై వివక్ష చూపిస్తున్నారు"
        ],
        "Mixed": [
            "Seniors nannu ragging chestunnaru",
            "Nannu students threaten chestunnaru",
            "Repeated ga unwanted messages vasthunnayi",
            "Nannu discriminate chestunnaru"
        ],
        "Hindi": [
            "सीनियर छात्र मुझे परेशान कर रहे हैं",
            "मुझे धमकियां मिल रही हैं",
            "कॉलेज में रैगिंग हो रही है",
            "मेरे साथ भेदभाव किया जा रहा है"
        ]
    },

    "Infrastructure": {
        "English": [
            "Classroom fans are not working",
            "There is no clean drinking water",
            "Laboratory computers are damaged",
            "The campus internet is unreliable",
            "College washrooms are unhygienic",
            "Classroom electrical wiring is damaged",
            "Library seating is insufficient",
            "The classroom roof is leaking"
        ],
        "Telugu": [
            "తరగతి గదిలో ఫ్యాన్లు పనిచేయడం లేదు",
            "తాగునీరు అందుబాటులో లేదు",
            "ల్యాబ్ కంప్యూటర్లు పనిచేయడం లేదు",
            "కాలేజీ మరుగుదొడ్లు శుభ్రంగా లేవు"
        ],
        "Mixed": [
            "Class lo fans panicheyatledu",
            "College lo drinking water ledu",
            "Lab computers work avvatledu",
            "College washrooms clean ga levu"
        ],
        "Hindi": [
            "कक्षा के पंखे काम नहीं कर रहे हैं",
            "पीने का साफ पानी उपलब्ध नहीं है",
            "प्रयोगशाला के कंप्यूटर खराब हैं",
            "कॉलेज के शौचालय गंदे हैं"
        ]
    },

    "Hostel": {
        "English": [
            "Hostel food quality is poor",
            "The hostel rooms are overcrowded",
            "The hostel warden ignores maintenance requests",
            "There is no water in hostel bathrooms",
            "Hostel rooms have mosquito infestations",
            "The hostel mess serves spoiled food",
            "Hostel electricity is frequently unavailable",
            "My hostel accommodation is inadequate"
        ],
        "Telugu": [
            "హాస్టల్ భోజనం బాగాలేదు",
            "హాస్టల్ గదులు శుభ్రంగా లేవు",
            "హాస్టల్ బాత్రూమ్‌లో నీరు లేదు",
            "హాస్టల్‌లో దోమలు చాలా ఎక్కువగా ఉన్నాయి"
        ],
        "Mixed": [
            "Maa hostel lo food bagundatledu",
            "Hostel rooms clean ga levu",
            "Hostel lo water ravatledu",
            "Mess food valla students sick avuthunnaru"
        ],
        "Hindi": [
            "छात्रावास का खाना खराब है",
            "छात्रावास के कमरे गंदे हैं",
            "छात्रावास में पानी नहीं है",
            "छात्रावास में बिजली नहीं रहती है"
        ]
    },

    "Faculty-related": {
        "English": [
            "The lecturer humiliates students",
            "A professor shows favoritism",
            "Faculty members treat students unfairly",
            "The teacher refuses to clarify doubts",
            "A lecturer behaves disrespectfully",
            "The professor gives preferential treatment",
            "A teacher repeatedly insults students",
            "Faculty members ignore student concerns"
        ],
        "Telugu": [
            "అధ్యాపకులు విద్యార్థులను అవమానిస్తున్నారు",
            "టీచర్ పక్షపాతం చూపిస్తున్నారు",
            "అధ్యాపకులు సందేహాలను నివృత్తి చేయడం లేదు",
            "టీచర్ అన్యాయంగా ప్రవర్తిస్తున్నారు"
        ],
        "Mixed": [
            "Teacher partiality chupistunnaru",
            "Lecturer students ni insult chestunnaru",
            "Faculty doubts clarify cheyatledu",
            "Professor unfair ga behave chestunnaru"
        ],
        "Hindi": [
            "शिक्षक छात्रों का अपमान करते हैं",
            "प्रोफेसर पक्षपात करते हैं",
            "शिक्षक सवालों का जवाब नहीं देते",
            "शिक्षक अनुचित व्यवहार करते हैं"
        ]
    },

    "Examination": {
        "English": [
            "My examination marks are incorrect",
            "I have not received my hall ticket",
            "My examination result is missing",
            "There is an error in answer evaluation",
            "My revaluation result is delayed",
            "The examination schedule is incorrect",
            "My supplementary exam registration failed",
            "My grade sheet contains incorrect marks"
        ],
        "Telugu": [
            "నా పరీక్ష మార్కులు తప్పుగా వచ్చాయి",
            "నా హాల్ టికెట్ ఇంకా రాలేదు",
            "పరీక్ష ఫలితాలు కనిపించడం లేదు",
            "పునర్మూల్యాంకన ఫలితాలు ఇంకా రాలేదు"
        ],
        "Mixed": [
            "Exam marks tappuga vachayi",
            "Hall ticket inka raledu",
            "Exam results display avvatledu",
            "Revaluation result pending lo undi"
        ],
        "Hindi": [
            "मेरे परीक्षा के अंक गलत हैं",
            "मेरा प्रवेश पत्र नहीं मिला है",
            "मेरा परीक्षा परिणाम नहीं आया है",
            "पुनर्मूल्यांकन का परिणाम लंबित है"
        ]
    },

    "Other": {
        "English": [
            "My bonafide certificate is delayed",
            "I need a duplicate college identity card",
            "My transfer certificate is unavailable",
            "The administrative office is not responding",
            "My personal records require correction",
            "I need information about student clubs",
            "My college documentation is incomplete",
            "I need assistance with campus lost property"
        ],
        "Telugu": [
            "నా బోనఫైడ్ సర్టిఫికెట్ ఇంకా రాలేదు",
            "నాకు కొత్త కాలేజీ గుర్తింపు కార్డు కావాలి",
            "నా ట్రాన్స్‌ఫర్ సర్టిఫికెట్ ఇవ్వలేదు",
            "ఆఫీస్ నుండి స్పందన రావడం లేదు"
        ],
        "Mixed": [
            "Bonafide certificate inka raledu",
            "College ID card pogottukunnanu",
            "Transfer certificate ivvaledu",
            "Office nundi response ravatledu"
        ],
        "Hindi": [
            "मेरा प्रमाणपत्र अभी तक नहीं मिला है",
            "मुझे नया कॉलेज पहचान पत्र चाहिए",
            "मेरा स्थानांतरण प्रमाणपत्र नहीं मिला",
            "प्रशासनिक कार्यालय जवाब नहीं दे रहा है"
        ]
    }
}

templates = {

    "English": [
        "{}.",
        "I would like to report that {}.",
        "{}. Please investigate.",
        "My concern is that {}.",
        "{}. I need assistance."
    ],

    "Telugu": [
        "{}.",
        "{}. దయచేసి సహాయం చేయండి.",
        "{}. ఈ సమస్యను పరిష్కరించండి.",
        "{}. అధికారులకు తెలియజేయండి.",
        "{}. దయచేసి పరిశీలించండి."
    ],

    "Mixed": [
        "{}.",
        "{}. Please help.",
        "{}. Ee problem solve cheyandi.",
        "{}. Please take action.",
        "{}. Concerned department ki cheppandi."
    ],

    "Hindi": [
        "{}।",
        "{}। कृपया सहायता करें।",
        "{}। इस समस्या का समाधान करें।",
        "{}। कृपया जांच करें।",
        "{}। संबंधित विभाग को सूचित करें।"
    ]
}

rows = []

for category, languages in categories.items():

    for language, sentences in languages.items():

        for index, sentence in enumerate(sentences):

            group_id = f"{category}-{language}-{index}"

            for template in templates[language]:

                rows.append({
                    "text": template.format(sentence),
                    "category": category,
                    "language": language,
                    "group_id": group_id
                })

random.shuffle(rows)

output = DATASET / "complaints.csv"

with open(
    output,
    "w",
    newline="",
    encoding="utf-8-sig"
) as file:

    writer = csv.DictWriter(
        file,
        fieldnames=[
            "text",
            "category",
            "language",
            "group_id"
        ]
    )

    writer.writeheader()
    writer.writerows(rows)

print("\nDATASET CREATED SUCCESSFULLY")
print("Total complaints:", len(rows))
print("Unique base complaints:", len({
    row["group_id"] for row in rows
}))
print("Categories:", len(categories))
print("Languages:", len(templates))
print("Saved to:", output)

print("\nCATEGORY DISTRIBUTION")

for category in categories:

    count = sum(
        row["category"] == category
        for row in rows
    )

    print(category, ":", count)