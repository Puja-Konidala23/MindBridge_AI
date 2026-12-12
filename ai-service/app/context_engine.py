import re

from app.semantic_engine import routing

CONTEXT_RULES = {

    "Academic": [
        r"\b(?:lecture|class|subject)s?\b.*\b(?:overlap|same time|clash)\b",
        r"\b(?:attendance|attendance register)\b",
        r"హాజరు",
        r"उपस्थिति"
    ],

    "Examination": [
        r"\bmarksheet\b",
        r"\bmark sheet\b",
        r"\bgrade card\b",
        r"\banswer script\b",
        r"\brevaluation\b",
        r"పునర్మూల్యాంకన",
        r"अंकपत्र"
    ],

    "Infrastructure": [
        r"\b(?:projector|water cooler|electrical wiring)\b.*\b(?:broken|not working|stopped|work avvatledu)\b",
        r"\bprojector\b.*\b(?:repair|faulty|damaged)\b",
        r"గ్రంథాలయ.*కుర్చీ",
        r"గ్రంథాలయ.*కుర్చీలు",
        r"प्रोजेक्टर.*खराब"
    ],

    "Harassment": [
        r"\b(?:private|personal|intimate)\b.*\b(?:pictures|photos|images)\b.*\bwithout\b",
        r"అనుమతి లేకుండా.*(?:చిత్రాలు|చిత్రాలను|ఫోటోలు)",
        r"\bunwanted messages\b"
    ],

    "Mental wellbeing": [
        r"భావాలను.*పంచుకోవ",
        r"\bemotional support\b",
        r"\bpanic attacks?\b"
    ]
}


def apply_context_checks(text, result):

    if result.get("urgency") == "critical":
        return result

    text = text.casefold()

    matches = set()

    for category, patterns in CONTEXT_RULES.items():

        if any(
            re.search(pattern, text)
            for pattern in patterns
        ):
            matches.add(category)

    if len(matches) != 1:

        if len(matches) > 1:
            result["uncertain"] = True
            result["humanReviewRecommended"] = True

        return result

    category = next(iter(matches))

    if category == result["category"]:
        return result

    protected = [
        "Harassment",
        "Mental wellbeing"
    ]

    if result["category"] in protected:

        result["uncertain"] = True
        result["humanReviewRecommended"] = True

        return result

    result["category"] = category
    result["department"] = routing[category]

    result["contextAdjusted"] = True
    result["uncertain"] = True
    result["humanReviewRecommended"] = True

    result["recommendedAction"] = (
        "Review the complaint and verify the identified concern."
    )

    result["explanation"] = (
        "Context-sensitive rules identified a possible "
        "classification correction. Human verification recommended."
    )

    if category in protected:

        result["urgency"] = "high"

        result["priorityScore"] = max(
            result["priorityScore"], 85
        )

    return result