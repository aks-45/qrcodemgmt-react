import { verifyAdminToken } from "../utils/auth.js";

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication token is missing."
      }
    });
  }

  try {
    req.user = verifyAdminToken(token);
    return next();
  } catch (_error) {
    return res.status(401).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Session is invalid or expired."
      }
    });
  }
}
