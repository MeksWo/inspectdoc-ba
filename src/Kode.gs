/**
 * Kode.gs - InspectDoc BA (Digital Facility & Operational Inspection Report)
 * Built by Apmaus (https://github.com/MeksWo)
 */

/**
 * doGet - Routes to different pages based on ?page= parameter
 */
function doGet(e) {
  const DEFAULT_CITY = 'Jakarta';
  const page = (e && e.parameter && e.parameter.page) || 'form';
  
  if (page === 'arsip') {
    const html = HtmlService.createHtmlOutputFromFile('Arsip');
    html.setTitle('Arsip BA Inspeksi Lapangan')
      .setSandboxMode(HtmlService.SandboxMode.IFRAME)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
    return html;
  }
  
  const html = HtmlService.createHtmlOutputFromFile('Form');
  html.setTitle('InspectDoc BA • Formulir Inspeksi Fasilitas')
    .setSandboxMode(HtmlService.SandboxMode.IFRAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  return html;
}

/**
 * submitForm - Orchestrates document generation, photo saving, and logging
 */
function submitForm(formData) {
  try {
    // 1. Generate PDF document (TIDAK menyertakan foto di PDF sesuai permintaan)
    const docInfo = generateDocument(formData);
    
    // 2. Simpan foto-foto dokumentasi ke Google Drive (hanya untuk arsip)
    let savedPhotos = [];
    if (formData.fotos && Array.isArray(formData.fotos) && formData.fotos.length > 0) {
      savedPhotos = savePhotosToDrive(formData.fotos, docInfo.file, formData);
    }
    
    // 3. Simpan metadata foto ke description file PDF agar dapat dibaca di Arsip
    if (docInfo.file) {
      try {
        const metadata = {
          namaPerusahaan: formData.namaPerusahaan || formData.namaPic || '',
          idLokasi: formData.idLokasi || '',
          tanggal: `${formData.tanggal || ''} ${formData.bulan || ''} ${formData.tahun || ''}`.trim(),
          photos: savedPhotos
        };
        docInfo.file.setDescription(JSON.stringify(metadata));
      } catch (errDesc) {
        Logger.log("Gagal set description: " + errDesc.toString());
      }
    }

    // 4. Catat ke Spreadsheet log
    logToSpreadsheet(formData, docInfo.url, savedPhotos);
    
    return { 
      success: true, 
      docUrl: docInfo.url, 
      base64: docInfo.base64, 
      docName: docInfo.name,
      photoCount: savedPhotos.length
    };
  } catch (e) {
    Logger.log("Error in submitForm: " + e.toString());
    return { success: false, error: e.toString() };
  }
}

/**
 * savePhotosToDrive - Menyimpan file foto ke subfolder 'Foto Dokumentasi' di Google Drive
 */
function savePhotosToDrive(fotos, pdfFile, formData) {
  const mainFolder = getOrCreateFolder();
  const photoFolder = getOrCreatePhotoFolder(mainFolder);
  const namaLabel = (formData.namaPerusahaan || formData.namaPic || 'Klien').replace(/[/\\?%*:|"<>]/g, '-');
  const tanggalLabel = `${formData.tanggal || ''}-${formData.bulan || ''}-${formData.tahun || ''}`.replace(/\s+/g, '_');
  
  const savedList = [];
  
  fotos.forEach((item, idx) => {
    try {
      if (!item || !item.data) return;
      
      // Pisahkan header mime type dan data base64
      let mimeType = MimeType.JPEG;
      let base64Data = item.data;
      if (item.data.indexOf(';base64,') > -1) {
        const parts = item.data.split(';base64,');
        base64Data = parts[1];
        if (parts[0].indexOf('image/png') > -1) mimeType = MimeType.PNG;
        else if (parts[0].indexOf('image/webp') > -1) mimeType = 'image/webp';
      }
      
      const ext = mimeType === MimeType.PNG ? '.png' : '.jpg';
      const fileName = `Foto_${idx + 1}_${namaLabel}_${tanggalLabel}${ext}`;
      const blob = Utilities.newBlob(Utilities.base64Decode(base64Data), mimeType, fileName);
      const photoFile = photoFolder.createFile(blob);
      
      // Berikan akses view agar thumbnail/preview dapat ditampilkan di web
      try {
        photoFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch(e) {
        // Abaikan jika domain membatasi sharing
      }
      
      const fileId = photoFile.getId();
      savedList.push({
        id: fileId,
        name: item.caption || item.name || `Foto ${idx + 1}`,
        fileName: fileName,
        url: photoFile.getUrl(),
        thumbnailUrl: `https://drive.google.com/thumbnail?sz=w800&id=${fileId}`,
        caption: item.caption || ''
      });
    } catch(errPhoto) {
      Logger.log("Error saving photo " + idx + ": " + errPhoto.toString());
    }
  });
  
  return savedList;
}

/**
 * getPhotoBase64 - Helper untuk mengambil data base64 foto langsung dari Drive jika diperlukan fallback
 */
function getPhotoBase64(fileId) {
  try {
    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();
    const b64 = Utilities.base64Encode(blob.getBytes());
    const mime = file.getMimeType() || 'image/jpeg';
    return { success: true, dataUrl: 'data:' + mime + ';base64,' + b64 };
  } catch(e) {
    return { success: false, error: e.toString() };
  }
}

/**
 * getArsipList - Returns list of all generated BA PDF files along with their photos
 */
function getArsipList() {
  const folder = getOrCreateFolder();
  const files = folder.getFilesByType(MimeType.PDF);
  const list = [];
  
  while (files.hasNext()) {
    const file = files.next();
    const sizeKb = Math.round(file.getSize() / 1024);
    let photos = [];
    
    // Ambil metadata foto dari description file
    try {
      const desc = file.getDescription();
      if (desc && desc.trim().startsWith('{')) {
        const meta = JSON.parse(desc);
        if (meta && Array.isArray(meta.photos)) {
          photos = meta.photos;
        }
      }
    } catch (e) {
      Logger.log("Gagal membaca description file " + file.getName() + ": " + e.toString());
    }
    
    list.push({ 
      id: file.getId(),
      name: file.getName(), 
      url: file.getUrl(), 
      date: file.getDateCreated().getTime(), 
      size: sizeKb + ' KB',
      photos: photos
    });
  }
  
  list.sort((a, b) => b.date - a.date);
  return list;
}

/**
 * getScriptUrl - Returns the base URL of this web app
 */
function getScriptUrl() {
  return ScriptApp.getService().getUrl();
}

/**
 * getOrCreateFolder - Folder utama arsip PDF
 */
function getOrCreateFolder() {
  const folderName = 'Arsip BA Inspeksi Lapangan';
  const folders = DriveApp.getFoldersByName(folderName);
  if (folders.hasNext()) return folders.next();
  else return DriveApp.createFolder(folderName);
}

/**
 * getOrCreatePhotoFolder - Subfolder khusus foto dokumentasi
 */
function getOrCreatePhotoFolder(parentFolder) {
  const photoFolderName = 'Foto Dokumentasi';
  const folders = parentFolder.getFoldersByName(photoFolderName);
  if (folders.hasNext()) return folders.next();
  else return parentFolder.createFolder(photoFolderName);
}

/**
 * generateDocument - Membuat PDF Berita Acara (TIDAK menyertakan foto agar dokumen resmi rapi 2 halaman)
 */
function generateDocument(data) {
  const DEFAULT_CITY = 'Jakarta';
  const folder = getOrCreateFolder();
  const namaLabel = data.namaPerusahaan ? data.namaPerusahaan : (data.namaPic ? data.namaPic : 'Tanpa Nama');
  const docName = `BA Inspeksi - ${namaLabel} - ${data.tanggal} ${data.bulan} ${data.tahun}`;

  const formatSelection = (val, target) => {
    if (!val || val === '-' || val.trim() === '') return target;
    if (val.toLowerCase() === target.toLowerCase()) return `<span class="circled">${target}</span>`;
    return target;
  };

  const genRows = (items) => {
    let rows = '';
    if (!items) return rows;
    items.forEach((item) => {
      const itemName = item.nama || '.........................';
      rows += `<tr><td class="left">${itemName}</td><td class="center">${formatSelection(item.peralatan,'Ada')}</td><td class="center">${formatSelection(item.peralatan,'Tidak Ada')}</td><td class="center">${formatSelection(item.kondisi,'Baik')}</td><td class="center">${formatSelection(item.kondisi,'Rusak')}</td><td class="center">${item.spesifikasi||''}</td><td class="center">${item.catatan||''}</td></tr>`;
    });
    return rows;
  };

  const genRowsLain = (items) => {
    let rows = '';
    if (!items) return rows;
    const labels = ['a.','b.','c.','d.'];
    items.forEach((item, index) => {
      const label = labels[index] || '';
      const itemName = item.nama ? item.nama : '.........................';
      rows += `<tr><td class="left">${label} ${itemName}</td><td class="center">${formatSelection(item.peralatan,'Ada')}</td><td class="center">${formatSelection(item.peralatan,'Tidak Ada')}</td><td class="center">${formatSelection(item.kondisi,'Baik')}</td><td class="center">${formatSelection(item.kondisi,'Rusak')}</td><td class="center">${item.spesifikasi||''}</td><td class="center">${item.catatan||''}</td></tr>`;
    });
    return rows;
  };

  const dotAbove = (val, defaultLen) => {
    const v = (val || '').trim();
    if (!v) return `<div style="overflow:hidden; white-space:nowrap;">${'.'.repeat(defaultLen)}</div>`;
    return `<div style="white-space:nowrap; line-height:1;">${v}</div><div style="overflow:hidden; white-space:nowrap; line-height:0.5; margin-top:-2px;">${'.'.repeat(v.length + 3)}</div>`;
  };

  const dotAboveFixed = (val, defaultLen) => {
    const v = (val || '').trim();
    if (!v) return `<div style="overflow:hidden; white-space:nowrap;">${'.'.repeat(defaultLen)}</div>`;
    return `<div style="white-space:nowrap; line-height:1;">${v}</div><div style="overflow:hidden; white-space:nowrap; line-height:0.5; margin-top:-2px;">${'.'.repeat(defaultLen)}</div>`;
  };

  const renderSignature = (b64, defaultDots) => {
    if (b64 && b64.startsWith('data:image')) {
      return `<div style="line-height:1;"><img src="${b64}" width="160" height="48" style="display:block; margin-bottom:0;" /><div style="overflow:hidden; white-space:nowrap;">${'.'.repeat(defaultDots)}</div></div>`;
    }
    return `<div style="overflow:hidden; white-space:nowrap;">${'.'.repeat(defaultDots)}</div>`;
  };

  // Catatan: 7 lines — dots sejajar teks "Terima kasih saudara..."
  let catatanHtml = '';
  const numCatatanLines = 7;
  const catatanDefault = 120;
  if (data.catatan) {
    const lines = data.catatan.split('\n');
    lines.forEach(l => {
      const v = (l || '').trim();
      if (v) {
        catatanHtml += `<div style="white-space:nowrap; font-size:13px; line-height:1; margin-bottom:1px;">${v}</div><div style="overflow:hidden; white-space:nowrap; font-size:13px; line-height:0.5; margin-bottom:3px; margin-top:-2px;">${'.'.repeat(catatanDefault)}</div>`;
      } else {
        catatanHtml += `<div style="overflow:hidden; white-space:nowrap; font-size:13px; margin-bottom:4px;">${'.'.repeat(catatanDefault)}</div>`;
      }
    });
    for (let i = lines.length; i < numCatatanLines; i++) {
      catatanHtml += `<div style="overflow:hidden; white-space:nowrap; font-size:13px; margin-bottom:4px;">${'.'.repeat(catatanDefault)}</div>`;
    }
  } else {
    for (let i = 0; i < numCatatanLines; i++) {
      catatanHtml += `<div style="overflow:hidden; white-space:nowrap; font-size:13px; margin-bottom:4px;">${'.'.repeat(catatanDefault)}</div>`;
    }
  }

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
  @page { size: A4 portrait; margin: 1.2cm 1.2cm; }
  body { font-family: Arial, sans-serif; font-size: 13px; line-height: 1.25; color: black; }
  .title { text-align: center; font-size: 14.5px; font-weight: bold; text-decoration: underline; margin-bottom: 12px; }
  .info-table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  .info-table td { padding: 2px 0; vertical-align: top; font-size: 13px; }
  .section-title { font-weight: bold; margin-top: 8px; margin-bottom: 4px; font-size: 13px; }
  table.main-table { width: 100%; border-collapse: collapse; margin-bottom: 8px; margin-top: 4px; }
  table.main-table th, table.main-table td { border: 1px solid black; padding: 2px 3px; font-size: 12px; }
  table.main-table th { text-align: center; font-weight: bold; font-size: 12px; }
  .center { text-align: center; } .left { text-align: left; }
  .circled { border: 1.2px solid black; border-radius: 50%; padding: 0px 4px; display: inline-block; line-height: 1.1; }
  .ukur-table { width: 100%; margin-bottom: 12px; font-size: 13px; }
  .ukur-table td { width: 25%; padding: 2px 0; }
  .beban-table td { width: 100%; }
  .signature-table { width: 100%; margin-top: 15px; font-size: 13px; }
  .signature-table td { vertical-align: top; }
  .sig-inner { width: 100%; border-collapse: collapse; }
  .sig-inner td { padding: 2px 0; border: none; }
  .page-break { page-break-before: always; }
</style></head><body>

  <div class="title">BERITA ACARA INSPEKSI FASILITAS &amp; PERALATAN OPERASIONAL</div>
  <div style="text-align:justify; margin-bottom:10px; font-size:13px;">
    Pada hari ini ${data.hari||'...........'} Tanggal ${data.tanggal||'...........'} Bulan ${data.bulan||'....................'} Tahun ${data.tahun||'20.......'} (${data.terbilang||'...................................................'}) Telah dilaksanakan pemeriksaan fasilitas dan peralatan operasional sebagai berikut :
  </div>

  <div class="section-title">I. DATA KLIEN &amp; LOKASI</div>
  <table class="info-table">
    <tr><td style="width:170px;white-space:nowrap;">&nbsp;&nbsp;&nbsp;Nama Perusahaan / Instansi</td><td style="width:10px;">:</td><td>${data.namaPerusahaan||''}</td><td style="width:10px;"></td><td style="width:100px;white-space:nowrap;">ID Lokasi</td><td style="width:10px;">:</td><td>${data.idLokasi||''}</td></tr>
    <tr><td style="white-space:nowrap;">&nbsp;&nbsp;&nbsp;Nama PIC Lapangan</td><td>:</td><td>${data.namaPic||''}</td><td></td><td style="white-space:nowrap;">Kategori Layanan</td><td>:</td><td>${data.kategoriLayanan||''}</td></tr>
    <tr><td style="white-space:nowrap;">&nbsp;&nbsp;&nbsp;Alamat Terdaftar</td><td>:</td><td>${data.alamatTerdaftar||''}</td><td></td><td style="white-space:nowrap;">Sektor / Penggunaan</td><td>:</td><td>${data.sektorPenggunaan||''}</td></tr>
    <tr><td style="white-space:nowrap;">&nbsp;&nbsp;&nbsp;Alamat Operasional</td><td>:</td><td>${data.alamatOperasional||''}</td><td></td><td style="white-space:nowrap;">Kode Referensi</td><td>:</td><td>${data.kodeReferensi||''}</td></tr>
  </table>

  <div class="section-title">II. DATA FASILITAS &amp; SISTEM</div>
  <table class="info-table">
    <tr><td style="width:170px;white-space:nowrap;">&nbsp;&nbsp;&nbsp;Zona / Area Gedung</td><td style="width:10px;">:</td><td>${data.zonaArea||''}</td><td style="width:10px;"></td><td style="width:110px;white-space:nowrap;">Kapasitas Ops</td><td style="width:10px;">:</td><td>${data.kapasitasOperasional||''}</td></tr>
    <tr><td style="white-space:nowrap;">&nbsp;&nbsp;&nbsp;Kode Unit / Ruang</td><td>:</td><td>${data.kodeRuang||''}</td><td></td><td style="white-space:nowrap;">Tipe Sistem</td><td>:</td><td>${data.tipeSistem||''}</td></tr>
  </table>

  <table class="main-table">
    <tr><th rowspan="2" style="width:25%;">DIPERIKSA</th><th colspan="2" style="width:17%;">*PERALATAN*</th><th colspan="2" style="width:15%;">*KONDISI*</th><th rowspan="2" style="width:23%;">SPESIFIKASI/UKURAN</th><th rowspan="2" style="width:20%;">CATATAN</th></tr>
    <tr><th>Ada</th><th>Tidak Ada</th><th>Baik</th><th>Rusak</th></tr>
    <tr><td class="left">1. Sistem Utama &amp; Infrastruktur</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
    ${genRows(data.sistemUtama)}
    <tr><td class="left">2. Peralatan Area Kerja &amp; Keamanan</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
    ${genRows(data.peralatanArea)}
    <tr><td class="left">PERALATAN LAINNYA :</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
    ${genRowsLain(data.peralatanLainnya)}
  </table>

  <div style="font-size:13px; margin-top:4px;">
    <table style="width:100%; border-collapse:collapse;">
      <tr><td style="width:230px;padding:1px 0;">&nbsp;&nbsp;&nbsp;1. Tanggal Pemeliharaan Terakhir</td><td style="width:15px;">:</td><td style="padding:1px 0;">${dotAbove(data.tanggalPemeliharaan,70)}</td></tr>
      <tr><td style="padding:1px 0;">&nbsp;&nbsp;&nbsp;2. Peralatan Yang Dipelihara</td><td>:</td><td style="padding:1px 0;">${dotAbove(data.peralatanDirawat,70)}</td></tr>
    </table>
    <div style="font-size:11px; font-style:italic; margin-top:4px;">*coret yang tidak perlu</div>
  </div>

  <div class="page-break"></div>

  <div class="section-title">III. HASIL PENGUKURAN &amp; AUDIT KINERJA</div>
  <div style="margin-left:10px; margin-bottom:10px;">
    <div style="font-size:13px; font-weight:bold; margin-bottom:4px;">Pengukuran Suhu &amp; Kelembapan Area Utama</div>
    <table class="ukur-table">
      <tr><td>Suhu Zona 1 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurLingkungan?.T1,20)}</div> &deg;C</span></td><td>Kelembapan 1 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurLingkungan?.H1,20)}</div> %</span></td></tr>
      <tr><td>Suhu Zona 2 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurLingkungan?.T2,20)}</div> &deg;C</span></td><td>Kelembapan 2 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurLingkungan?.H2,20)}</div> %</span></td></tr>
      <tr><td>Suhu Zona 3 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurLingkungan?.T3,20)}</div> &deg;C</span></td><td>Kelembapan 3 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurLingkungan?.H3,20)}</div> %</span></td></tr>
    </table>
    <div style="font-size:13px; font-weight:bold; margin-bottom:4px;">Pengukuran Tekanan &amp; Aliran Sistem</div>
    <table class="ukur-table">
      <tr><td>Tekanan Unit 1 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurSistem?.P1,20)}</div> Bar</span></td><td>Aliran Unit 1 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurSistem?.F1,20)}</div> L/m</span></td></tr>
      <tr><td>Tekanan Unit 2 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurSistem?.P2,20)}</div> Bar</span></td><td>Aliran Unit 2 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurSistem?.F2,20)}</div> L/m</span></td></tr>
      <tr><td>Tekanan Unit 3 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurSistem?.P3,20)}</div> Bar</span></td><td>Aliran Unit 3 <span style="margin-left:8px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurSistem?.F3,20)}</div> L/m</span></td></tr>
    </table>
    <div style="font-size:13px; font-weight:bold; margin-bottom:4px;">Utilisasi &amp; Beban Operasional Sistem</div>
    <table class="ukur-table beban-table">
      <tr><td>Modul A <span style="margin-left:15px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurBeban?.Z1,20)}</div> %</span></td></tr>
      <tr><td>Modul B <span style="margin-left:15px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurBeban?.Z2,20)}</div> %</span></td></tr>
      <tr><td>Modul C <span style="margin-left:15px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurBeban?.Z3,20)}</div> %</span></td></tr>
      <tr><td>Cadangan <span style="margin-left:9px;">: <div style="display:inline-block;vertical-align:top;">${dotAbove(data.ukurBeban?.Z4,20)}</div> %</span></td></tr>
    </table>
  </div>

  <div style="margin-top:12px;">
    <div style="font-size:13px;">Catatan/informasi yang perlu disampaikan :</div>
    <div style="margin-top:4px; font-size:13px;">${catatanHtml}</div>
  </div>

  <div style="margin-top:20px; font-size:13px;">
    Terima kasih telah menjaga standar keselamatan, kerapian, dan keandalan operasional fasilitas dengan baik.
    <br><br>Demikian berita acara ini dibuat dengan sebenarnya.
  </div>

  <table class="signature-table">
    <tr>
      <td style="width:50%; vertical-align:top;">
        <div style="margin-bottom:4px;">PIC / Perwakilan Lokasi yang menyaksikan.</div>
        <table class="sig-inner">
          <tr><td style="width:90px;white-space:nowrap;vertical-align:bottom;">Tanda Tangan</td><td style="width:10px;vertical-align:bottom;">:</td><td>${renderSignature(data.ttdPemilik,50)}</td></tr>
          <tr><td style="white-space:nowrap;">Nama</td><td>:</td><td>${dotAboveFixed(data.namaPemilik,50)}</td></tr>
        </table>
      </td>
      <td style="width:50%; padding-left:20px; vertical-align:top;">
        <div>${data.lokasiDokumen||DEFAULT_CITY}, ${data.tanggal||'.....'} ${data.bulan||'...........'} ${data.tahun||'20.....'}</div>
        <div>Tim Inspektor Lapangan (${data.lokasiDokumen||DEFAULT_CITY})</div>
        <table class="sig-inner">
          <tr><td style="width:90px;white-space:nowrap;vertical-align:bottom;">Tanda Tangan</td><td style="width:10px;vertical-align:bottom;">:</td><td>${renderSignature(data.ttdPetugas1,50)}</td></tr>
          <tr><td style="white-space:nowrap;">Nama/NIP</td><td>:</td><td>${dotAboveFixed((data.namaPetugas1||data.nipPetugas1)?((data.namaPetugas1||'')+(data.nipPetugas1?' / '+data.nipPetugas1:'')):'',50)}</td></tr>
          <tr><td colspan="3" style="height:30px;"></td></tr>
          <tr><td style="white-space:nowrap;vertical-align:bottom;">Tanda Tangan</td><td style="vertical-align:bottom;">:</td><td>${renderSignature(data.ttdPetugas2,50)}</td></tr>
          <tr><td style="white-space:nowrap;">Nama/NIP</td><td>:</td><td>${dotAboveFixed((data.namaPetugas2||data.nipPetugas2)?((data.namaPetugas2||'')+(data.nipPetugas2?' / '+data.nipPetugas2:'')):'',50)}</td></tr>
        </table>
      </td>
    </tr>
  </table>
