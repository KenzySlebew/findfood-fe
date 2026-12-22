# Saji.AI

Platform marketplace katering multi-vendor dan **AI Smart Planner** untuk mempermudah pemesanan konsumsi acara kantor, seminar, hajatan, hingga kebutuhan rutin di satu tempat.

## Masalah yang Ingin Diselesaikan

Memesan katering dalam jumlah besar di Indonesia biasanya masih mengandalkan chat manual ke banyak vendor sekaligus. Di sisi pembeli, menyusun kombinasi menu yang pas dengan anggaran dan preferensi tamu memakan waktu. Di sisi penjual (UMKM katering), membuat deskripsi katalog yang menarik, menghitung harga jual dari modal (HPP), dan merapikan stok bahan baku sering kali masih dikerjakan terpisah.

**Saji.AI** menyatukan keduanya lewat dua jalur transaksi (pesan langsung dari katalog maupun tender terbuka / RFQ) serta **Dual AI Engine**:

- **AI Smart Planner (untuk Client):** mengubah input total anggaran, jumlah porsi, jenis acara, dan preferensi diet menjadi draf spesifikasi menu siap tender dengan penguncian batas harga per porsi (*Budget Guard*).
- **AI Catalog Helper (untuk Vendor):** membantu menyusun deskripsi menu, estimasi harga jual dari HPP dan target margin, saran kemasan, serta kata kunci pencarian.

---

## Fitur Utama (MVP)

- **Autentikasi & Hak Akses Multi-Role:** registrasi dan login berbasis JWT dengan tiga peran (`CLIENT`, `VENDOR`, `SUPER_ADMIN`).
- **Verifikasi Toko Vendor:** pendaftaran toko berstatus `PENDING` hingga disetujui (`APPROVED`) oleh Super Admin sebelum tampil di katalog publik atau mengikuti tender.
- **Katalog Menu & Media:** pengelolaan menu per toko (CRUD, kategori, tags, ketersediaan, upload gambar via Multer) dan pencarian publik dengan filter kategori, harga, pengurutan, serta paginasi.
- **Dual AI Engine (Google Gemini):** terintegrasi dengan `@google/genai` (`gemini-2.5-flash`) menggunakan keluaran JSON terstruktur dan *Fallback Simulation Engine* otomatis ketika API key belum diisi atau kuota habis.
- **Tender (RFQ) & Bidding:** Client membuka tender dari draf AI, Vendor terverifikasi mengajukan/mengubah penawaran, dan pemilihan pemenang otomatis menerbitkan pesanan bertipe `TENDER` dalam transaksi database atomik.
- **Pemesanan & Pelacakan Status:** keranjang *single-vendor*, pesanan `REGULAR` dan `TENDER`, pembatalan saat `PENDING`, serta alur status oleh Vendor (`PENDING` -> `PROCESSING` -> `DELIVERY` dengan resi kurir -> `COMPLETED`).
- **Pembayaran & Webhook Gateway:** pembuatan sesi pembayaran (QRIS, Virtual Account/Transfer Bank, E-Wallet) dengan batas 24 jam dan endpoint webhook asinkron *(saat ini berjalan dalam mode simulator hingga kredensial produksi diaktifkan)*.
- **Inventaris & Resep Terisolasi:** pengelolaan bahan baku (`ingredients`) dan resep (`recipes`) yang terpisah penuh per `vendorId` (multi-tenant).
- **Rating, Ulasan & Monitoring Admin:** ulasan 1-5 untuk pesanan `COMPLETED` yang otomatis menghitung ulang rating Vendor, plus dashboard metrik platform untuk Super Admin.

---

## Tech Stack

**Backend (`src/`, `prisma/`)**
- Node.js, Express 5 (ESM), TypeScript
- Prisma ORM & PostgreSQL (Supabase)
- Google Gemini AI (`@google/genai`)
- Zod, JWT, bcrypt, Multer, Swagger UI (OpenAPI 3.0)

