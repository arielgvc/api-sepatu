const pool = require('../db');

async function add(userId, productId) {
  await pool.query(
    'INSERT INTO favorites (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, productId]
  );
}

async function remove(userId, productId) {
  await pool.query('DELETE FROM favorites WHERE user_id = $1 AND product_id = $2', [
    userId,
    productId,
  ]);
}

module.exports = { add, remove };
