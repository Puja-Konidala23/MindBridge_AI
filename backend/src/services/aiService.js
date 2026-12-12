import axios from "axios";

export async function analyzeComplaint(title, description) {
  const response = await axios.post(
    `${process.env.AI_SERVICE_URL}/analyze`,
    { title, description },
    { timeout: 10000 }
  );

  return response.data;
}