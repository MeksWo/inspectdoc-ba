<div align="center">
  <img src="assets/banner.svg" alt="InspectDoc BA Banner" width="100%" />
  <br /><br />
  <p>
    <img src="https://img.shields.io/badge/Google%20Apps%20Script-0f766e?style=for-the-badge&logo=google&logoColor=white" alt="Apps Script"/>
    <img src="https://img.shields.io/badge/Google%20Drive-10b981?style=for-the-badge&logo=googledrive&logoColor=white" alt="Drive"/>
    <img src="https://img.shields.io/badge/PDF-2--Page%20A4%20Engine-0284c7?style=for-the-badge" alt="A4 PDF"/>
    <img src="https://img.shields.io/github/v/release/MeksWo/inspectdoc-ba?style=for-the-badge&color=34d399&label=Release" alt="Release"/>
    <img src="https://img.shields.io/github/license/MeksWo/inspectdoc-ba?style=for-the-badge&color=475569&label=License" alt="License"/>
  </p>
  <p><strong>Digital Facility Inspection Form with 3-Party Canvas Signatures, Auto 2-Page A4 PDF &amp; Lightbox Archive</strong></p>
</div>

<p align="center">
  [Overview](#overview) &nbsp;&bull;&nbsp;
  [Features](#key-features) &nbsp;&bull;&nbsp;
  [Preview](#visual-preview) &nbsp;&bull;&nbsp;
  [Architecture](#architecture) &nbsp;&bull;&nbsp;
  [Configuration](#configuration) &nbsp;&bull;&nbsp;
  [Deployment](#deployment-guide) &nbsp;&bull;&nbsp;
  [More Projects](#more-projects)
</p>

---

## Overview

**InspectDoc BA** digitizes end-to-end operational facility audits (`Berita Acara Inspeksi`) using **Google Apps Script**, **Google Drive**, and **Google Sheets** with zero third-party hosting required. Engineers complete responsive inspection tables and environmental measurements, collect 3 touch signatures, attach field photos, and immediately generate a standardized 2-page A4 official PDF backed by a searchable archive gallery.

> [!TIP]
> **Zero-Setup Provisioning:** On first deployment, `Kode.gs` automatically creates the archive folder, photo subfolder, and audit Spreadsheet in your Drive—no manual Sheet ID setup required.

## Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h4>📄 Automated 2-Page A4 PDF</h4>
      <p>Generates print-ready `Berita Acara` documents with exact `1.2cm` page margins, circled status markers, dot-aligned measurements, Indonesian year text (*Terbilang*), and 3 signature blocks.</p>
    </td>
    <td width="50%" valign="top">
      <h4>✍️ 3x HTML5 Signature Canvases</h4>
      <p>Smooth mouse and touch signature pads for **Site PIC** and **2 Field Inspectors**, embedded crisply as PNG data URIs inside the official report.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h4>🖼️ Smart Drive Photo Separation</h4>
      <p>Compresses uploaded inspection photos to `1200px` JPEG into `Foto Dokumentasi` while storing lightweight photo metadata JSON on the PDF file description so PDFs stay crisp and fast.</p>
    </td>
    <td width="50%" valign="top">
      <h4>🔍 Lightbox Archive (`?page=arsip`)</h4>
      <p>Filterable archive portal with KPI cards, keyword search highlighting, date/photo filters, direct Drive links, and keyboard-navigable lightbox modal with Base64 fallback.</p>
    </td>
  </tr>
</table>

## Visual Preview

<div align="center">
  <p><strong>1. Responsive Inspection Form &amp; Auto-Date Calculator (<code>src/Form.html</code>)</strong></p>
  <img src="assets/preview-form.png" alt="InspectDoc Form Studio Preview" width="95%" />
  <br /><br />
  <p><strong>2. Searchable Archive Portal &amp; Lightbox Viewer (<code>src/Arsip.html</code>)</strong></p>
  <img src="assets/preview-arsip.png" alt="InspectDoc Archive Studio Preview" width="95%" />
</div>

## Architecture

```mermaid
flowchart LR
    classDef ui fill:#064e3b,stroke:#38bdf8,color:#f8fafc,stroke-width:1.5px;
    classDef gas fill:#0f172a,stroke:#34d399,color:#f8fafc,stroke-width:1.5px;
    classDef store fill:#1e293b,stroke:#22d3ee,color:#ecfeff,stroke-width:1.5px;

    FRM["Form.html (Checklists + 3 Canvases + Draft)"]:::ui -->|"submitForm(payload)"| GAS["Kode.gs Controller"]:::gas
    GAS -->|"HTML -> 2-Page A4 PDF"| PDF["Google Drive PDF Folder"]:::store
    GAS -->|"Resized Field Photos"| PHO["Drive Photo Subfolder"]:::store
    GAS -->|"Log Row + Links"| LOG["Log BA Spreadsheet"]:::store
    ARS["Arsip.html (KPI + Lightbox)"]:::ui -->|"getArsipList / getPhotoBase64"| GAS
```

## Configuration

Configure the following keys under **Project Settings → Script Properties** in Google Apps Script (zero secrets or credentials are committed to this repository):

| Configuration | Provisioning | Default Value | Description |
| :--- | :---: | :--- | :--- |
| Root Drive Folder | Auto | `Arsip BA Inspeksi Lapangan` | Auto-created in Drive on first submission |
| Photo Subfolder | Auto | `Foto Dokumentasi` | Holds resized field photos linked via PDF description JSON |
| Log Spreadsheet | Auto | `Database Log BA Inspeksi` | Auto-created audit log spreadsheet (`Log BA Inspeksi` tab) |
| Default City | Code (`DEFAULT_CITY`) | `'Jakarta'` | Default city stamped in document signature headers |

## Project Files & Sample Data

<details>
<summary><strong>Project Directory Structure</strong></summary>

```text
inspectdoc-ba/
├── assets/
│   ├── banner.svg          # Animated dark-glassmorphism hero banner
│   ├── preview-form.png    # Studio browser mockup: inspection form
│   └── preview-arsip.png   # Studio browser mockup: archive & lightbox UI
├── sample-data/
│   └── Log_BA_Inspeksi_Sample.csv
├── src/
│   ├── Kode.gs             # Routing (?page=form/arsip), PDF generator & Drive DAO
│   ├── Form.html           # Checklist wizard, 3x signature canvases & auto-draft
│   └── Arsip.html          # Stats dashboard, filters & full-screen lightbox viewer
├── appsscript.json
├── .gitignore
├── LICENSE
└── README.md
```

</details>

<details>
<summary><strong>Sample Data Preview (100% Synthetic)</strong></summary>

- [`sample-data/Log_BA_Inspeksi_Sample.csv`](sample-data/Log_BA_Inspeksi_Sample.csv) — Synthetic 8-column inspection index written automatically after every generated report

| Timestamp | Nama Lokasi | ID Kontrak | Kategori Layanan | Kota | Jumlah Foto |
| :--- | :--- | :--- | :--- | :---: | :---: |
| `2026-12-01 09:30:00` | PT Nusantara Logistik | `LOC-JKT-042` | Enterprise Managed Facility | Jakarta | `2` |
| `2026-12-02 14:15:00` | Gedung Sentra Graha | `LOC-BDG-019` | Standard Facility Audit | Bandung | `0` |
| `2026-12-03 11:05:00` | Gudang Distribusi Barat | `LOC-SBY-008` | Cold Storage Audit | Surabaya | `1` |

</details>

## Deployment Guide

<details>
<summary><strong>Option A — Google Apps Script Editor (No CLI Required)</strong></summary>

1. Create a new Google Spreadsheet (optional for purely client-side apps) and copy its Sheet ID / URL.
2. Open [script.google.com](https://script.google.com/) and create a **New Project**.
3. Copy the source files from `src/` into matching files (`Kode.gs` / `.html`), and replace `appsscript.json` if needed (*Project Settings → Show "appsscript.json" manifest file*).
4. Add required runtime configuration keys under **Project Settings → Script Properties**.
5. Run an initialization check function once to grant Google Workspace permissions.
6. Click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone* or organization users).

</details>

<details>
<summary><strong>Option B — Deploying via <code>clasp</code> CLI</strong></summary>

```bash
git clone https://github.com/MeksWo/inspectdoc-ba.git
cd inspectdoc-ba
npm install -g @google/clasp
clasp login
clasp create --type webapp --title "InspectDoc BA" --rootDir src
clasp push
clasp deploy
```

</details>

> [!NOTE]
> **Security & Privacy Guarantee:** Every repository in this portfolio is a sanitized, white-labeled open-source template containing **zero** internal company names, production Spreadsheet IDs, private tokens, employee records, or PII. All `sample-data/` datasets are 100% synthetic.

## More Projects

Part of the **Operations & Automation Portfolio** engineered by **[Apmaus](https://github.com/MeksWo)**:

| Repository | Overview | Core Stack |
| :--- | :--- | :--- |
| [**AttendGeo**](https://github.com/MeksWo/attendgeo) | Geofenced attendance portal with live selfie capture & fail-closed RBAC | `Apps Script · Haversine · Tailwind` |
| [**OpsGuard Monitor**](https://github.com/MeksWo/opsguard-monitor) | 19-column operational incident logbook, downtime analytics & GIS map | `Apps Script · Chart.js · Leaflet` |
| **InspectDoc BA** *(Current)* | Facility inspection checklists, 3x canvas signatures & 2-page A4 PDF engine | `Apps Script · Drive · A4 PDF` |
| [**SheetPulse Analytics**](https://github.com/MeksWo/sheetpulse-analytics) | 100% browser-side Excel/CSV classification & automatic kit BOM calculator | `SheetJS · Chart.js · Vanilla JS` |
| [**WA Ops Bot Suite**](https://github.com/MeksWo/wa-ops-bot-suite) | Modular WhatsApp webhook router (Order lookup, Incident recap & Shift roster) | `Apps Script · Fonnte · NLP` |

---

<div align="center">
  <sub>Released under the <a href="LICENSE">MIT License</a> &middot; Engineered by <a href="https://github.com/MeksWo"><strong>Apmaus</strong></a></sub>
</div>
