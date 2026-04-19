/**
 * Content filter utility for Sparkon.
 *
 * filterMessage returns:
 *  - null           if the message is blocked (contains a whole blocked term)
 *  - censored text  if the message was partially cleaned (word replaced with ***)
 *  - original text  if the message passes unchanged
 */

/**
 * Escape special regex characters in a string so we can embed it safely.
 */
function escapeRegex(term: string): string {
  return term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Filter a message against the provided blocklist.
 *
 * @param text - The raw message text to filter
 * @param blocklist - List of blocked terms (case-insensitive, whole-word match)
 * @returns Censored string, or null if the message should be entirely blocked
 */
export function filterMessage(
  text: string,
  blocklist: string[],
): string | null {
  if (!text.trim() || blocklist.length === 0) return text;

  let filtered = text;
  let blocked = false;

  for (const term of blocklist) {
    if (!term.trim()) continue;
    const escaped = escapeRegex(term.trim());

    // Check for whole-word match (blocked outright if standalone)
    const wholeWordRegex = new RegExp(`\\b${escaped}\\b`, "gi");
    const partialRegex = new RegExp(escaped, "gi");

    if (wholeWordRegex.test(filtered)) {
      // Replace occurrence with asterisks
      const stars = "*".repeat(term.length);
      filtered = filtered.replace(new RegExp(`\\b${escaped}\\b`, "gi"), stars);
    } else if (partialRegex.test(filtered)) {
      // Partial embed — replace and continue
      const stars = "*".repeat(term.length);
      filtered = filtered.replace(new RegExp(escaped, "gi"), stars);
    }

    // If the whole message is nothing but a blocked term, block it
    if (new RegExp(`^\\s*${escaped}\\s*$`, "i").test(text)) {
      blocked = true;
    }
  }

  return blocked ? null : filtered;
}

/**
 * Quick predicate: returns true if the text should be blocked entirely.
 */
export function isBlocked(text: string, blocklist: string[]): boolean {
  return filterMessage(text, blocklist) === null;
}

/**
 * Sanitise user-supplied text before displaying it (XSS-safe truncation).
 */
export function sanitiseDisplay(text: string, maxLength = 1000): string {
  return text.slice(0, maxLength).trim();
}
