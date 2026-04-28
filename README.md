# Intern Test App

Aplikasi ini mengimplementasikan studi kasus produksi pupuk organik cair dengan Laravel 12, Inertia, React, dan Tailwind CSS.

## Fitur

- CRUD master data bahan baku, bahan penolong, produk, dan overhead
- Purchase Order untuk kebutuhan pembelian material
- Good Receipt dengan decision point jumlah datang vs jumlah diterima baik
- Produksi otomatis yang mengurangi stok dan menghitung HPP per botol
- Laporan HPP per batch produksi

## Struktur Singkat

- `app/Http/Controllers`: logika CRUD, transaksi, dashboard, dan reporting
- `app/Models`: model domain produksi dan relasinya
- `database/migrations`: struktur database ter-normalisasi sampai 3NF
- `database/seeders/DatabaseSeeder.php`: data awal sesuai angka pada soal
- `resources/js/pages`: halaman Inertia untuk master data, transaksi, dan laporan

## Konfigurasi Database

Atur file `.env` sesuai database pilihan Anda. Aplikasi ini kompatibel dengan MySQL dan PostgreSQL, misalnya:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=intern_test_app
DB_USERNAME=root
DB_PASSWORD=
```

## Cara Menjalankan

```bash
composer install
npm install
php artisan migrate --seed
composer run dev
```

Login default hasil seeder:

- email: `test@example.com`
- password: `password`

## Flowchart dan ERD

Dokumentasi analisis untuk flowchart, ERD, desain tabel, normalisasi, dan logika HPP tersedia di [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md).
