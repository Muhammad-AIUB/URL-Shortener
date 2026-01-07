const pool = require("../config/db");
const generateUniqueShortCode = require("../utils/generateUniqueCode");
const AppError = require("../utils/AppError");
const { successResponse } = require("../utils/response");

async function createUrl(req, res, next) {
  try {
    // 🔥 DEBUGGER (REMOVE LATER)
    console.log("REQ BODY:", req.body);

    // ✅ FIXED KEY (MATCH FRONTEND)
    const { original_url } = req.body;
    const userId = req.user.id;

    if (!original_url) {
      return next(new AppError("Original URL is required", 400));
    }

    const countResult = await pool.query(
      "SELECT COUNT(*) FROM urls WHERE user_id = $1",
      [userId]
    );

    if (parseInt(countResult.rows[0].count) >= 100) {
      return next(new AppError("Free limit reached. Please upgrade.", 403));
    }

    const shortCode = await generateUniqueShortCode(6);

    await pool.query(
      `INSERT INTO urls (user_id, original_url, short_code)
       VALUES ($1, $2, $3)`,
      [userId, original_url, shortCode]
    );

    return successResponse(
      res,
      "Short URL created",
      {
        id: shortCode,
        original_url,
        short_code: shortCode,
        clicks: 0,
        created_at: new Date(),
      },
      201
    );
  } catch (err) {
    next(err);
  }
}

async function getDashboard(req, res, next) {
  try {
    // Pagination params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await pool.query(
      "SELECT COUNT(*) FROM urls WHERE user_id = $1",
      [req.user.id]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated URLs
    const result = await pool.query(
      `SELECT id, original_url, short_code, clicks, created_at
       FROM urls
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );

    return successResponse(res, "Dashboard data", {
      urls: result.rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
}

async function redirectUrl(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id, original_url FROM urls WHERE short_code = $1",
      [req.params.code]
    );

    if (result.rows.length === 0) {
      return next(new AppError("Short URL not found", 404));
    }

    await pool.query("UPDATE urls SET clicks = clicks + 1 WHERE id = $1", [
      result.rows[0].id,
    ]);

    res.redirect(result.rows[0].original_url);
  } catch (err) {
    next(err);
  }
}

async function deleteUrl(req, res, next) {
  try {
    const result = await pool.query(
      "SELECT id FROM urls WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new AppError("URL not found or not authorized", 404));
    }

    await pool.query("DELETE FROM urls WHERE id = $1", [req.params.id]);

    return successResponse(res, "URL deleted successfully");
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createUrl,
  getDashboard,
  redirectUrl,
  deleteUrl,
};
