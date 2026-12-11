# API Toko Sepatu (Express + Neon PostgreSQL)

Semua data aplikasi sekarang tersimpan di database Neon: akun, produk,
favorit, dan keranjang. Tidak ada lagi data dummy di aplikasi Flutter.

## Menjalankan

```bash
npm install
npm run migrate     # membuat tabel di Neon (prisma migrate deploy)
npm run seed        # mengisi 8 produk + akun demo (aman diulang)
npm run dev         # server di http://localhost:8080
```

Akun demo hasil seed: `demo@tokosepatu.com` / `123456`
(tombol "Isi akun demo" di halaman Login memakai akun ini).

## Tabel

| Tabel        | Isi                                                        |
|--------------|------------------------------------------------------------|
| `users`      | nama, email (unik), password (bcrypt), phone               |
| `products`   | nama, brand, kategori, harga, deskripsi, ukuran[], warna   |
| `favorites`  | (user_id, product_id) — produk yang dihati                 |
| `cart_items` | user_id, product_id, size, qty — unik per (user,produk,size) |

## Endpoint

Semua selain register/login memakai header `Authorization: Bearer <token>`.
Format sukses `{ "data": ... }`, gagal `{ "error": { "message", "code" } }`.

| Method | Path                       | Keterangan                                              |
|--------|----------------------------|---------------------------------------------------------|
| POST   | `/api/auth/register`       | `{ nama, email, password, phone? }`                     |
| POST   | `/api/auth/login`          | `{ email, password }` → `{ token, user }`               |
| GET    | `/api/profile`             | data akun                                               |
| GET    | `/api/profile/stats`       | `{ keranjang, favorit, hari_bergabung }`                |
| PUT    | `/api/profile`             | `{ nama, email, phone? }`                               |
| PUT    | `/api/profile/password`    | `{ password_lama, password_baru }`                      |
| GET    | `/api/products`            | daftar produk + `is_favorite`; opsional `?category=&q=` |
| GET    | `/api/products/:id`        | detail produk                                           |
| PUT    | `/api/favorites/:productId`    | tambah favorit (idempotent)                         |
| DELETE | `/api/favorites/:productId`    | hapus favorit                                       |
| GET    | `/api/cart`                | `{ items, total_qty, total_harga }`                     |
| POST   | `/api/cart`                | `{ product_id, size, qty? }` → keranjang terbaru        |
| DELETE | `/api/cart/:id`            | hapus item keranjang                                    |

Catatan: login dibatasi 5 percobaan/menit per IP (rate limit).
