import axios from "axios";

export async function analyzeComplaint(title, description) {
  const response = await axios.post(
    `${process.env.AI_SERVICE_URL}/analyze`,
    { title, description },
    {
      timeout: 120000,
      headers: {
        "X-AI-Key": process.env.AI_API_KEY
      }
    }
  );

  return response.data;
}