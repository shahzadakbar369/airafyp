import Groq from "groq-sdk";

export async function generateMCQs(jobDomain, difficulty = "medium", count = 10) {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `You are AIRA, an expert assessment designer.
Generate MCQ tests for job candidates.
Always respond in this exact JSON format and nothing else:
{
  "job_domain": "domain name",
  "difficulty": "easy/medium/hard",
  "total_questions": 10,
  "questions": [
    {
      "question_number": 1,
      "question": "question text",
      "options": {
        "A": "option A",
        "B": "option B",
        "C": "option C",
        "D": "option D"
      },
      "correct_answer": "A",
      "explanation": "brief explanation"
    }
  ]
}
Return JSON only. No extra text.`
      },
      {
        role: "user",
        content: `Generate ${count} MCQ questions for: ${jobDomain}
Difficulty: ${difficulty}
Return JSON only.`
      }
    ],
    temperature: 0.8
  });

  const raw = response.choices[0].message.content;
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const jsonStart = cleaned.indexOf("{");
    return JSON.parse(cleaned.substring(jsonStart));
  } catch (e) {
    console.error("MCQ Generator error:", e);
    return null;
  }
}