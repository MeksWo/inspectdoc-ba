<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/header-light.svg" />
  <img src="assets/header-dark.svg" alt="InspectDoc BA" width="100%" />
</picture>

<p align="center">
  <a href="#preview">Preview</a> &nbsp;·&nbsp;
  <a href="#alur-dokumen--arsip">Arsitektur</a> &nbsp;·&nbsp;
  <a href="#pengaturan-default">Pengaturan</a> &nbsp;·&nbsp;
  <a href="#deploy">Deploy</a>
</p>

Form digital **Berita Acara Inspeksi** fasilitas lapangan berbasis **Google Apps Script**, **Google Drive**, dan **Google Sheets**. Pada submit pertama, `Kode.gs` otomatis membuat folder arsip, subfolder foto, dan Spreadsheet log di Drive tanpa setup Sheet ID manual.

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>Generator PDF A4 2 Halaman</strong><br />
      Mencetak Berita Acara siap print dengan margin <code>1.2cm</code>, penanda status, format tahun terbilang Bahasa Indonesia, dan 3 blok tanda tangan.
    </td>
    <td width="50%" valign="top">
      <strong>3 Canvas Tanda Tangan</strong><br />
      Mendukung mouse dan layar sentuh untuk PIC Lokasi serta 2 Inspektor Lapangan, disematkan sebagai PNG ke dalam PDF.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Pemisahan Foto Dokumentasi</strong><br />
      Foto diperkecil ke JPEG <code>1200px</code> di folder <code>Foto Dokumentasi</code>, sementara metadata fotonya disimpan di deskripsi PDF agar file PDF tetap ringan.
    </td>
    <td width="50%" valign="top">
      <strong>Portal Arsip (<code>?page=arsip</code>)</strong><br />
      Ringkasan dokumen, pencarian dengan highlight kata kunci, filter tanggal/foto, tautan Drive, dan lightbox viewer dengan navigasi keyboard.
    </td>
  </tr>
</table>

## Preview

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="assets/preview-form.png" alt="InspectDoc Form Inspeksi" width="100%" /><br />
      <sub><strong>Form Inspeksi</strong> (<code>src/Form.html</code>)</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="assets/preview-arsip.png" alt="InspectDoc Portal Arsip" width="100%" /><br />
      <sub><strong>Portal Arsip &amp; Lightbox</strong> (<code>src/Arsip.html</code>)</sub>
    </td>
  </tr>
</table>

## Alur Dokumen & Arsip

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/flow-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/flow-light.svg" />
  <img src="assets/flow-dark.svg" alt="InspectDoc BA Document & Archive Pipeline" width="100%" />
</picture>

## Pengaturan Default

| Komponen | Pembuatan | Nilai Default | Keterangan |
| :--- | :--- | :--- | :--- |
| Folder arsip utama | Otomatis | `Arsip BA Inspeksi Lapangan` | Dibuat di Drive saat submit pertama |
| Subfolder foto | Otomatis | `Foto Dokumentasi` | Menyimpan foto hasil kompresi `1200px` |
| Spreadsheet log | Otomatis | `Database Log BA Inspeksi` | Tab `Log BA Inspeksi` untuk indeks 8 kolom |
| Kota default | Kode (`DEFAULT_CITY`) | `'Jakarta'` | Kota yang dicetak di bagian tanda tangan |

<details>
<summary><strong>Struktur File &amp; Data Contoh (Dummy)</strong></summary>

```text
inspectdoc-ba/
├── assets/
├── sample-data/
│   └── Log_BA_Inspeksi_Sample.csv  # Contoh indeks log 8 kolom (data dummy)
├── src/
│   ├── Kode.gs                     # Routing (?page=form/arsip), generator PDF & Drive DAO
│   ├── Form.html                   # Form checklist, 3 canvas tanda tangan & auto-draft
│   └── Arsip.html                  # Halaman arsip, filter & lightbox viewer
└── appsscript.json
```

</details>

## Deploy

1. Buka [script.google.com](https://script.google.com/), buat project baru, lalu salin seluruh file dari `src/` dan `appsscript.json` (atau pakai `clasp create --type webapp --rootDir src` lalu `clasp push`).
2. Jalankan fungsi inisialisasi sekali agar Google Workspace meminta izin akses Drive dan Sheets.
3. Deploy lewat **Deploy → New deployment → Web app**. Form berada di URL utama dan arsip di `?page=arsip`.

---

<p align="center">
  <sub><a href="LICENSE">MIT License</a> · <a href="https://github.com/MeksWo">github.com/MeksWo</a></sub>
</p>
