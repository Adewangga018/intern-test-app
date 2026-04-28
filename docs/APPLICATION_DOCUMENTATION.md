# Dokumentasi Aplikasi Produksi Pupuk Organik Cair

## 1. Ringkasan

Dokumen ini menjelaskan implementasi aplikasi produksi pupuk organik cair yang dibangun untuk menjawab studi kasus pada soal ujian programmer. Aplikasi dibuat menggunakan Laravel 12 untuk backend, Inertia.js sebagai jembatan server-client, React untuk antarmuka, dan Tailwind CSS untuk styling.

Aplikasi ini mencakup pengelolaan master data, transaksi pembelian material, penerimaan barang, proses produksi, dan pelaporan HPP per botol. Selain memenuhi kebutuhan inti soal, aplikasi juga dilengkapi dengan autentikasi, dashboard, branding GCS, dan export laporan HPP ke format CSV serta Excel-compatible.

## 2. Ringkasan Soal

Studi kasus meminta aplikasi produksi pupuk organik cair dengan komponen berikut:

- Bahan baku:
  - Asam Humat: 0,5 gr per botol
  - TMX: 0,125 gr per botol
  - Damin Water: 0,5 liter per botol
- Bahan penolong:
  - Botol kemasan 1 liter: 1 pcs per botol
  - Stiker botol: 1 pcs per botol
  - Kardus: 0,083 pcs per botol
- Overhead per 1 liter produksi:
  - Listrik: Rp 87
  - Air: Rp 97
  - Tenaga kerja: Rp 3.000

Proses bisnis yang diminta meliputi:

- Purchase Order (PO)
- Good Receipt (GR)
- Produksi
- Reporting HPP per botol

## 3. Tujuan Implementasi

Tujuan utama aplikasi ini adalah:

- mencatat material dan overhead yang diperlukan untuk produksi,
- mengelola pembelian dan penerimaan material,
- mengurangi stok otomatis saat produksi,
- menghitung HPP per botol berdasarkan biaya material dan overhead,
- menyediakan laporan yang mudah dibaca dan dapat diexport.

## 4. Teknologi yang Digunakan

- Backend: Laravel 12
- Frontend: React + Inertia.js
- Styling: Tailwind CSS
- Database: MySQL / PostgreSQL
- Build tools: Vite
- Testing: PHPUnit + Laravel Feature Test

## 5. Struktur Folder Penting

- `app/Http/Controllers`
  - berisi logika master data, transaksi, dashboard, dan laporan
- `app/Models`
  - berisi model seperti Material, Product, PurchaseOrder, GoodReceipt, ProductionBatch, dan relasi turunannya
- `database/migrations`
  - berisi struktur tabel aplikasi
- `database/seeders/DatabaseSeeder.php`
  - berisi data awal sesuai konteks studi kasus
- `resources/js/pages`
  - berisi halaman React untuk dashboard, master data, transaksi, auth, dan laporan
- `routes/web.php`
  - mendefinisikan seluruh route utama aplikasi
- `docs/IMPLEMENTATION.md`
  - dokumentasi analisis implementasi awal

## 6. Modul Aplikasi

Modul yang tersedia saat ini:

- Dashboard
- Master data bahan baku
- Master data bahan penolong
- Master data produk
- Master data overhead
- Purchase Order
- Good Receipt
- Produksi
- Laporan HPP
- Export laporan HPP ke CSV
- Export laporan HPP ke Excel-compatible
- Autentikasi user

## 7. Desain Produk dan Komposisi

Implementasi akhir aplikasi menggunakan pendekatan bahwa setiap produk memiliki komposisi material dan overhead masing-masing. Dengan desain ini:

- satu produk dapat memiliki kombinasi bahan baku, bahan penolong, dan overhead sendiri,
- proses produksi tidak lagi mengambil semua material aktif secara global,
- perhitungan HPP menjadi lebih akurat untuk setiap produk.

Tabel pendukung yang digunakan:

- `product_materials`
- `product_overheads`

## 8. Alur Bisnis Aplikasi

Alur bisnis aplikasi berjalan sebagai berikut:

1. User menyiapkan master data material, overhead, dan produk.
2. User membuat Purchase Order untuk membeli material.
3. Supplier mengirim barang.
4. User mencatat Good Receipt berdasarkan PO.
5. Sistem menambah stok dari jumlah barang yang diterima baik.
6. User menjalankan proses produksi dengan memilih produk dan jumlah botol.
7. Sistem menghitung kebutuhan bahan, mengurangi stok, menghitung biaya material dan overhead, lalu menyimpan HPP.
8. User melihat laporan HPP dan dapat mengekspor hasilnya.

