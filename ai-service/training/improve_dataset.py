import csv
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "dataset" / "complaints.csv"

OUTPUT = ROOT / "dataset" / "complaints_v2.csv"

additional = {

    "Academic": {

        "Telugu": [
            "నేను తరగతికి హాజరైనా గైర్హాజరుగా నమోదు చేశారు",
            "నా హాజరు శాతం తప్పుగా చూపిస్తున్నారు",
            "రోజూ తరగతులు నిర్వహించడం లేదు",
            "ప్రయోగశాలలో పాఠాలు చెప్పడం లేదు",
            "వారానికి సరిపడా తరగతులు జరగడం లేదు",
            "పాఠ్యాంశాలు ఇంకా బోధించలేదు",
            "తరగతుల సమయాలను తరచుగా మారుస్తున్నారు",
            "చదువుకోవడానికి అవసరమైన పుస్తకాలు ఇవ్వలేదు",
            "ప్రాక్టికల్ పాఠాలు పూర్తి కాలేదు",
            "అసైన్‌మెంట్లు పూర్తి చేయడానికి సమయం సరిపోవడం లేదు"
        ],

        "English": [
            "My attendance percentage is lower than my actual attendance",
            "The attendance portal marks present students absent",
            "We have not been taught the remaining chapters",
            "Our laboratory sessions are repeatedly postponed",
            "Two compulsory lectures overlap in the timetable",
            "We need additional tutorials for difficult subjects",
            "The course schedule is not being followed",
            "We have insufficient time to complete coursework"
        ],

        "Mixed": [
            "Class ki vellina absent vesaru",
            "Attendance percentage correct ga ledu",
            "Practicals inka start cheyaledu",
            "Subjects complete cheyakunda classes stop chesaru",
            "Timetable lo classes overlap avuthunnayi"
        ],

        "Hindi": [
            "कक्षा में उपस्थित होने के बावजूद अनुपस्थित दिखाया गया",
            "प्रयोगात्मक कक्षाएं बार बार रद्द हो रही हैं",
            "पाठ्यक्रम के कई अध्याय नहीं पढ़ाए गए",
            "कक्षाओं की समय सारणी में समस्या है"
        ]
    },

    "Examination": {

        "Telugu": [
            "నా జవాబు పత్రాన్ని మళ్లీ పరిశీలించాలి",
            "పరీక్ష రాసినా ఫలితాల్లో గైర్హాజరుగా చూపిస్తున్నారు",
            "మార్కుల జాబితాలో తప్పులు ఉన్నాయి",
            "పరీక్షకు దరఖాస్తు చేసుకోలేకపోతున్నాను",
            "జవాబు పత్రాల మూల్యాంకనం సరిగ్గా జరగలేదు",
            "పరీక్ష తేదీలు తప్పుగా ప్రకటించారు",
            "సప్లిమెంటరీ పరీక్ష ఫలితాలు విడుదల కాలేదు",
            "మార్కుల పునఃపరిశీలనకు స్పందన లేదు",
            "పరీక్ష కేంద్రం వివరాలు తెలియజేయలేదు",
            "గ్రేడ్ కార్డులో తప్పు గ్రేడ్ నమోదు చేశారు"
        ],

        "English": [
            "My answer script requires reassessment",
            "The result portal shows absent despite attending the exam",
            "My grade card contains an incorrect subject grade",
            "The examination registration portal is not accepting my application",
            "My supplementary examination result has not been published",
            "The examination cell has not responded to my recounting application",
            "Two semester examinations are scheduled simultaneously",
            "My answer sheet appears to have been evaluated incorrectly"
        ],

        "Mixed": [
            "Exam rasina result lo absent ani vachindi",
            "Answer paper correction sarigga cheyaledu",
            "Recounting apply chesina response ledu",
            "Supplementary result release avvaledu",
            "Grade card lo wrong grade vachindi"
        ],

        "Hindi": [
            "उत्तर पुस्तिका की दोबारा जांच नहीं हुई",
            "परीक्षा देने के बाद भी अनुपस्थित दिखाया गया",
            "अंकपत्र में गलत ग्रेड दर्ज है",
            "पूरक परीक्षा का परिणाम जारी नहीं हुआ"
        ]
    },

    "Other": {

        "Telugu": [
            "విద్యార్థి సంఘాలలో ఎలా చేరాలో తెలియడం లేదు",
            "కాలేజీ సాంస్కృతిక కార్యక్రమాల వివరాలు కావాలి",
            "నా పోయిన వస్తువును వెతకడానికి సహాయం కావాలి",
            "కాలేజీ రికార్డుల్లో నా పేరు సరిచేయాలి",
            "విద్యార్థి క్లబ్ నమోదు వివరాలు కావాలి",
            "కాలేజీ కార్యాలయం నుండి ధ్రువపత్రం కావాలి",
            "క్రీడా కార్యక్రమాలలో పాల్గొనే విధానం తెలియదు",
            "విద్యార్థి సేవల గురించి సమాచారం కావాలి",
            "కాలేజీ గుర్తింపు కార్డు పాడైంది",
            "స్వచ్ఛంద సేవా కార్యక్రమాల వివరాలు కావాలి"
        ],

        "English": [
            "How can I join the college coding club",
            "The cultural committee registration information is unavailable",
            "I lost my belongings on campus and need assistance",
            "I need to update my address in college records",
            "I want information about volunteering opportunities",
            "The student association registration form is unavailable",
            "I need a replacement for my damaged identity card",
            "I want details about extracurricular activities"
        ],

        "Mixed": [
            "College coding club lo join avvali",
            "Cultural event registration details kavali",
            "College records lo name change cheyali",
            "Sports club information kavali",
            "Campus lo bag pogottukunnanu"
        ],

        "Hindi": [
            "मुझे छात्र क्लब में शामिल होने की जानकारी चाहिए",
            "सांस्कृतिक कार्यक्रम के पंजीकरण की जानकारी नहीं है",
            "कॉलेज में मेरा सामान खो गया है",
            "कॉलेज के रिकॉर्ड में मेरा नाम सुधारना है"
        ]
    },

    "Harassment": {

        "Telugu": [
            "నాకు పదేపదే అసభ్యకరమైన సందేశాలు పంపుతున్నారు",
            "వద్దని చెప్పినా నన్ను వెంటాడుతున్నారు",
            "నా అనుమతి లేకుండా నా ఫోటోలు పంచుతున్నారు",
            "కొంతమంది విద్యార్థులు నన్ను అవమానిస్తున్నారు",
            "నన్ను భయపెట్టడానికి ప్రయత్నిస్తున్నారు"
        ],

        "English": [
            "Someone repeatedly contacts me despite asking them to stop",
            "A student is following me without my consent",
            "Someone is sharing my private pictures without permission",
            "I keep receiving intimidating messages from another student",
            "A group deliberately targets and humiliates me"
        ],

        "Mixed": [
            "Stop cheyamanna unwanted messages pampistunnaru",
            "Oka student nannu follow chestunnadu",
            "Permission lekunda naa photos share chestunnaru",
            "Repeated ga nannu threaten chestunnaru",
            "Nannu target chesi insult chestunnaru"
        ],

        "Hindi": [
            "मना करने के बावजूद मुझे संदेश भेजे जा रहे हैं",
            "कोई छात्र लगातार मेरा पीछा कर रहा है",
            "मेरी अनुमति के बिना मेरी तस्वीरें साझा की जा रही हैं"
        ]
    },

    "Hostel": {

        "Telugu": [
            "వసతి గృహంలో భోజనం సరిగా అందించడం లేదు",
            "హాస్టల్ గదుల తలుపులు పాడయ్యాయి",
            "వసతి గృహంలో పరిశుభ్రత లేదు",
            "హాస్టల్‌లో రాత్రిపూట నీరు అందడం లేదు"
        ],

        "English": [
            "The residential accommodation has broken door locks",
            "The dormitory bathrooms are not maintained",
            "The hostel dining hall serves insufficient meals",
            "The residential warden ignores room maintenance"
        ],

        "Mixed": [
            "Hostel room door lock broken ga undi",
            "Mess lo food quantity saripovatledu",
            "Hostel bathrooms maintain cheyatledu"
        ],

        "Hindi": [
            "छात्रावास के दरवाजों के ताले खराब हैं",
            "छात्रावास में पर्याप्त भोजन नहीं मिलता"
        ]
    }
}

with open(SOURCE, encoding="utf-8-sig") as file:
    rows = list(csv.DictReader(file))

existing = {row["text"].strip() for row in rows}

added = 0

for category, languages in additional.items():

    for language, sentences in languages.items():

        for index, sentence in enumerate(sentences):

            if sentence.strip() in existing:
                continue

            rows.append({
                "text": sentence,
                "category": category,
                "language": language,
                "group_id": (
                    f"v2-{category}-{language}-{index}"
                )
            })

            existing.add(sentence.strip())
            added += 1

random.Random(42).shuffle(rows)

with open(
    OUTPUT,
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

print("\nDATASET IMPROVED SUCCESSFULLY")
print("New independent sentence examples:", added)
print("Total samples:", len(rows))
print("Saved to:", OUTPUT)

print("\nCATEGORY DISTRIBUTION")

for category in sorted({
    row["category"] for row in rows
}):

    count = sum(
        row["category"] == category
        for row in rows
    )

    print(category, ":", count)