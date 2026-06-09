// Pure keyword-scoring search engine for the FAQ knowledge base.
// No external dependencies. Returns the best matching FaqEntry for a query.

import type { FaqEntry, ElaProfile } from "@/data/faqKnowledge";
import { getFaqsForProfile } from "@/data/faqKnowledge";

/** Tokenize and normalize: lowercase, strip punctuation, split on whitespace. */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[¿?¡!.,;:()\-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

/**
 * Score a single FAQ against a query.
 * - Exact keyword match:   +3 pts
 * - Starts-with match:     +2 pts
 * - Substring match:       +1 pt
 */
function scoreFaq(faq: FaqEntry, queryTokens: string[], lang: "es" | "en"): number {
  const keywords = faq.keywords[lang];
  const questionTokens = tokenize(faq.q[lang]);
  const allTerms = [...keywords, ...questionTokens];

  let score = 0;
  for (const qToken of queryTokens) {
    for (const term of allTerms) {
      if (term === qToken) {
        score += 3;
      } else if (term.startsWith(qToken) || qToken.startsWith(term)) {
        score += 2;
      } else if (term.includes(qToken) || qToken.includes(term)) {
        score += 1;
      }
    }
  }
  return score;
}

export interface SearchResult {
  faq: FaqEntry;
  score: number;
}

/**
 * Search the FAQ knowledge base for the best match to `query`.
 * Returns up to `limit` results with score > 0, sorted by score descending.
 * If no results match, returns the top-priority FAQs for the profile.
 */
export function searchFaq(
  query: string,
  profile: ElaProfile,
  lang: "es" | "en",
  limit = 3
): SearchResult[] {
  const queryTokens = tokenize(query);
  const candidates = getFaqsForProfile(profile);

  if (queryTokens.length === 0) {
    return candidates.slice(0, limit).map((faq) => ({ faq, score: 0 }));
  }

  const scored = candidates
    .map((faq) => ({ faq, score: scoreFaq(faq, queryTokens, lang) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    // Fallback: return highest-priority FAQs
    return candidates.slice(0, limit).map((faq) => ({ faq, score: 0 }));
  }

  return scored.slice(0, limit);
}
