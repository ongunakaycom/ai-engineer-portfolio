import { CV_SECTIONS, PROFILE } from "@portfolio/shared";

export interface CvChunk {
  id: string;
  title: string;
  text: string;
  tokens: Map<string, number>;
}

export interface RetrievedChunk {
  id: string;
  title: string;
  text: string;
  score: number;
}

const STOPWORDS = new Set([
  "a", "about", "an", "and", "are", "as", "at", "be", "by", "can", "could", "did",
  "do", "does", "for", "from", "had", "has", "have", "he", "her", "his", "how",
  "i", "in", "into", "is", "it", "its", "me", "my", "of", "on", "or", "our", "she",
  "should", "that", "the", "their", "them", "then", "there", "these", "they", "this",
  "to", "was", "we", "were", "what", "when", "where", "which", "who", "why", "will",
  "with", "would", "you", "your", "ongun", "akay",
]);

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9+#. -]/g, " ")
    .split(/\s+/)
    .map((token) => token.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

function termFrequency(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

export function buildCvChunks(): CvChunk[] {
  const profileChunk: CvChunk = {
    id: "profile",
    title: "Profile",
    text: [
      `${PROFILE.name} — ${PROFILE.title}.`,
      PROFILE.summary,
      `Location: ${PROFILE.location}.`,
      `Focus areas: ${PROFILE.knowsAbout.join(", ")}.`,
    ].join(" "),
    tokens: new Map(),
  };

  const sectionChunks = CV_SECTIONS.map((section) => ({
    id: section.id,
    title: section.title,
    text: [section.summary, ...section.bullets].join(" "),
    tokens: new Map<string, number>(),
  }));

  const chunks = [profileChunk, ...sectionChunks];
  for (const chunk of chunks) {
    chunk.tokens = termFrequency(tokenize(`${chunk.title} ${chunk.text}`));
  }
  return chunks;
}

/**
 * Deterministic, dependency-free retriever. TF-IDF over CV sections keeps the
 * RAG pipeline fully testable and avoids an external vector store for a corpus
 * that is small, static, and highly structured.
 */
export class CvRetriever {
  private readonly chunks: CvChunk[];
  private readonly idf = new Map<string, number>();

  constructor(chunks: CvChunk[] = buildCvChunks()) {
    this.chunks = chunks;
    for (const chunk of chunks) {
      for (const term of chunk.tokens.keys()) {
        this.idf.set(term, (this.idf.get(term) ?? 0) + 1);
      }
    }
    for (const [term, documentFrequency] of this.idf) {
      this.idf.set(term, Math.log((chunks.length + 1) / (documentFrequency + 1)) + 1);
    }
  }

  retrieve(question: string, topK = 5): RetrievedChunk[] {
    const queryTerms = Array.from(new Set(tokenize(question)));

    const scored = this.chunks.map((chunk) => {
      let score = 0;
      const titleTerms = new Set(tokenize(chunk.title));
      for (const term of queryTerms) {
        const tf = chunk.tokens.get(term) ?? 0;
        if (tf === 0) continue;
        const idf = this.idf.get(term) ?? 1;
        score += Math.min(tf, 4) * idf * 2;
        if (titleTerms.has(term)) score += 3;
      }
      return { id: chunk.id, title: chunk.title, text: chunk.text, score };
    });

    scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
    const relevant = scored.filter((chunk) => chunk.score > 0).slice(0, topK);

    if (relevant.length < 2) {
      for (const fallback of scored) {
        if (relevant.some((chunk) => chunk.id === fallback.id)) continue;
        relevant.push(fallback);
        if (relevant.length === Math.min(2, scored.length)) break;
      }
    }

    return relevant;
  }
}
