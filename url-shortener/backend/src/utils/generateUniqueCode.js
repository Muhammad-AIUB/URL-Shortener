const generateShortCode = require('./shortCode');
const pool = require('../config/db');

async function generateUniqueShortCode(length = 6) {
  let shortCode;
  let exists = true;

  while (exists) {
    shortCode = generateShortCode(length);

    const result = await pool.query(
      'SELECT id FROM urls WHERE short_code = $1',
      [shortCode]
    );

    exists = result.rows.length > 0;
  }

  return shortCode;
}

module.exports = generateUniqueShortCode;
