import { Router, Request, Response } from "express";
import { getOrgSettings } from "../services/orgSettings";
import { saveMessage } from "../services/messages";
import { getContextFromVectorDB, upsertMessagesToVectorDB } from "../services/vectorDb";
import { buildPrompt } from "../utility/prompt";
import { callLLM } from "../services/llm";

const router = Router();

router.post("/workflow/trigger", async (req: Request, res: Response) => {
  try {
    const {
      org_id,
      user_id,
      message,
      platform,
      attachment,
      attachment_type,
      date_time,
      conversation_id
    } = req.body;

    if (!org_id || !message) {
      return res.status(400).json({ error: "org_id and message are required" });
    }

    const orgSettings = await getOrgSettings(org_id);
    if (!orgSettings) {
      return res.status(404).json({ error: "Org settings not found" });
    }

    // Save user message
    const userMsg = await saveMessage({
      org_id,
      user_id,
      conversation_id,
      role: "user",
      message,
      platform,
      attachment,
      attachment_type,
      date_time
    });

    // If org is set to human mode
    if (orgSettings.mode === "human") {
      return res.json({
        mode: "human",
        routed: true,
        message: "Message routed to human operator."
      });
    }

    // Fetch context from vector DB
    const contextDocs = await getContextFromVectorDB({
      orgSettings,
      query: message,
      topK: 5,
      org_id
    });

    // Build LLM prompt
    const prompt = buildPrompt({ message, contextDocs, orgSettings });

    // Call LLM
    const llmResponse = await callLLM({ orgSettings, prompt });

    // Save assistant message
    const assistantMsg = await saveMessage({
      org_id,
      user_id,
      conversation_id,
      role: "assistant",
      message: llmResponse,
      platform,
      attachment: null,
      attachment_type: null
    });

    // Upsert both messages to vector DB
    await upsertMessagesToVectorDB({
      orgSettings,
      messages: [
        {
          id: userMsg.id,
          text: userMsg.message,
          metadata: {
            org_id,
            role: "user",
            platform
          }
        },
        {
          id: assistantMsg.id,
          text: assistantMsg.message,
          metadata: {
            org_id,
            role: "assistant",
            platform
          }
        }
      ]
    });

    return res.json({
      mode: "ai",
      response: llmResponse
    });
  } catch (err: any) {
    console.error("Error in /workflow/trigger", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
