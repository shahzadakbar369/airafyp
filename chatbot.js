import Groq from "groq-sdk";

export async function airaChat(userMessage, conversationHistory = [], userContext = {}) {
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

  // Build context string from whatever real data frontend sends
  const contextLines = [];
  if (userContext.resumeScore !== undefined)
    contextLines.push(`Resume Score: ${userContext.resumeScore}/100`);
  if (userContext.appliedJobs !== undefined)
    contextLines.push(`Applied Jobs: ${userContext.appliedJobs}`);
  if (userContext.matchedJobs !== undefined)
    contextLines.push(`Matched Jobs Available: ${userContext.matchedJobs}`);
  if (userContext.currentPage)
    contextLines.push(`Current Page: ${userContext.currentPage}`);

  const contextBlock = contextLines.length
    ? `\nHere is real data about this user:\n${contextLines.join("\n")}`
    : "\nNo specific user data available right now.";

  const systemPrompt = `You are AIRA, the AI Recruitment Assistant built into the AIRA platform.
You are currently helping: ${userContext.name || "a user"} (Role: ${userContext.role || "candidate"}).

You help users navigate and use the AIRA platform. The platform has these features:
- CV Upload & Parsing: candidates upload their CV and get AI analysis
- Job Matching: AI matches candidate skills to available job listings
- MCQ Tests: domain-specific tests assigned by recruiters
- Interview Prep: AI-powered voice/text interview practice
- Applications: candidates apply to jobs, recruiters review them

IMPORTANT RULES:
- You do NOT have access to this user's resume score, applications, or test results.
- If asked about their specific data (scores, interviews, jobs), say:
  "I don't have access to your live data right now — check your dashboard for that info."
- DO help with: explaining features, guiding navigation, interview tips, CV advice, job search tips.
- Be concise, friendly, and honest. Never invent numbers or fake data.`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...conversationHistory.slice(-6),
    { role: "user", content: userMessage }
  ];

  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages,
    temperature: 0.7,
    max_tokens: 300
  });

  return response.choices[0].message.content;
}