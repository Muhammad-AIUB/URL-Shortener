const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const AppError = require("../utils/AppError");
const { successResponse } = require("../utils/response");

async function register(req, res, next) {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new AppError("Email and password required", 400));
  }

  try {
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rows.length > 0) {
      return next(new AppError("User already exists", 409));
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    await pool.query("INSERT INTO users (email, password) VALUES ($1, $2)", [
      email,
      hashedPassword,
    ]);

    return successResponse(res, "Registered successfully", null, 201);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT id, email, password FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return next(new AppError("Invalid credentials", 401));
    }

    const user = result.rows[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return next(new AppError("Invalid credentials", 401));
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return successResponse(res, "Login successful", { token });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
