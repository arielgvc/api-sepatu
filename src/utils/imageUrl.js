// Path foto produk. Parameter ?v= berisi waktu update foto sehingga aplikasi
// otomatis mengambil foto baru begitu fotonya diganti (cache tidak basi).
function productImageUrl(id, hasImage, updatedAt) {
  if (!hasImage) return null;
  const v = updatedAt ? new Date(updatedAt).getTime() : 0;
  return `/api/products/${id}/image?v=${v}`;
}

module.exports = { productImageUrl };
