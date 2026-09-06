const contactPatterns = [
  /(?:\+?\d[\s.-]?){9,}/i,
  /[a-z0-9._-]+\s?(?:@|\bat\b)\s?(?:okaxis|oksbi|ybl|upi|paytm|phonepe|gpay|ibl)/i,
  /\b(?:whatsapp|telegram|signal)\s*(?:me|us)?\b/i,
  /\b(?:call|text|pay)\s+(?:me|us)\s+(?:directly|outside|offline)\b/i,
  /\b(?:pay me outside|contact me directly|take this off platform)\b/i
];

export function inspectContactSharing(text = '') {
  return contactPatterns.some((pattern) => pattern.test(text));
}

export function contentFilter(req, res, next) {
  req.contactSharingFlagged = inspectContactSharing(req.body?.text);
  return next();
}
