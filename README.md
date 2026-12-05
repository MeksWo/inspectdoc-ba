<div align="center">
  <img src="assets/banner.svg" alt="InspectDoc BA Banner" width="100%" />
  <br /><br />
  <p>
    <img src="https://img.shields.io/badge/Platform-Google%20Apps%20Script-0f766e?style=for-the-badge" alt="Platform"/>
    <img src="https://img.shields.io/badge/Output-2--Page%20A4%20PDF-0284c7?style=for-the-badge" alt="PDF"/>
    <img src="https://img.shields.io/badge/Storage-Drive%20%2B%20Sheets-10b981?style=for-the-badge" alt="Drive"/>
    <img src="https://img.shields.io/badge/License-MIT-slate?style=for-the-badge" alt="License"/>
  </p>
  <p><strong>Digital Field Inspection Report Web App with Canvas E-Signatures, Auto 2-Page PDF &amp; Photo Archive</strong></p>
</div>

## Overview

**InspectDoc BA** streamlines facility and operational asset inspections from mobile form entry to print-ready **2-page A4 official PDF reports** (`Berita Acara`). Built with zero external infrastructure using **Google Apps Script**, it handles responsive desktop tables and mobile card accordions, Indonesian date-to-words conversion, 3-party HTML5 signature canvases, field photo uploads saved cleanly to Drive (keeping PDFs crisp and lightweight), and a searchable web archive with a full-screen lightbox gallery.

## Key Features

- **Zero-Config Drive & Sheets Provisioning:** Automatically creates its Drive folder, photo subfolder, and audit log Spreadsheet if running standalone.
- **2-Page Print-Ready A4 PDF Generator:** Renders exact print margins (`1.2cm`), circled pass/fail markers, multi-line dot alignment, and 3 signature blocks (Site PIC + 2 Field Inspectors) via HTML-to-PDF conversion.
- **Smart Separation of Photos & Official PDF:** Field photos are resized (`1200px` JPEG) in-browser and saved into `Foto Dokumentasi` in Drive, with photo metadata attached as JSON in the PDF file description — keeping generated PDFs lightweight while staying viewable in the Archive.
- **Indonesian Date-to-Words + Auto Draft:** Converts selected dates into Indonesian text (`Terbilang`) and auto-saves form progress to `localStorage`.
- **Searchable Archive (`?page=arsip`):** Displays KPI summary cards, search keyword highlighting, date-range & photo-presence filters, sorting, and a keyboard-navigable lightbox modal with `getPhotoBase64` fallback.

## Visual Previews

### Inspection Form (`src/Form.html`)
<div align="center">
  <img src="assets/preview-form.png" alt="InspectDoc Form Preview" width="92%" />
</div>

### Archive & Photo Gallery (`src/Arsip.html`)
<div align="center">
  <img src="assets/preview-arsip.png" alt="InspectDoc Archive Preview" width="92%" />
</div>

## Project Structure

```text
inspectdoc-ba/
├── assets/
│   ├── banner.svg          # Custom vector hero banner
│   ├── preview-form.png    # Form UI screenshot (dummy client data)
│   └── preview-arsip.png   # Archive UI screenshot (built-in demo data)
├── sample-data/
│   └── Log_BA_Inspeksi_Sample.csv
├── src/
│   ├── Kode.gs             # Routing, PDF template generator & Drive metadata DAO
│   ├── Form.html           # Checklist form, canvas signatures & photo compressor
│   └── Arsip.html          # Filterable archive dashboard & lightbox viewer
├── appsscript.json
├── .gitignore
├── LICENSE
└── README.md
```

## Configuration (`Script Properties`)

Configure the following keys under **Project Settings → Script Properties** in Google Apps Script (zero secrets are committed to this repository):

| Configuration | Mode | Default | Description |
| :--- | :--- | :--- | :--- |
| Drive Folder | Automatic | `Arsip BA Inspeksi Lapangan` | Auto-created in owner's Google Drive on first run |
| Photo Subfolder | Automatic | `Foto Dokumentasi` | Stores high-res field inspection photos linked via PDF metadata |
| Log Spreadsheet | Automatic | `Database Log BA Inspeksi` | Auto-created inside the archive folder (`Log BA Inspeksi` tab) |
| Default City | Code (`DEFAULT_CITY`) | `'Jakarta'` | Default city stamped on PDF signature blocks |

## Sample Data

- [`sample-data/Log_BA_Inspeksi_Sample.csv`](sample-data/Log_BA_Inspeksi_Sample.csv) — Synthetic 8-column archive log index

## Architecture

```mermaid
flowchart LR
    FRM["Form.html (Responsive Checklist + 3 Canvases)"] -->|"submitForm(payload)"| GAS["Kode.gs Controller"]
    GAS -->|"HTML -> A4 2-Page PDF (No Photos Inside)"| DRV["Google Drive PDF Archive"]
    GAS -->|"Compressed Photos + Public View Link"| PHO["Drive Photo Subfolder"]
    GAS -->|"Embed Photo Metadata JSON on PDF Desc"| DRV
    GAS -->|"Append Summary Row"| LOG["Log BA Spreadsheet"]
    ARS["Arsip.html (Stats + Lightbox)"] -->|"getArsipList / getPhotoBase64"| GAS
```

## Deployment Guide

### Option A — Google Apps Script Editor
1. Create a new Google Spreadsheet (optional for client-side tools) and note its ID/URL.
2. Open [script.google.com](https://script.google.com/) and create a **New Project**.
3. Copy the source files from `src/` into matching files (`Kode.gs` / `.html`) and replace `appsscript.json` if needed (View → Show manifest file).
4. Add required keys under **Project Settings → Script Properties**.
5. Run an initialization/check function once to authorize Google Workspace permissions.
6. Click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone* or organization users).

### Option B — Using `clasp` CLI
```bash
git clone https://github.com/MeksWo/inspectdoc-ba.git
cd inspectdoc-ba
npm install -g @google/clasp
clasp login
clasp create --type webapp --title "InspectDoc BA" --rootDir src
clasp push
clasp deploy
```

## Security & Privacy Notice

- This repository is a **clean, white-labeled portfolio template**.
- No real Spreadsheet IDs, API tokens, coordinates, staff records, or customer PII are stored in the codebase.
- All runtime secrets and environment settings live exclusively inside `PropertiesService.getScriptProperties()`.
- All datasets inside `sample-data/` are **100% synthetic** demo records.

## License

Released under the [MIT License](LICENSE) · Copyright © 2026 **Apmaus** ([github.com/MeksWo](https://github.com/MeksWo)).
