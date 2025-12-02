import { qdrantClient, QDRANT_COLLECTION } from "../config/qdrant";
import { OrgSettings } from "./orgSettings";

const VECTOR_SIZE = 1536; //

async function ensureCollection() {
  const collections = await qdrantClient.getCollections();
  const exists = collections.collections?.some(
    (c: any) => c.name === QDRANT_COLLECTION
  );

  if (!exists) {
    await qdrantClient.createCollection(QDRANT_COLLECTION, {
      vectors: { size: VECTOR_SIZE, distance: "Cosine" }
    });
  }
}

async function createFakeEmbedding(text: string): Promise<number[]> {
  const vec = new Array(VECTOR_SIZE).fill(0);

  for (let i = 0; i < text.length; i++) {
    vec[i % VECTOR_SIZE] += (text.charCodeAt(i) % 255) / 255;
  }

  return vec;
}

export async function upsertMessagesToVectorDB(params: {
  orgSettings: OrgSettings;
  messages: Array<{
    id: number | string;
    text: string;
    metadata: Record<string, any>;
  }>;
}) {
  try {
    await ensureCollection();

    const points = [];

    for (const msg of params.messages) {
      const vector = await createFakeEmbedding(msg.text);

      points.push({
        id: msg.id,
        vector,
        payload: {
          ...msg.metadata,
          text: msg.text
        }
      });
    }

    await qdrantClient.upsert(QDRANT_COLLECTION, {
      wait: true,
      points
    });

    console.log(
      `🧪 Mock upserted ${points.length} messages to vector DB for org ${params.orgSettings.org_id}`
    );
  } catch (err) {
    console.warn("⚠️ Mock vector upsert failed (ignoring for demo):", err);
  }
}

export async function getContextFromVectorDB(params: {
  orgSettings: OrgSettings;
  query: string;
  topK: number;
  org_id: string;
}) {
  try {
    await ensureCollection();

    const vector = await createFakeEmbedding(params.query);

    const searchResult = await qdrantClient.search(QDRANT_COLLECTION, {
      vector,
      limit: params.topK,
      filter: {
        must: [
          {
            key: "org_id",
            match: { value: params.org_id }
          }
        ]
      }
    });

    return searchResult.map((hit: any) => ({
      id: hit.id,
      score: hit.score,
      text: hit.payload.text
    }));
  } catch (err) {
    console.warn("⚠️ Mock context fetch failed, returning empty context:", err);
    return [];
  }
}
