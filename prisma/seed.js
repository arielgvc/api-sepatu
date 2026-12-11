// Mengisi database Neon dengan data awal: 8 produk (dulu dummy_products.dart
// di Flutter) dan 1 akun demo (dulu hardcode di auth_service.dart).
// Aman dijalankan berulang kali (idempotent): `npm run seed`
const bcrypt = require('bcrypt');
const pool = require('../src/db');

const products = [
  { id: 1, name: 'Urban Street Low', brand: 'Langkah', category: 'Sneakers', price: 349000,
    description: 'Sneakers kasual untuk aktivitas harian dengan sol empuk dan bobot ringan. Cocok dipadukan dengan outfit apa pun.',
    sizes: [39, 40, 41, 42, 43], color: '#3B82F6', rating: 4.7, sold: 1250 },
  { id: 2, name: 'Cloud Runner 2', brand: 'Langkah', category: 'Running', price: 599000,
    description: 'Sepatu lari dengan bantalan responsif dan bahan mesh yang breathable. Nyaman untuk jarak jauh.',
    sizes: [40, 41, 42, 43, 44], color: '#14B8A6', rating: 4.8, sold: 870 },
  { id: 3, name: 'Oxford Classic Brown', brand: 'Gentari', category: 'Formal', price: 749000,
    description: 'Pantofel kulit sintetis premium untuk kantor dan acara resmi. Tampil rapi sepanjang hari.',
    sizes: [39, 40, 41, 42], color: '#9A5B2E', rating: 4.6, sold: 430 },
  { id: 4, name: 'Slide Comfort', brand: 'Santai', category: 'Sandal', price: 129000,
    description: 'Sandal selop anti-slip yang nyaman dipakai di rumah maupun saat bepergian.',
    sizes: [38, 39, 40, 41, 42, 43], color: '#F59E0B', rating: 4.5, sold: 2100 },
  { id: 5, name: 'High Top Canvas', brand: 'Gentari', category: 'Sneakers', price: 429000,
    description: 'Sneakers canvas model tinggi bergaya retro. Pilihan pas untuk casual look anak muda.',
    sizes: [38, 39, 40, 41, 42], color: '#EF4444', rating: 4.9, sold: 960 },
  { id: 6, name: 'Sprint Pro X', brand: 'Langkah', category: 'Running', price: 849000,
    description: 'Sepatu lari performa tinggi dengan plat karbon dan grip kuat untuk kecepatan maksimal.',
    sizes: [41, 42, 43, 44], color: '#8B5CF6', rating: 4.8, sold: 310 },
  { id: 7, name: 'Derby Hitam Mengkilap', brand: 'Gentari', category: 'Formal', price: 689000,
    description: 'Sepatu formal hitam dengan tampilan elegan, kuat, dan tahan lama.',
    sizes: [39, 40, 41, 42, 43], color: '#374151', rating: 4.7, sold: 520 },
  { id: 8, name: 'Sandal Gunung Trail', brand: 'Santai', category: 'Sandal', price: 219000,
    description: 'Sandal outdoor dengan strap adjustable, aman untuk jalur berbatu dan basah.',
    sizes: [39, 40, 41, 42, 43], color: '#10B981', rating: 4.4, sold: 640 },
];

async function main() {
  for (const p of products) {
    await pool.query(
      `INSERT INTO products (id, name, brand, category, price, description, sizes, color, rating, sold)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name, brand = EXCLUDED.brand, category = EXCLUDED.category,
         price = EXCLUDED.price, description = EXCLUDED.description, sizes = EXCLUDED.sizes,
         color = EXCLUDED.color, rating = EXCLUDED.rating, sold = EXCLUDED.sold`,
      [p.id, p.name, p.brand, p.category, p.price, p.description, p.sizes, p.color, p.rating, p.sold]
    );
  }
  // id diisi manual di atas, jadi sequence SERIAL harus disusulkan supaya
  // INSERT produk berikutnya tidak bentrok dengan id 1..8.
  await pool.query(
    `SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products))`
  );

  const hashed = await bcrypt.hash('123456', 10);
  await pool.query(
    `INSERT INTO users (nama, email, password, phone)
     VALUES ('Pengguna Demo', 'demo@tokosepatu.com', $1, '0812-3456-7890')
     ON CONFLICT (email) DO NOTHING`,
    [hashed]
  );

  console.log(`seed selesai: ${products.length} produk + akun demo (demo@tokosepatu.com / 123456)`);
}

main()
  .catch((err) => {
    console.error('seed gagal:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
