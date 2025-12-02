import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { pool } from "../config/db";
import { extractTextFromPdf, chunkText } from "../utility/pdf";
import { getOrgSettings } from "../services/orgSettings";
import { upsertMessagesToVectorDB } from "../services/vectorDb";

const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, uploadDir);
  },
  filename: function (_req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

const router = Router();

router.post(
  "/documents/upload",
  upload.single("file"),
  async (req: Request, res: Response) => {
    try {
      const org_id = req.body.org_id;
      if (!org_id) {
        return res.status(400).json({ error: "org_id is required" });
      }

      if (!req.file) {
        return res.status(400).json({ error: "PDF file is required" });
      }

      const orgSettings = await getOrgSettings(org_id);
      if (!orgSettings) {
        return res.status(404).json({ error: "Org settings not found" });
      }

      const filePath = req.file.path;
      const fileName = req.file.originalname;

      // Save document row
      const docResult = await pool.query(
        `INSERT INTO documents (org_id, file_name, file_url, status)
         VALUES ($1,$2,$3,$4)
         RETURNING *`,
        [org_id, fileName, filePath, "processing"]
      );
      const doc = docResult.rows[0];

      // Extract text from PDF
      const fullText = await extractTextFromPdf(filePath);
      const chunks = chunkText(fullText, 800);

      // Prepare as "messages" for vector DB
      const vectorMessages = chunks.map((chunk, idx) => ({
        id: `${doc.id}_chunk_${idx}`,
        text: chunk,
        metadata: {
          org_id,
          source: "pdf",
          document_id: doc.id,
          file_name: fileName
        }
      }));

      await upsertMessagesToVectorDB({
        orgSettings,
        messages: vectorMessages
      });

      // Update status
      await pool.query("UPDATE documents SET status = $1 WHERE id = $2", [
        "processed",
        doc.id
      ]);

      return res.json({
        message: "PDF uploaded and indexed successfully",
        document_id: doc.id,
        chunks_indexed: chunks.length
      });
    } catch (err) {
      console.error("Error in /documents/upload", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
