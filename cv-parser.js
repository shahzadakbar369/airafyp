import Groq from "groq-sdk";

export async function parseCV(cvText) {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  
  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `You are AIRA, an AI recruitment assistant.
When given a CV or resume text, extract and analyze it.
Always respond in this exact JSON format and nothing else:
{
  "name": "candidate name",
  "email": "email address",
  "phone": "phone number",
  "education": "highest qualification and university",
  "experience_years": 0,
  "current_role": "current or most recent job title",
  "skills": ["skill1", "skill2", "skill3"],
  "strengths": ["strength1", "strength2"],
  "weaknesses": ["weakness1", "weakness2"],
  "resume_score": 0,
  "summary": "2 line professional summary"
}
Resume score is out of 100. Return JSON only. No extra text.`
      },
      {
        role: "user",
        content: `Parse this CV:\n\n${cvText}`
      }
    ],
    temperature: 0.3
  });

  const raw = response.choices[0].message.content;
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("CV Parser error:", e);
    return null;
  }
}