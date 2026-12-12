import re

CRITICAL_PATTERNS = {

    "Mental wellbeing": [
        r"\bsuicid(?:e|al)\b",
        r"\bkill myself\b",
        r"\bend my life\b",
        r"\bwant to die\b",
        r"\bself[- ]harm\b",
        r"ఆత్మహత్య",
        r"చనిపోవాలని",
        r"ప్రాణాలు తీసుకోవాలని",
        r"आत्महत्या",
        r"मरना चाहता",
        r"मरना चाहती",
        r"chanipovali",
        r"suicide chesukovali"
    ],

    "Harassment": [
        r"\bdeath threats?\b",
        r"\bthreatened to kill\b",
        r"\bthreatening to kill\b",
        r"\bsexual assault\b",
        r"\bimmediate physical danger\b",
        r"చంపేస్తానని",
        r"ప్రాణహాని",
        r"లైంగిక దాడి",
        r"जान से मारने",
        r"यौन हमला",
        r"champestanu",
        r"champestamani"
    ]
}

DEPARTMENTS = {
    "Mental wellbeing": "Student Counselling",
    "Harassment": "Student Safety"
}


def apply_safety_checks(text, result):

    text = text.casefold()

    matches = []

    for category, patterns in CRITICAL_PATTERNS.items():

        for pattern in patterns:

            if re.search(pattern, text):

                matches.append(category)
                break

    if matches:

        category = matches[0]

        result["category"] = category
        result["department"] = DEPARTMENTS[category]
        result["urgency"] = "critical"
        result["priorityScore"] = 100

        result["humanReviewRecommended"] = True
        result["safetyFlag"] = True

        result["recommendedAction"] = (
            "Arrange immediate confidential human safety review. "
            "Assess immediate danger and facilitate appropriate "
            "emergency or professional support."
        )

        result["explanation"] = (
            "Potential critical safety concern detected. "
            "Immediate human assessment is required."
        )

        result["uncertain"] = True

    else:

        result["safetyFlag"] = (
            result.get("urgency") == "critical"
        )

    return result