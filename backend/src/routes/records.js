import { Router } from "express";
import { pool } from "../db/pool.js";
import { validateCreatePayload, sanitizeInput } from "../utils/validators.js";
import { generateQrBase64 } from "../services/qrService.js";

const router = Router();

function parsePagination(query) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function parseSorting(query) {
  const allowedColumns = new Set(["id", "medicine_name", "batch_number", "created_at"]);
  const sortBy = sanitizeInput(query.sortBy) || "created_at";
  const sortOrder = sanitizeInput(query.sortOrder).toLowerCase() === "asc" ? "ASC" : "DESC";
  return {
    sortBy: allowedColumns.has(sortBy) ? sortBy : "created_at",
    sortOrder
  };
}

function parseDate(dateString) {
  const value = sanitizeInput(dateString);
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

router.post("/", async (req, res, next) => {
  try {
    const validation = validateCreatePayload(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request payload.",
          details: validation.errors
        }
      });
    }

    const qrCode = await generateQrBase64(validation.batchNumber);

    const result = await pool.query(
      `
        INSERT INTO medicine_qr_records (medicine_name, batch_number, qr_code)
        VALUES ($1, $2, $3)
        RETURNING id, medicine_name, batch_number, qr_code, created_at
      `,
      [validation.medicineName, validation.batchNumber, qrCode]
    );

    return res.status(201).json({
      message: "QR record created successfully.",
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: {
          code: "DUPLICATE_BATCH_NUMBER",
          message: "Batch number already exists."
        }
      });
    }
    return next(error);
  }
});

router.get("/export/csv", async (req, res, next) => {
  try {
    const search = sanitizeInput(req.query.search);
    const startDate = parseDate(req.query.startDate);
    const endDate = parseDate(req.query.endDate);

    const where = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      where.push(`(medicine_name ILIKE $${params.length} OR batch_number ILIKE $${params.length})`);
    }

    if (startDate) {
      params.push(startDate);
      where.push(`created_at >= $${params.length}`);
    }

    if (endDate) {
      params.push(endDate);
      where.push(`created_at <= $${params.length}`);
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const recordsResult = await pool.query(
      `
        SELECT id, medicine_name, batch_number, qr_code, created_at
        FROM medicine_qr_records
        ${whereSql}
        ORDER BY created_at DESC
      `,
      params
    );

    const header = ["id", "medicine_name", "batch_number", "qr_code", "created_at"];
    const rows = recordsResult.rows.map((row) => {
      return [
        row.id,
        row.medicine_name,
        row.batch_number,
        row.qr_code,
        row.created_at.toISOString()
      ]
        .map((value) => `"${String(value).replaceAll("\"", "\"\"")}"`)
        .join(",");
    });

    const csv = [header.join(","), ...rows].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=medicine-records.csv");
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { sortBy, sortOrder } = parseSorting(req.query);
    const search = sanitizeInput(req.query.search);
    const startDate = parseDate(req.query.startDate);
    const endDate = parseDate(req.query.endDate);

    const where = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      where.push(`(medicine_name ILIKE $${params.length} OR batch_number ILIKE $${params.length})`);
    }

    if (startDate) {
      params.push(startDate);
      where.push(`created_at >= $${params.length}`);
    }

    if (endDate) {
      params.push(endDate);
      where.push(`created_at <= $${params.length}`);
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM medicine_qr_records ${whereSql}`,
      params
    );

    params.push(limit, offset);

    const dataResult = await pool.query(
      `
        SELECT id, medicine_name, batch_number, qr_code, created_at
        FROM medicine_qr_records
        ${whereSql}
        ORDER BY ${sortBy} ${sortOrder}
        LIMIT $${params.length - 1}
        OFFSET $${params.length}
      `,
      params
    );

    return res.status(200).json({
      data: dataResult.rows,
      meta: {
        total: countResult.rows[0].total,
        page,
        limit,
        totalPages: Math.max(Math.ceil(countResult.rows[0].total / limit), 1)
      }
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/batch/:batchNumber", async (req, res, next) => {
  try {
    const batchNumber = sanitizeInput(req.params.batchNumber);

    if (!batchNumber) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Batch number is required."
        }
      });
    }

    const result = await pool.query(
      `
        SELECT id, medicine_name, batch_number, qr_code, created_at
        FROM medicine_qr_records
        WHERE batch_number = $1
      `,
      [batchNumber]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: "No record found for this batch number."
        }
      });
    }

    return res.status(200).json({ data: result.rows[0] });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Record id must be a positive integer."
        }
      });
    }

    const result = await pool.query(
      `
        SELECT id, medicine_name, batch_number, qr_code, created_at
        FROM medicine_qr_records
        WHERE id = $1
      `,
      [id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: "Record not found."
        }
      });
    }

    return res.status(200).json({ data: result.rows[0] });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Record id must be a positive integer."
        }
      });
    }

    const deleted = await pool.query(
      `
        DELETE FROM medicine_qr_records
        WHERE id = $1
        RETURNING id
      `,
      [id]
    );

    if (!deleted.rowCount) {
      return res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: "Record not found."
        }
      });
    }

    return res.status(200).json({ message: "Record deleted successfully." });
  } catch (error) {
    return next(error);
  }
});

export default router;
