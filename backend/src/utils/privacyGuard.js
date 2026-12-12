export default function privacyGuard(text = "") {
  return text
    .replace(
      /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
      "[EMAIL REMOVED]"
    )
    .replace(
      /(?:\+91[\s-]?)?\b[6-9]\d{9}\b/g,
      "[PHONE REMOVED]"
    )
    .replace(
      /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
      "[ID REMOVED]"
    );
}