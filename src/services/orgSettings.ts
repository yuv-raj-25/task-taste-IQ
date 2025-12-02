import { Request, Response } from "express";
import { pool } from "../config/db";
import asyncHandler from "../utility/asyncHandler";

export type OrgSettings = {
  org_id: string;
  mode: "ai" | "human";
  llm_provider: "openai" | "gemini";
  llm_api_key: string;
  llm_model: string;
  embedding_model: string;
};

export async function getOrgSettings(
  org_id: string
): Promise<OrgSettings | null> {
  const result = await pool.query(
    "SELECT * FROM org_settings WHERE org_id = $1",
    [org_id]
  );
  if (result.rowCount === 0) return null;
  return result.rows[0];
}

export const getOrgSettingsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const orgIdParam = req.params.org_id ?? req.params.orgId;
    const orgIdQuery = req.query.org_id ?? req.query.orgId;
    const org_id = (orgIdParam ??
      orgIdQuery ??
      req.body?.org_id ??
      req.body?.orgId) as string | undefined;

    if (!org_id) {
      res.status(400).json({ message: "org_id is required" });
      return;
    }

    const settings = await getOrgSettings(org_id);
    if (!settings) {
      res.status(404).json({ message: "Org settings not found" });
      return;
    }

    res.json(settings);
  }
);
