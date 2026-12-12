import crypto from "crypto";

export default function generateReferenceId() {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(6)
    .toString("hex")
    .toUpperCase();

  return `STU-${year}-${code}`;
}