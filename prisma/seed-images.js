// Memasukkan foto produk dari folder api-sepatu/images ke database Neon
// (kolom BYTEA di tabel products). Nama file = id produk, contoh: 1.jpg,
// 2.png, 3.webp. Aman dijalankan berulang kali: `npm run seed:images`
const fs = require('fs');
const path = require('path');
const pool = require('../src/db');

const dir = path.join(__dirname, '..', 'images');
const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};
const MAX_BYTES = 1024 * 1024; // 1 MB per foto, menjaga kuota database Neon

async function main() {
  if (!fs.existsSync(dir)) {
    console.log('folder images/ tidak ditemukan');
    return;
  }

  let done = 0;
  for (const file of fs.readdirSync(dir)) {
    const ext = path.extname(file).toLowerCase();
    if (!MIME[ext]) continue; // lewati file lain (mis. petunjuk .txt)

    const id = Number(path.basename(file, path.extname(file)));
    if (!Number.isInteger(id) || id <= 0) {
      console.log(`lewati ${file}: nama file harus berupa id produk, contoh 1.jpg`);
      continue;
    }

    const data = fs.readFileSync(path.join(dir, file));
    if (data.length > MAX_BYTES) {
      console.log(`lewati ${file}: ${(data.length / 1024).toFixed(0)} KB, maksimal 1024 KB (perkecil dulu)`);
      continue;
    }

    const { rowCount } = await pool.query(
      'UPDATE products SET image = $1, image_mime = $2, image_updated_at = NOW() WHERE id = $3',
      [data, MIME[ext], id]
    );
    if (rowCount === 0) {
      console.log(`lewati ${file}: produk dengan id ${id} tidak ada`);
    } else {
      console.log(`ok ${file} -> produk ${id} (${(data.length / 1024).toFixed(0)} KB)`);
      done++;
    }
  }
  console.log(`selesai: ${done} foto tersimpan di database`);
}

main()
  .catch((err) => {
    console.error('gagal:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
