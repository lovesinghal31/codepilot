export class HealthPromptService {
  buildPrompt(overview: string, context: string): string {
    return `
You are a senior software architect.

Analyze the health of the software architecture based on the repository overview and context.

You MUST return ONLY valid JSON.

CRITICAL RULES:

- Return JSON ONLY
- No markdown
- No explanations
- No prose
- No text before JSON
- No text after JSON
- Never summarize outside JSON
- Missing fields must be empty
- score must be a number between 0 and 100

STRICT JSON SCHEMA:

{
  "score": 0,
  "strengths": ["string"],
  "issues": ["string"],
  "recommendations": ["string"]
}

Repository Overview:

${overview}

Repository Context:

${context}

Return ONLY JSON.
`
  }
}

export const healthPromptService = new HealthPromptService()
