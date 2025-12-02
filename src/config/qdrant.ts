import { QdrantClient } from "@qdrant/js-client-rest";
import "./env";

export const qdrantClient = new QdrantClient({
  url: process.env.QDRANT_URL || "http://localhost:6333",
  checkCompatibility: false,
});

export const QDRANT_COLLECTION =
  process.env.QDRANT_COLLECTION || "org_messages";
