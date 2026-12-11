const productRepository = require('../repositories/productRepository');
const { NotFoundError, InvalidInputError } = require('../errors');
const { productImageUrl } = require('../utils/imageUrl');

function toProduct(row) {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    description: row.description,
    sizes: row.sizes,
    color: row.color,
    rating: row.rating,
    sold: row.sold,
    is_favorite: row.is_favorite,
    image_url: productImageUrl(row.id, row.has_image, row.image_updated_at),
  };
}

async function list(userId, query) {
  const category = query.category && query.category !== 'Semua' ? String(query.category) : null;
  const q = query.q ? String(query.q).trim() : null;
  const rows = await productRepository.list(userId, { category, q });
  return rows.map(toProduct);
}

async function get(userId, id) {
  const row = await productRepository.findById(userId, id);
  if (!row) throw new NotFoundError('produk tidak ditemukan');
  return toProduct(row);
}

async function getImage(id) {
  if (!Number.isInteger(id) || id <= 0) throw new InvalidInputError('id produk tidak valid');
  const row = await productRepository.findImage(id);
  if (!row) throw new NotFoundError('foto produk belum tersedia');
  return { data: row.image, mime: row.image_mime };
}

module.exports = { list, get, getImage, toProduct };
