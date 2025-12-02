import { pool } from "../config/db";

type SaveMessageArgs = {
  org_id: string;
  conversation_id?: string;
  user_id?: string;
  role: "user" | "assistant";
  message: string;
  platform?: string;
  attachment?: string | null;
  attachment_type?: string | null;
  date_time?: string;
};

export async function saveMessage(args: SaveMessageArgs) {
  const {
    org_id,
    conversation_id,
    user_id,
    role,
    message,
    platform,
    attachment,
    attachment_type,
    date_time
  } = args;

  const result = await pool.query(
    `INSERT INTO messages
      (org_id, conversation_id, user_id, role, message, platform, attachment, attachment_type, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8, COALESCE($9, NOW()))
     RETURNING *`,
    [
      org_id,
      conversation_id || null,
      user_id || null,
      role,
      message,
      platform || null,
      attachment || null,
      attachment_type || null,
      date_time || null
    ]
  );

  return result.rows[0];
}