**Frontend (`frontend/`)**
- React 19, TypeScript, Vite 6, React Router 7
- Tailwind CSS v4 & `motion` (`motion/react`)
- Vitest untuk pengujian logika UI
- Tipografi editorial `Fraunces`, `DM Sans`, dan `Space Mono` pada Landing Page (`/`) dengan rotasi 7 menu Nusantara Senin sampai Minggu dan simulasi porsi & anggaran acara

---

## Struktur Repositori

```text
findfood-be/
├── prisma/                 # Skema database PostgreSQL (10 entitas) & migrasi
├── src/                    # REST API backend (routes, controllers, services, middlewares, docs)
├── frontend/               # Aplikasi web React + Vite
│   ├── public/images/plates/  # 10 aset piring stoneware top-down (Senin-Minggu & alur Cara Kerja)
│   └── src/
│       ├── components/landing/  # Komponen Landing Page editorial (/)
│       ├── pages/          # Halaman /, /katalog, /ai-planner, /dashboard, /tracking, /pricing, /admin
│       ├── styles/         # Token desain editorial (di-scope ke rute /)
│       └── utils/          # Logika murni & unit test Vitest
├── docs/superpowers/       # Dokumen desain (spec) dan rencana implementasi
├── PRD_ AI Smart Planner & Marketplace Katering.md
├── FRONTEND_PLANNING.md
└── progress.md
```

---

## Menjalankan Secara Lokal

### 1. Backend API

```powershell
# Install dependensi
npm install

# Siapkan file .env (minimal DATABASE_URL, DIRECT_URL, JWT_SECRET, PORT)
# Opsional: GEMINI_API_KEY & GEMINI_MODEL="gemini-2.5-flash"

# Sinkronkan Prisma client & skema database
npm run prisma:generate
npm run prisma:push

# Jalankan server development
npm run dev
```

- Health check: `GET http://localhost:5000/api/health`
- Dokumentasi API (Swagger UI): `http://localhost:5000/api/docs`

> Jika `GEMINI_API_KEY` belum dipasang, endpoint Dual AI tetap berjalan menggunakan *Fallback Simulation Engine*.

### 2. Frontend Web

```powershell
cd frontend
npm install
npm run dev
```

- Landing Page: `http://localhost:5173/` (otomatis membuka menu sesuai hari ini)
- Mode demo auto-cycle Hero: `http://localhost:5173/?reanimate=1`
- Unit test & build produksi:

```powershell
cd frontend
npm test
npm run build
```

---

## Rute Utama Frontend

| Rute | Keterangan |
| :--- | :--- |
| `/` | Landing Page editorial (Hero 7 menu Senin-Minggu, katalog mingguan, cara kerja scroll-glide, simulator porsi & anggaran) |
| `/katalog` | Eksplorasi katalog menu & filter |
| `/ai-planner` | AI Smart Planner Client & studio biaya Vendor (mendukung prefill pasif `?porsi=...&budget=...`) |
| `/dashboard` | Workspace Client dan Vendor |
| `/tracking` | Pelacakan status pesanan |
| `/pricing` | Pratinjau paket langganan *(masuk daftar Fase Lanjutan di PRD)* |
| `/admin` | Panel monitoring & verifikasi Super Admin |

---

## Roadmap Lanjutan (Di Luar MVP)

Sesuai [PRD v0.1](<./PRD_ AI Smart Planner & Marketplace Katering.md>), beberapa fitur besar sengaja dijadwalkan untuk tahap berikutnya:

- Sistem escrow penuh (konfirmasi selesai oleh Client, syarat `PAID` sebelum memasak, saldo Vendor, komisi platform, dan pencairan dana).
- Paket langganan katering mingguan dan bulanan terhubung ke backend.
- Pemotongan stok bahan baku otomatis dari resep (`recipe_ingredients`).
- Verifikasi serah-terima via kode OTP dan notifikasi WhatsApp otomatis.
- Migrasi penyimpanan media lokal (Multer) ke Object Storage (Supabase Storage / Cloudinary).
- Notifikasi real-time, keranjang lintas vendor, integrasi kurir instan, dan pengujian otomatis end-to-end (CI).