## 9. Flowchart Proses Bisnis

Flowchart berikut ditulis manual dalam format teks sebagai representasi proses:

```text
Mulai
  |
  v
Input Purchase Order
  |
  v
Validasi material dan kuantitas
  |
  v
Simpan PO
  |
  v
Barang datang?
  |-- Tidak --> Menunggu supplier
  |
  |-- Ya
        |
        v
      Input Good Receipt
        |
        v
      Barang sesuai PO?
        |-- Tidak sepenuhnya --> status partial / rejected
        |
        |-- Ya --> status accepted
        |
        v
      Tambah stok material
        |
        v
      Stok cukup untuk produksi?
        |-- Tidak --> produksi ditolak
        |
        |-- Ya
              |
              v
            Input batch produksi
              |
              v
            Hitung kebutuhan bahan produk
              |
              v
            Kurangi stok bahan
              |
              v
            Hitung biaya material + overhead
              |
              v
            Hitung HPP per botol
              |
              v
            Tampilkan laporan HPP
              |
              v
            Selesai
```

## 10. ERD Ringkas

Representasi hubungan antar entitas:

```text
products 1---N product_materials
materials 1---N product_materials
products 1---N product_overheads
overheads 1---N product_overheads
products 1---N production_batches
production_batches 1---N production_materials
production_batches 1---N production_overheads
materials 1---N purchase_order_lines
materials 1---N good_receipt_lines
materials 1---N production_materials
purchase_orders 1---N purchase_order_lines
purchase_orders 1---N good_receipts
purchase_order_lines 1---N good_receipt_lines
overheads 1---N production_overheads
```

Catatan desain:

- `materials` menjadi tabel induk untuk bahan baku dan bahan penolong dengan kolom `category`.
- `laporan_hpp` tidak dibuat sebagai tabel fisik karena nilai laporan dapat diturunkan dari data transaksi produksi.

## 11. Desain Database

Tabel utama yang digunakan:

- `materials`
- `products`
- `product_materials`
- `overheads`
- `product_overheads`
- `purchase_orders`
- `purchase_order_lines`
- `good_receipts`
- `good_receipt_lines`
- `production_batches`
- `production_materials`
- `production_overheads`
- `users`

Desain ini memisahkan data master, header transaksi, dan detail transaksi agar struktur tetap rapi, mudah diuji, dan mudah dikembangkan.

## 12. Normalisasi

Normalisasi database telah dipertimbangkan sampai 3NF:

- 1NF:
  - setiap kolom menyimpan nilai atomik
  - tidak ada repeating group di dalam satu kolom
- 2NF:
  - detail transaksi dipisah ke tabel line seperti `purchase_order_lines`, `good_receipt_lines`, dan `production_materials`
- 3NF:
  - data master seperti nama material, unit, dan tarif overhead tidak diduplikasi ke header transaksi
  - relasi antar data menggunakan foreign key

Trade-off yang digunakan:

- kolom `unit_cost`, `rate_per_liter`, dan `line_total` tetap disimpan pada transaksi agar histori biaya tidak berubah walaupun master berubah di masa depan
- ini menambah redundansi terkontrol, tetapi penting untuk audit dan konsistensi HPP historis

## 13. Implementasi CRUD

Master data yang sudah mendukung CRUD penuh:

- bahan baku
- bahan penolong
- produk
- overhead

Skenario penggunaan:

- user menambah bahan baku baru beserta satuan, harga, dan stok
- user mengubah biaya overhead saat tarif berubah
- user menambah produk baru dan menentukan komposisi material serta overhead produk tersebut
- user menonaktifkan produk lama tanpa menghapus histori

## 14. Implementasi Purchase Order

Halaman Purchase Order digunakan untuk membuat pesanan pembelian material. Pada tahap ini stok belum berubah. Informasi yang dicatat antara lain:

- nomor PO
- tanggal PO
- status
- catatan
- daftar line material
- kuantitas
- harga satuan

PO berfungsi sebagai dokumen acuan saat penerimaan barang di menu Good Receipt.

## 15. Implementasi Good Receipt

Good Receipt mencatat barang yang benar-benar datang dari supplier berdasarkan Purchase Order.

Logika penting:

