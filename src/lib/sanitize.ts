import sanitizeHtml from "sanitize-html";

export function sanitizeUserNote(content: string) {
  return sanitizeHtml(content, {
    allowedTags: [],
    allowedAttributes: {}
  }).trim();
}
