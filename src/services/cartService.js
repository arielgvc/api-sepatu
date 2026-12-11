const cartRepository = require('../repositories/cartRepository');
const productRepository = require('../repositories/productRepository');
const { NotFoundError, InvalidInputError } = require('../errors');
const { productImageUrl } = require('../utils/imageUrl');

const MAX_QTY = 99;

async function get(userId) {
  const rows = await cartRepository.list(userId);
  const items = rows.map((r) => ({
    id: r.id,
    product_id: r.product_id,
    name: r.name,
    brand: r.brand,
    category: r.category,
    color: r.color,
    size: r.size,
    qty: r.qty,
    price: r.price,
    subtotal: Number(r.subtotal),
    image_url: productImageUrl(r.product_id, r.has_image, r.image_updated_at),
  }));
  return {
    items,
    total_qty: items.reduce((sum, i) => sum + i.qty, 0),
    total_harga: items.reduce((sum, i) => sum + i.subtotal, 0),
  };
}

async function add(userId, productId, size, qty = 1) {
  if (!Number.isInteger(productId) || !Number.isInteger(size) || !Number.isInteger(qty)) {
    throw new InvalidInputError('product_id, size, dan qty harus berupa angka');
  }
  if (qty < 1 || qty > MAX_QTY) {
    throw new InvalidInputError(`qty harus antara 1 dan ${MAX_QTY}`);
  }

  const product = await productRepository.findById(null, productId);
  if (!product) throw new NotFoundError('produk tidak ditemukan');
  if (!product.sizes.includes(size)) {
    throw new InvalidInputError(`ukuran ${size} tidak tersedia untuk produk ini`);
  }

  await cartRepository.add(userId, productId, size, qty);
  return get(userId);
}

async function updateQty(userId, id, qty) {
  if (!Number.isInteger(id) || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
    throw new InvalidInputError(`qty harus berupa angka antara 1 dan ${MAX_QTY}`);
  }
  const updated = await cartRepository.updateQty(userId, id, qty);
  if (!updated) throw new NotFoundError('item keranjang tidak ditemukan');
  return get(userId);
}

async function remove(userId, id) {
  const removed = await cartRepository.remove(userId, id);
  if (!removed) throw new NotFoundError('item keranjang tidak ditemukan');
  return get(userId);
}

module.exports = { get, add, updateQty, remove };
