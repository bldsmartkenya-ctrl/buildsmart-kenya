/**
 * BuildSmart Kenya - XSS Input Sanitization Utilities
 * Protects quote forms, notes, and user inputs against script injection and malicious markup.
 */

const HTML_ENTITY_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '/': '&#x2F;',
};

/**
 * Escapes raw HTML characters to prevent XSS in reflected or rendered text.
 */
export function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str).replace(/[&<>"'/]/g, (char) => HTML_ENTITY_MAP[char] || char);
}

/**
 * Strips script tags, iframe tags, inline event handlers (e.g. onerror=, onclick=),
 * and javascript: pseudo-protocols from untrusted user text while keeping clean text intact.
 */
export function sanitizeText(input: string, maxLength = 200): string {
  if (!input) return '';
  let cleaned = String(input)
    // Strip HTML tags completely
    .replace(/<[^>]*>/g, '')
    // Strip javascript: pseudo-protocol
    .replace(/javascript:/gi, '')
    // Strip data: text/html
    .replace(/data:\s*text\/html/gi, '')
    // Strip inline event handler patterns
    .replace(/\bon\w+\s*=/gi, '')
    .trim();

  if (maxLength > 0 && cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength);
  }
  return cleaned;
}

/**
 * Sanitizes multi-line user project notes or specifications.
 */
export function sanitizeNotes(input: string, maxLength = 1000): string {
  if (!input) return '';
  let cleaned = String(input)
    // Remove script tags and contents
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    // Strip remaining tags
    .replace(/<[^>]*>/g, '')
    // Strip javascript: URLs
    .replace(/javascript:/gi, '')
    // Strip inline event handlers
    .replace(/\bon\w+\s*=/gi, '')
    .trim();

  if (maxLength > 0 && cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength);
  }
  return cleaned;
}

/**
 * Prevents CSV / Google Sheets formula injection by prefixing leading
 * =, +, -, @, tab, or carriage-return characters with a single quote.
 */
export function sanitizeForSheet(input: string, maxLength = 300): string {
  const cleaned = sanitizeText(input, maxLength);
  if (!cleaned) return '';
  return /^[=+\-@\t\r]/.test(cleaned) ? `'${cleaned}` : cleaned;
}

/**
 * Validates and sanitizes URL or ref strings (e.g., floor plans, partner links).
 */
export function sanitizeRefOrUrl(input: string, maxLength = 300): string {
  if (!input) return '';
  const trimmed = input.trim();
  // Disallow javascript: or vbscript:
  if (/^(javascript|vbscript|data):/i.test(trimmed)) {
    return '';
  }
  return sanitizeText(trimmed, maxLength);
}
