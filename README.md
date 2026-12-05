# InspectDoc BA

Form digital **Berita Acara Inspeksi** fasilitas lapangan di atas **Google Apps Script**, **Google Drive**, dan **Google Sheets**. Pengisian checklist, pengukuran, foto dokumentasi, dan 3 tanda tangan langsung menghasilkan dokumen PDF A4 2 halaman beserta halaman arsip.

Pada submit pertama, `Kode.gs` otomatis membuat folder arsip, subfolder foto, dan Spreadsheet log di Google Drive tanpa perlu mengatur Sheet ID secara manual.

## Preview

**Form Inspeksi (`src/Form.html`)**

![InspectDoc Form](assets/preview-form.png)

**Portal Arsip & Lightbox (`src/Arsip.html` / `?page=arsip`)**

![InspectDoc Arsip](assets/preview-arsip.png)

## Cara Kerja

- **PDF A4 2 halaman:** mencetak dokumen Berita Acara siap cetak dengan margin `1.2cm`, penanda status, format tanggal/tahun terbilang Bahasa Indonesia, dan 3 blok tanda tangan.
- **3 canvas tanda tangan:** mendukung mouse dan layar sentuh untuk PIC Lokasi serta 2 Inspektor Lapangan, disematkan sebagai PNG ke dalam PDF.
- **Penyimpanan foto terpisah:** foto dokumentasi diperkecil ke JPEG `1200px` di subfolder `Foto Dokumentasi`, sementara metadata fotonya disimpan sebagai JSON di deskripsi file PDF agar ukuran PDF tetap ringan.
- **Arsip `?page=arsip`:** ringkasan jumlah dokumen, pencarian dengan highlight kata kunci, filter tanggal/foto, tautan langsung ke Drive, dan tampilan lightbox dengan navigasi keyboard.

## Pengaturan Default

| Komponen | Pembuatan | Nilai Default | Keterangan |
| :--- | :--- | :--- | :--- |
| Folder arsip utama | Otomatis | `Arsip BA Inspeksi Lapangan` | Dibuat di Drive saat submit pertama |
| Subfolder foto | Otomatis | `Foto Dokumentasi` | Menyimpan foto hasil kompresi `1200px` |
| Spreadsheet log | Otomatis | `Database Log BA Inspeksi` | Tab `Log BA Inspeksi` untuk indeks 8 kolom |
| Kota default | Kode (`DEFAULT_CITY`) | `'Jakarta'` | Kota yang dicetak di bagian tanda tangan |

## Struktur File

```text
inspectdoc-ba/
├── assets/
│   ├── preview-form.png
│   └── preview-arsip.png
├── sample-data/
│   └── Log_BA_Inspeksi_Sample.csv  # Contoh indeks log 8 kolom (data dummy)
├── src/
│   ├── Kode.gs                     # Routing (?page=form/arsip), generator PDF & Drive DAO
│   ├── Form.html                   # Form checklist, 3 canvas tanda tangan & auto-draft
│   └── Arsip.html                  # Halaman arsip, filter & lightbox viewer
└── appsscript.json
```

## Deploy

1. Buka [script.google.com](https://script.google.com/), buat project baru, lalu salin seluruh file dari `src/` dan `appsscript.json` (atau pakai `clasp create --type webapp --rootDir src` lalu `clasp push`).
2. Jalankan fungsi inisialisasi sekali agar Google Workspace meminta izin akses Drive dan Sheets.
3. Deploy lewat **Deploy → New deployment → Web app**. Akses form di URL utama dan arsip di `?page=arsip`.

## License

[MIT](LICENSE)
