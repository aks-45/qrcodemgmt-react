import { Router } from "express";
import { sanitizeInput } from "../utils/validators.js";
import { getAdminCredentials, signAdminToken } from "../utils/auth.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/login", (req, res) => {
  const username = sanitizeInput(req.body?.username);
  const password = sanitizeInput(req.body?.password);

  if (!username || !password) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Username and password are required.",
        details: {
          username: !username ? "Username is required." : undefined,
          password: !password ? "Password is required." : undefined
        }
      }
    });
  }

  const admin = getAdminCredentials();
  if (username !== admin.username || password !== admin.password) {
    return res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Invalid username or password."
      }
    });
  }

  const token = signAdminToken({ role: "admin", username: admin.username });

  return res.status(200).json({
    data: {
      token,
      username: admin.username,
      role: "admin"
    }
  });
});

router.get("/me", requireAuth, (req, res) => {
  return res.status(200).json({ data: req.user });
});

export default router;
