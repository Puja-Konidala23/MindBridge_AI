
from app.classifier import classify
from app.abuse_detector import detect_abuse
from app.safety_engine import apply_safety_checks
from app.context_engine import apply_context_checks


def analyze_intelligently(text):

    result = classify(text)

    result.update(detect_abuse(text))

    result["aiEngine"] = "Hybrid NLP Fallback"
    result["semanticScore"] = None
    result["uncertain"] = True

    try:

        from app.trained_classifier import predict_complaint

        original_category = result["category"]

        protected_categories = [
            "Harassment",
            "Mental wellbeing"
        ]

        protected_case = (
            result["urgency"] == "critical"
            or original_category in protected_categories
        )

        result["aiEngine"] = (
            "Multilingual Transformer + Trained Logistic Regression V2"
        )

        prediction = predict_complaint(text)

        result["confidence"] = prediction["confidence"]
        result["modelConfidence"] = prediction["confidence"]
        result["alternatives"] = prediction["alternatives"]
        result["uncertain"] = prediction["uncertain"]

        if not protected_case:

            result["category"] = prediction["category"]
            result["department"] = prediction["department"]

        elif original_category != prediction["category"]:

            result["uncertain"] = True
            result["humanReviewRecommended"] = True

        if result["category"] in protected_categories:

            if result["urgency"] != "critical":

                result["urgency"] = "high"

                result["priorityScore"] = max(
                    result["priorityScore"], 85
                )

        actions = {

            "Academic":
                "Review academic schedules, attendance and coursework.",

            "Examination":
                "Verify examination records and evaluation details.",

            "Financial":
                "Review financial records and payment discrepancies.",

            "Faculty-related":
                "Conduct a confidential review of the reported concern.",

            "Harassment":
                "Arrange confidential human review and assess student safety.",

            "Hostel":
                "Inspect residential facilities and address the reported issue.",

            "Infrastructure":
                "Inspect the affected facility and arrange maintenance.",

            "Mental wellbeing":
                "Arrange appropriate confidential counselling support.",

            "Other":
                "Review the concern through Student Affairs."
        }

        if result["urgency"] != "critical":

            result["recommendedAction"] = actions.get(
                result["category"],
                "Review the complaint."
            )

        if result["uncertain"]:

            result["humanReviewRecommended"] = True

            result["explanation"] = (
                "The trained classifier identified a likely category, "
                "but human verification is recommended."
            )

        else:

            result["explanation"] = (
                "Classification uses multilingual transformer embeddings "
                "and a supervised complaint classification model."
            )

        result = apply_context_checks(text, result)
        result = apply_safety_checks(text, result)

        return result

    except Exception as error:

        print("Trained model unavailable:", str(error))

        result["explanation"] = (
            "The existing NLP fallback was used."
        )

        result = apply_context_checks(text, result)
        result = apply_safety_checks(text, result)

        return result
