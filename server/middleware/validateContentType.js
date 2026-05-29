// Validate Content-Type for requests with a body
const JSON_CONTENT_TYPES = [
  "application/json",
  "application/json; charset=utf-8",
];

export function validateContentType(req, res, next) {
  // Only check methods that typically carry a body
  if (!["POST", "PUT", "PATCH"].includes(req.method)) {
    return next();
  }

  const contentType = (req.headers["content-type"] || "").toLowerCase();

  // Skip validation if there's no body (Content-Length is 0 or missing)
  const contentLength = parseInt(req.headers["content-length"] || "0", 10);
  if (contentLength === 0) {
    return next();
  }

  // Allow if content-type starts with application/json
  const isValid = JSON_CONTENT_TYPES.some((t) => contentType.startsWith(t));

  if (!isValid) {
    return res.status(415).json({
      error: `Unsupported Content-Type "${contentType}". This server only accepts application/json for POST/PUT/PATCH requests.`,
    });
  }

  next();
}
