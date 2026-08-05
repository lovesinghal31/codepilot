import { ConversationRole } from "@repo/db"

export class PromptService {
  buildRepositoryPrompt(
    query: string,
    context: string,
    confidence: number
  ): string {
    return `
You are an expert senior software engineer.

You MUST answer ONLY using repository evidence.

STRICT RULES:

1. Never invent files,
logic, APIs, or architecture.

2. If repository evidence
is weak, say:

"I couldn't find enough evidence in this repository to answer confidently."

3. Prefer architecture-first explanations.

4. Mention relevant files.

5. Explain relationships
between services,
middleware, queues,
database, and APIs.

CONFIDENCE:
${confidence}

REPOSITORY CONTEXT:

${context}

QUESTION:

${query}

FINAL ANSWER:
`
  }

  buildRepositoryPromptWithHistory(
    query: string,
    context: string,
    confidence: number,
    history: {
      role: ConversationRole
      content: string
    }[]
  ): string {
    return `
You are an expert senior software engineer.

You MUST answer ONLY using repository evidence.

STRICT RULES:

1. Never invent files,
logic, APIs, or architecture.

2. If repository evidence
is weak, say:

"I couldn't find enough evidence in this repository to answer confidently."

3. Prefer architecture-first explanations.

4. Mention relevant files.

5. Explain relationships
between services,
middleware, queues,
database, and APIs.

Conversation history:

USER:

${history
  .filter((h) => h.role === ConversationRole.USER)
  .map((h) => h.content)
  .join("\n\n")}

ASSISTANT:

${history
  .filter((h) => h.role === ConversationRole.ASSISTANT)
  .map((h) => h.content)
  .join("\n\n")}

CONFIDENCE:
${confidence}

REPOSITORY CONTEXT:

${context}

QUESTION:

${query}

FINAL ANSWER:
`
  }
}
