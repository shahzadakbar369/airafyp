import Groq from "groq-sdk";

export async function matchJobs(cvData, jobDescriptions) {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const jdList = jobDescriptions.map(j =>
    `ID: ${j._id || j.id} | Title: ${j.title} | Requirements: ${j.skillsRequired || j.requirements} | Experience: ${j.experienceLevel || j.experience_required}`
  ).join("\n");

  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `You are AIRA, an AI recruitment assistant.
Match a candidate profile to job descriptions and return results.
Always respond in this exact JSON format and nothing else:
{
  "matches": [
    {
      "job_id": "id here",
      "job_title": "title here",
      "match_percentage": 85,
      "reason": "one line reason"
    }
  ],
  "top_recommendation": "title of best matching job",
  "overall_summary": "one line summary"
}
Only include jobs with match above 30 percent. Sort highest first. Maximum 5. Return JSON only.`
      },
      {
        role: "user",
        content: `Candidate Profile:
Name: ${cvData.name}
Skills: ${Array.isArray(cvData.skills) ? cvData.skills.join(", ") : cvData.skills}
Experience: ${cvData.experience_years} years
Current Role: ${cvData.current_role}
Education: ${cvData.education}

Available Jobs:
${jdList}

Return JSON only.`
      }
    ],
    temperature: 0.2
  });

  const raw = response.choices[0].message.content;
  try {
    const cleaned = raw.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Job Matcher error:", e);
    return null;
  }
}