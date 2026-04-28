# Dokumentasi Implementasi

## Flowchart Proses Bisnis

Flowchart berikut ditulis manual sebagai rancangan alur proses:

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
        |-- Tidak sepenuhnya --> status partial / rejected, update qty diterima baik
        |
        |-- Ya --> status accepted
        |
        v
      Tambah stok material
        |
        v
      Stok cukup untuk produksi?
        |-- Tidak --> hentikan proses produksi
        |
        |-- Ya
              |
              v
            Input batch produksi
              |
              v
            Hitung kebutuhan bahan standar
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

## ERD Ringkas

```text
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

- `materials` dipakai sebagai tabel induk untuk bahan baku dan bahan penolong dengan kolom `category`.
- `production_batches` menjadi sumber utama laporan HPP.
- Entitas `laporan_hpp` tidak dibuat sebagai tabel fisik karena nilainya berasal dari data transaksi produksi yang sudah tersimpan dan dapat dihitung ulang tanpa duplikasi data.

## Desain Database

### Tabel inti

- `materials`
  - `id` bigint PK
  - `code` varchar unique
  - `name` varchar
  - `category` enum(`raw`, `support`)
  - `unit` varchar
  - `standard_usage_per_bottle` decimal(12,4)
  - `unit_cost` decimal(12,2)
  - `stock_quantity` decimal(12,4)
  - `minimum_stock` decimal(12,4)
  - `is_active` boolean
  - `notes` text nullable

- `products`
  - `id` bigint PK
  - `code` varchar unique
  - `name` varchar
  - `bottle_volume_liters` decimal(8,3)
  - `is_active` boolean
  - `description` text nullable

- `overheads`
  - `id` bigint PK
  - `name` varchar unique
  - `cost_per_liter` decimal(12,2)
  - `is_active` boolean
  - `description` text nullable

- `purchase_orders`
  - `id` bigint PK
  - `number` varchar unique
  - `order_date` date
  - `status` enum
  - `notes` text nullable

- `purchase_order_lines`
  - `id` bigint PK
  - `purchase_order_id` bigint FK
  - `material_id` bigint FK
  - `quantity` decimal(12,4)
  - `received_quantity` decimal(12,4)
  - `unit_price` decimal(12,2)
  - `line_total` decimal(12,2)

- `good_receipts`
  - `id` bigint PK
  - `number` varchar unique
  - `purchase_order_id` bigint FK nullable
  - `receipt_date` date
  - `status` enum(`accepted`, `partial`, `rejected`)
  - `notes` text nullable

- `good_receipt_lines`
  - `id` bigint PK
  - `good_receipt_id` bigint FK
  - `purchase_order_line_id` bigint FK nullable
  - `material_id` bigint FK
  - `ordered_quantity` decimal(12,4)
  - `received_quantity` decimal(12,4)
  - `accepted_quantity` decimal(12,4)
  - `unit_price` decimal(12,2)
  - `line_total` decimal(12,2)

- `production_batches`
  - `id` bigint PK
  - `batch_number` varchar unique
  - `product_id` bigint FK
  - `production_date` date
  - `bottle_quantity` int
  - `total_volume_liters` decimal(12,3)
  - `total_material_cost` decimal(12,2)
  - `total_overhead_cost` decimal(12,2)
  - `total_cost` decimal(12,2)
  - `hpp_per_bottle` decimal(12,2)
  - `notes` text nullable

- `production_materials`
  - `id` bigint PK
  - `production_batch_id` bigint FK
  - `material_id` bigint FK
  - `category` enum
  - `planned_quantity` decimal(12,4)
  - `used_quantity` decimal(12,4)
  - `unit_cost` decimal(12,2)
  - `line_total` decimal(12,2)

- `production_overheads`
  - `id` bigint PK
  - `production_batch_id` bigint FK
  - `overhead_id` bigint FK
  - `rate_per_liter` decimal(12,2)
  - `total_cost` decimal(12,2)

## Normalisasi

- 1NF: setiap kolom menyimpan nilai atomik, tidak ada repeating group.
- 2NF: atribut detail transaksi dipisah ke tabel line seperti `purchase_order_lines`, `good_receipt_lines`, dan `production_materials`.
- 3NF: atribut master seperti nama material, satuan, dan tarif overhead tidak diduplikasi ke header transaksi; relasi memakai foreign key.

Trade-off:

- Kolom `unit_cost` dan `line_total` tetap disimpan pada detail transaksi untuk menjaga histori biaya saat harga master berubah.
- Ini menambah redundansi terkontrol, tetapi sangat membantu audit costing dan konsistensi laporan HPP historis.

## Skenario CRUD

- User menambah bahan baku baru dengan kode, satuan, standar pemakaian per botol, harga, dan stok awal.
- User mengubah harga overhead saat tarif listrik atau tenaga kerja berubah.
- User menonaktifkan produk lama tanpa menghapus histori produksi.

## Logika Reporting HPP

Formula:

```text
HPP per botol = (total biaya material + total biaya overhead) / jumlah botol produksi
```

Komponen biaya:

- Biaya material = jumlah pemakaian aktual per material x harga satuan material
- Biaya overhead = total liter produksi x tarif overhead per liter

Contoh format laporan:

```text
Batch    Produk                     Botol   Material Cost   Overhead Cost   Total Cost   HPP/Botol
PB-001   Pupuk Organik Cair 1L      12      35.000          38.208          73.208       6.100,67
```