</body></html>`;

  const blob = Utilities.newBlob(html, MimeType.HTML, 'template.html');
  const pdfBlob = blob.getAs(MimeType.PDF);
  pdfBlob.setName(docName + '.pdf');
  const file = folder.createFile(pdfBlob);
  const base64 = Utilities.base64Encode(pdfBlob.getBytes());
  return { url: file.getUrl(), base64: base64, name: file.getName(), file: file };
}

/**
 * logToSpreadsheet - Menyimpan riwayat generate BA ke Spreadsheet
 */
function logToSpreadsheet(data, docUrl, photoList) {
  try {
    const DEFAULT_CITY = 'Jakarta';
    const sheetName = 'Log BA Inspeksi';
    let ss;
    try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch(e) { ss = null; }
    if (!ss) {
      const files = DriveApp.getFilesByName('Database Log BA Inspeksi');
      if (files.hasNext()) ss = SpreadsheetApp.open(files.next());
      else {
        ss = SpreadsheetApp.create('Database Log BA Inspeksi');
        DriveApp.getFileById(ss.getId()).moveTo(getOrCreateFolder());
      }
    }
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(['Timestamp','Nama Klien','ID Lokasi','Kategori Layanan','Kota','Document URL','Jumlah Foto','Link Foto']);
      sheet.getRange('1:1').setFontWeight('bold');
    }
    
    // Format link foto jika ada
    let photoLinks = '';
    if (photoList && photoList.length > 0) {
      photoLinks = photoList.map(p => p.url).join(' , ');
    }
    
    sheet.appendRow([
      new Date(), 
      data.namaPerusahaan||data.namaPic||'', 
      data.idLokasi||'', 
      data.kategoriLayanan||'', 
      data.lokasiDokumen||DEFAULT_CITY, 
      docUrl||'',
      (photoList ? photoList.length : 0),
      photoLinks
    ]);
  } catch (e) {
    Logger.log("Error logging to spreadsheet: " + e.toString());
  }
}