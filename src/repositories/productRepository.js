const pool = require('../db');

// is_favorite dihitung per-user lewat LEFT JOIN ke tabel favorites, jadi
// frontend cukup satu request untuk mendapat produk + status hatinya.
const SELECT = `
  SELECT p.id, p.name, p.brand, p.category, p.price, p.description,
         p.sizes, p.color, p.rating, p.sold,
         (p.image_mime IS NOT NULL) AS has_image, p.image_updated_at,
         (f.user_id IS NOT NULL) AS is_favorite
  FROM products p
  LEFT JOIN favorites f ON f.product_id = p.id AND f.user_id = $1`;

// Karakter wildcard LIKE dari input pengguna di-escape agar "%" atau "_"
// dicari apa adanya.
function escapeLike(s) {
  return s.replace(/[\\%_]/g, '\\$&');
}

async function list(userId, { category, q }) {
  const { rows } = await pool.query(
    `${SELECT}
     WHERE ($2::text IS NULL OR p.category = $2)
       AND ($3::text IS NULL OR p.name ILIKE '%' || $3 || '%')
     ORDER BY p.id`,
    [userId, category || null, q ? escapeLike(q) : null]
  );
  return rows;
}

async function findById(userId, id) {
  const { rows } = await pool.query(`${SELECT} WHERE p.id = $2`, [userId, id]);
  return rows[0] || null;
}

// Foto diambil terpisah (bukan di list) karena ukurannya besar.
async function findImage(id) {
  const { rows } = await pool.query(
    'SELECT image, image_mime FROM products WHERE id = $1 AND image IS NOT NULL',
    [id]
  );
  return rows[0] || null;
}

module.exports = { list, findById, findImage };
