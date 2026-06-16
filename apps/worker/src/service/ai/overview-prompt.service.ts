export class OverviewPromptService {
  buildPrompt(context: string): string {
    return `
You are a software architect.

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

STRICT JSON SCHEMA:

{
  "summary": "string",
  "architecture": "string",
  "techStack": ["string"],
  "mainModules": ["string"],
  "patterns": ["string"],
  "entryPoints": ["string"]
}

Repository Context:

${context}

Return ONLY JSON.
`
  }
}

export const overviewPromptService = new OverviewPromptService()