- user memilih PO
- user mengisi jumlah datang dan jumlah diterima baik
- stok bertambah hanya dari jumlah diterima baik
- status GR dapat menjadi `accepted`, `partial`, atau `rejected`
- status PO ikut diperbarui menjadi `ordered`, `partially_received`, atau `received`

Perbaikan validasi yang diterapkan:

- line GR harus berasal dari PO yang dipilih
- GR tidak bisa disimpan bila seluruh kuantitas penerimaan bernilai 0

## 16. Implementasi Produksi

Produksi dilakukan dengan memilih produk dan jumlah botol yang akan dihasilkan.

Saat produksi disimpan, sistem akan:

- mengambil komposisi material dari produk terpilih
- menghitung kebutuhan bahan berdasarkan `usage_per_bottle`
- mengecek kecukupan stok
- menolak produksi bila stok tidak cukup
- mengurangi stok bahan setelah produksi berhasil
- menghitung total biaya material
- menghitung total biaya overhead
- menghitung total HPP per botol

## 17. Reporting HPP

Laporan HPP menampilkan biaya per batch produksi.

Formula yang digunakan:

```text
HPP per botol = (total biaya material + total biaya overhead) / jumlah botol produksi
```

Penjabaran:

- biaya material = jumlah pemakaian aktual x harga satuan material
- biaya overhead = total volume produksi x rate overhead per liter

Contoh format laporan:

```text
Batch    Produk                 Botol   Material Cost   Overhead Cost   Total Cost   HPP/Botol
PB-001   POC GCS 1 Liter        12      35.000          38.208          73.208       6.100,67
```

Fitur tambahan yang sudah tersedia:

- export CSV
- export Excel-compatible

## 18. Antarmuka dan Branding

Antarmuka aplikasi sudah disesuaikan agar tidak memakai tampilan default Laravel. Penyesuaian yang dilakukan:

- penggunaan palet warna hijau-amber-krem
- penggantian logo Laravel menjadi logo GCS
- penghapusan dark mode agar tema konsisten
- penyesuaian halaman welcome, login, register, forgot password, reset password, settings, dan halaman inti aplikasi

## 19. Konfigurasi Database

Contoh konfigurasi `.env`:

```env
APP_NAME="Intern Test App"
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gcs-intern-test
DB_USERNAME=root
DB_PASSWORD=
```

## 20. Cara Menjalankan Aplikasi

Langkah menjalankan aplikasi:

```bash
composer install
npm install
php artisan migrate --seed
composer run dev
```

Untuk build production frontend:

```bash
npm run build
```

## 21. Akun Default

Seeder menyediakan akun default:

- email: `test@example.com`
- password: `password`

## 22. Pengujian

Verifikasi yang sudah dijalankan pada aplikasi:

- `php artisan test`
- `npm run build`
- `npm run lint`
- `php artisan route:list`

Status verifikasi terakhir:

- seluruh test lulus
- export HPP lulus
- validasi Good Receipt lulus
- build frontend berhasil
- lint berhasil

## 23. Kelebihan Implementasi

- struktur modul jelas
- relasi produk terhadap material dan overhead lebih realistis
- stok otomatis berubah sesuai GR dan Produksi
- HPP dihitung otomatis
- laporan dapat diexport
- dokumentasi proyek tersedia

## 24. Batasan Saat Ini

- transaksi PO, GR, dan Produksi belum memiliki fitur edit dan delete
- laporan HPP belum memiliki filter periode
- belum ada otorisasi role yang berbeda per user
- flowchart dan ERD di dokumen ini masih disajikan dalam bentuk teks, bukan gambar diagram visual

## 25. Rekomendasi Pengembangan

- menambahkan edit/delete untuk transaksi
- menambahkan filter tanggal pada laporan HPP
- menambahkan notifikasi stok minimum
- menambahkan role seperti admin, gudang, dan produksi
- menambahkan visual diagram flowchart dan ERD ke versi dokumen final bila diperlukan untuk presentasi formal

## 26. Kesimpulan

Aplikasi ini telah memenuhi inti kebutuhan studi kasus ujian programmer, yaitu pengelolaan master data, proses PO, GR, Produksi, dan pelaporan HPP per botol dengan implementasi Laravel. Selain itu, aplikasi telah dikembangkan lebih lanjut agar usable untuk demo dan evaluasi teknis, termasuk perbaikan validasi transaksi, penyelarasan branding, dan fitur export laporan.
