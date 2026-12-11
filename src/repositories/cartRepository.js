const pool = require('../db');

async function list(userId) {
  const { rows } = await pool.query(
    `SELECT c.id, c.product_id, c.size, c.qty,
            p.name, p.brand, p.category, p.price, p.color,
            (p.image_mime IS NOT NULL) AS has_image, p.image_updated_at,
            (p.price * c.qty) AS subtotal
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = $1
     ORDER BY c.created_at DESC, c.id DESC`,
    [userId]
  );
  return rows;
}

// Produk + ukuran yang sama di keranjang digabung (qty bertambah), bukan
// dibuat baris baru -- didukung unique index (user_id, product_id, size).
async function add(userId, productId, size, qty) {
  await pool.query(
    `INSERT INTO cart_items (user_id, product_id, size, qty)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, product_id, size)
     DO UPDATE SET qty = cart_items.qty + EXCLUDED.qty`,
    [userId, productId, size, qty]
  );
}

async function updateQty(userId, id, qty) {
  const { rowCount } = await pool.query(
    'UPDATE cart_items SET qty = $1 WHERE id = $2 AND user_id = $3',
    [qty, id, userId]
  );
  return rowCount > 0;
}

async function remove(userId, id) {
  const { rowCount } = await pool.query('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [
    id,
    userId,
  ]);
  return rowCount > 0;
}

module.exports = { list, add, updateQty, remove };
