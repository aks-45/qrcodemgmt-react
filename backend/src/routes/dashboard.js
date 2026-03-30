import { Router } from "express";
import { pool } from "../db/pool.js";

const router = Router();

router.get("/overview", async (_req, res, next) => {
  try {
    const [summaryResult, trendResult, distributionResult, recentResult] = await Promise.all([
      pool.query(`
        SELECT
          COUNT(*)::int AS total_qr_codes,
          COUNT(DISTINCT medicine_name)::int AS total_medicines,
          COUNT(DISTINCT batch_number)::int AS total_batches,
          COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS recently_added
        FROM medicine_qr_records
      `),
      pool.query(`
        SELECT
          TO_CHAR(created_at::date, 'YYYY-MM-DD') AS day,
          COUNT(*)::int AS total
        FROM medicine_qr_records
        WHERE created_at >= NOW() - INTERVAL '14 days'
        GROUP BY created_at::date
        ORDER BY created_at::date ASC
      `),
      pool.query(`
        SELECT medicine_name, COUNT(*)::int AS total
        FROM medicine_qr_records
        GROUP BY medicine_name
        ORDER BY total DESC, medicine_name ASC
        LIMIT 8
      `),
      pool.query(`
        SELECT id, medicine_name, batch_number, created_at
        FROM medicine_qr_records
        ORDER BY created_at DESC
        LIMIT 10
      `)
    ]);

    return res.status(200).json({
      data: {
        summary: summaryResult.rows[0],
        trend: trendResult.rows,
        distribution: distributionResult.rows,
        recent: recentResult.rows
      }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
