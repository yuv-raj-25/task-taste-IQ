import { OrgSettings } from "./orgSettings";

export async function callLLM(params: {
  orgSettings: OrgSettings;
  prompt: string;
}): Promise<string> {
  const { orgSettings, prompt } = params;

  const truncatedKey =
    orgSettings.llm_api_key && orgSettings.llm_api_key.length > 10
      ? orgSettings.llm_api_key.slice(0, 8) + "...(dummy)"
      : "(not set)";

  const previewPrompt =
    prompt.length > 200 ? prompt.slice(0, 200) + "..." : prompt;

  // 🧪 THIS IS THE ONLY "AI" RESPONSE NOW fake
  return `
[MOCK AI RESPONSE]

Mode:        ${orgSettings.mode}
Provider:    ${orgSettings.llm_provider}
Model:       ${orgSettings.llm_model}
LLM Key:     ${truncatedKey}

This is a dummy response generated without calling any real AI.
Below is a small preview of the prompt that would have been sent:

--- PROMPT PREVIEW START ---
${previewPrompt}
--- PROMPT PREVIEW END ---
`.trim();
}
