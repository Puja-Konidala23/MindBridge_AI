import re

direct_abuse_patterns = [
    r"\byou\s+(are\s+)?(an?\s+)?(idiot|moron|stupid|useless)\b",
    r"\bshut\s+up\b",
    r"\bfuck\s+you\b",
    r"\bi\s+will\s+(hurt|kill|attack|beat)\s+you\b",
    r"\bi\s+will\s+make\s+you\s+pay\b",
    r"\byou\s+deserve\s+to\s+suffer\b"
]

reporting_patterns = [
    r"\b(called|calls|calling)\s+me\b",
    r"\b(threatened|threatening|harassed|bullied)\s+me\b",
    r"\b(said|told|shouted|texted|messaged)\b",
    r"\bi\s+was\s+(abused|harassed|bullied|threatened)\b",
    r"\bused\s+abusive\s+(words|language)\b",
    r"\breceived\s+(an?\s+)?(abusive|threatening)\b"
]


def detect_abuse(text):

    clean = text.lower()

    direct = any(
        re.search(pattern, clean)
        for pattern in direct_abuse_patterns
    )

    reporting = any(
        re.search(pattern, clean)
        for pattern in reporting_patterns
    )

    if reporting and direct:

        return {
            "misuseSuspected": False,
            "abuseType": "Context requires review",
            "humanReviewRecommended": True,
            "abuseExplanation":
                "Potential abusive language appears in a reporting context."
        }

    if reporting:

        return {
            "misuseSuspected": False,
            "abuseType": "Possible abuse report",
            "humanReviewRecommended": True,
            "abuseExplanation":
                "The student appears to be reporting another person's conduct."
        }

    if direct:

        return {
            "misuseSuspected": True,
            "abuseType": "Possible direct abusive language",
            "humanReviewRecommended": True,
            "abuseExplanation":
                "Potential insults or threats detected. Human verification required."
        }

    return {
        "misuseSuspected": False,
        "abuseType": "No direct misuse detected",
        "humanReviewRecommended": False,
        "abuseExplanation":
            "No supported direct abuse patterns detected."
    }