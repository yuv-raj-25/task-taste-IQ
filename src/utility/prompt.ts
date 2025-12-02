import { OrgSettings } from "../services/orgSettings";

export function buildPrompt(params: {
  message: string;
  contextDocs: Array<{ text: string }>;
  orgSettings: OrgSettings;
}) {
  const { message, contextDocs, orgSettings } = params;

  const contextText = contextDocs.map(d => d.text).join("\n---\n");

  return `
You are an AI assistant for organization: ${orgSettings.org_id}.
Use the context below to answer the user's question.
If the answer is not in the context, say you are not sure.

Context:
${contextText || "(no context found)"}

User message:
${message}
`;
}
