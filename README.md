# Entropy-TOPSIS Calculator

Aplikasi web untuk menghitung bobot kriteria menggunakan metode **Entropy** dan menentukan peringkat alternatif menggunakan **TOPSIS**. Aplikasi berjalan di browser dan tidak memerlukan server backend.

## Persyaratan

- [Bun](https://bun.sh/) (disarankan; repositori menyediakan `bun.lock`), atau Node.js dan npm.
- Browser modern.

## Menjalankan di komputer lokal

1. Buka terminal di folder proyek.
2. Pasang dependensi:

   ```powershell
   bun install
   ```

   Jika menggunakan npm:

   ```powershell
   npm install
   ```

3. Jalankan server pengembangan:

   ```powershell
   bun run dev
   ```

   Atau dengan npm:

   ```powershell
   npm run dev
   ```

4. Buka alamat berikut di browser:

   [http://localhost:3000](http://localhost:3000)

Server akan memuat ulang aplikasi ketika file sumber diubah. Untuk menghentikannya, tekan `Ctrl+C` pada terminal.

## Menggunakan aplikasi

1. Buka **Input Data** untuk mengubah nama dataset, alternatif, kriteria, dan nilai matriks. Tombol **Muat Dataset Contoh** dapat digunakan untuk mencoba aplikasi.
2. Tentukan tipe setiap kriteria:
   - **Benefit** jika nilai yang lebih besar lebih baik.
   - **Cost** jika nilai yang lebih kecil lebih baik.
3. Isi nilai numerik positif (`> 0`) untuk setiap kombinasi alternatif dan kriteria. Perhitungan membutuhkan minimal dua alternatif dan satu kriteria.
4. Pilih **Hitung Entropy & TOPSIS**, lalu tinjau bobot di halaman **Entropy**, proses perhitungan di **TOPSIS**, dan hasil peringkat di **Results**.
5. Dari halaman hasil, gunakan **Ekspor Excel** untuk mengunduh laporan `.xlsx`, atau **Ekspor PDF** untuk membuka dialog cetak browser dan menyimpan hasil sebagai PDF.

Data dan pilihan tema disimpan di penyimpanan lokal browser yang sedang digunakan. Data tidak disimpan ke server.

## Impor CSV atau Excel

Gunakan tombol **Impor CSV / Excel** di halaman Input Data. Format tabel yang didukung:

| Alternatif / Kriteria | Throughput | Latensi |
| --- | ---: | ---: |
| Tipe | Benefit | Cost |
| Node A | 12.5 | 18 |
| Node B | 18.0 | 32 |

- Kolom pertama berisi nama alternatif; kolom berikutnya berisi kriteria.
- Baris `Tipe` opsional. Tipe dapat ditulis `Benefit`/`Cost` atau `Max`/`Min`. Jika tidak disediakan, aplikasi mencoba mengenali kriteria `Cost` dari nama kolom seperti `biaya`, `harga`, atau `latensi`; kriteria lainnya dianggap `Benefit`.
- Minimal harus ada dua baris alternatif dan satu kriteria. Nilai matriks harus berupa angka positif.
- Format yang dapat diimpor: `.csv`, `.xlsx`, dan `.xls`. Untuk Excel, aplikasi membaca sheet pertama.

## Perintah pengembangan

| Perintah | Kegunaan |
| --- | --- |
| `bun run dev` | Menjalankan server pengembangan di port 3000 |
| `bun run lint` | Memeriksa tipe TypeScript |
| `bun run build` | Membuat build produksi di folder `dist` |
| `bun run preview` | Menjalankan pratinjau build produksi |

Perintah yang sama dapat dijalankan dengan `npm run` jika dependensi dipasang menggunakan npm.
