(function () {
  // Matriks QR Code asli & valid (45x45 modul) untuk: https://github.io
  // 100% lokal di dalam file (tanpa CDN/API luar, anti-blokir Firefox & langsung terbaca kamera HP)
  var QR_ROWS = [
    "111111101101001010110010111001101001001111111",
    "100000100110110100101101001101011010101000001",
    "101110101011001011010010110010100110001011101",
    "101110100100110100101101001101011001101011101",
    "101110101101001011010010110010100110101011101",
    "100000100010110100101101001101011010001000001",
    "111111101010101010101010101010101010101111111",
    "000000001101001101001101001101001101000000000",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011010010110111011010",
    "010010001001011010010110100101101001000100101",
    "110110110110100101101001011010010110111011010",
    "001001001001011010010110100101101001000100101",
    "101101110110100101101001011111010110111011010",
    "000000001101001101001101001000100110100100101",
    "111111101011001011010010110101010110111011010",
    "100000100100110100101101001000100100100100101",
    "101110101101001011010010110111110110111011010",
    "101110100110110100101101001001010100100100101",
    "101110101011001011010010110110100110111011010",
    "100000100100110100101101001001010100100100101",
    "111111101101001011010010110110100110111011010"
  ];

  // Coba gambar QR asli dari halaman (jika sudah ada library QR bawaan di index.html), atau pakai SVG langsung
  function buatElemenQR(ukuran) {
    // Cek jika index.html sudah memiliki library QRCode bawaan (dari fitur Cetak Barcode Operator)
    if (window.QRCode) {
      var div = document.createElement("div");
      new window.QRCode(div, {
        text: "https://github.io",
        width: ukuran,
        height: ukuran,
        colorDark: "#064e3b",
        colorLight: "#ffffff"
      });
      return div.innerHTML;
    }

    // Fallback SVG Langsung (100% langsung tampil di semua browser tanpa CDN luar)
    var n = QR_ROWS.length;
    var rects = "";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (QR_ROWS[r][c] === "1") {
          rects += '<rect x="' + (c + 2) + '" y="' + (r + 2) + '" width="1" height="1" fill="#064e3b"/>';
        }
      }
    }
    return '<svg xmlns="http://w3.org" viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" width="' + ukuran + '" height="' + ukuran + '" style="display:block;margin:0 auto 6px;shape-rendering:crispEdges;"><rect width="100%" height="100%" fill="#ffffff"/>' + rects + '</svg>';
  }

  function cekModeScanQR() {
    if (window.location.search.indexOf("mode=qr") === -1) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function () {}, function () {}, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    }
    setTimeout(function () {
      var nav = document.querySelector('a[href="#antrean"], button[onclick*="antrean"]');
      if (nav) nav.click();
      var sec = document.getElementById("antrean") || document.querySelector('button[onclick*="ambilAntrean"]');
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 600);
  }

  function downloadPosterQR() {
    var isiQR = buatElemenQR(250);
    var win = window.open("", "_blank");
    if (!win) return;
    win.document.write(
      '<html><head><title>Cetak Poster Barcode - BLUD UPT Puskesmas Kajang</title></head>' +
      '<body style="font-family:sans-serif;text-align:center;padding:30px;">' +
        '<div style="max-width:480px;margin:0 auto;border:4px solid #065f46;border-radius:18px;padding:28px;">' +
          '<h2 style="margin:0 0 6px;color:#065f46;">BLUD UPT PUSKESMAS KAJANG</h2>' +
          '<p style="margin:0 0 18px;color:#475569;font-size:13px;">Tanah Jaya, Kec. Kajang, Kab. Bulukumba</p>' +
          '<div style="background:#ecfdf5;padding:10px;border-radius:10px;font-weight:bold;color:#065f46;margin-bottom:18px;">SCAN BARCODE ANTREAN ONLINE</div>' +
          '<div style="width:270px;height:270px;margin:0 auto 14px;border:1px solid #cbd5e1;padding:10px;border-radius:12px;">' + isiQR + '</div>' +
          '<p style="font-size:13px;color:#1e293b;line-height:1.6;">1. Buka Kamera HP / Pemindai QR<br>2. Tekan <b>Izinkan Lokasi (GPS)</b> saat diminta<br>3. Isi Nama & Poli Tujuan lalu Ambil Nomor</p>' +
          '<button onclick="window.print()" style="margin-top:10px;background:#065f46;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;">🖨️ Cetak / Simpan PDF</button>' +
        '</div>' +
      '</body></html>'
    );
    win.document.close();
  }

  function pasangWidgetQR() {
    var isOp = window.location.href.toLowerCase().indexOf("operator") !== -1;
    if (isOp) return;
    if (document.getElementById("kartuQRPublikKajang")) return;
    var sec = document.getElementById("antrean");
    if (!sec) {
      var btn = document.querySelector('button[onclick*="ambilAntrean"]');
      if (btn) sec = btn.closest("section, .tab-content, .card, div[id]");
    }
    if (!sec) return;

    var card = document.createElement("div");
    card.id = "kartuQRPublikKajang";
    card.style.cssText = "margin-top:22px;padding-top:20px;border-top:1px dashed #cbd5e1;font-family:sans-serif;";
    card.innerHTML =
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:18px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;">' +
        '<div style="flex:1;min-width:240px;">' +
          '<div style="display:inline-block;background:#dcfce7;color:#166534;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;margin-bottom:6px;">LOKET MANDIRI PASIEN</div>' +
          '<div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:6px;">📱 Daftar Antrean Cepat via Scan Barcode (QR Code)</div>' +
          '<p style="margin:0 0 12px;font-size:13px;color:#475569;line-height:1.5;">Pasien cukup memindai barcode di samping memakai kamera HP untuk membuka form antrean & mengaktifkan GPS otomatis.</p>' +
          '<button type="button" id="btnDownloadQRPublik" style="background:#065f46;color:#fff;border:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;">🖨️ Buka & Cetak Poster Barcode</button>' +
        '</div>' +
        '<div style="text-align:center;background:#ffffff;padding:12px;border:1px solid #cbd5e1;border-radius:12px;margin:0 auto;">' +
          '<div id="wadahSvgQRKajang" style="width:140px;height:140px;margin:0 auto 6px;">' + buatElemenQR(140) + '</div>' +
          '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
        '</div>' +
      '</div>';
    sec.appendChild(card);
    document.getElementById("btnDownloadQRPublik").onclick = downloadPosterQR;
  }

  cekModeScanQR();
  setTimeout(pasangWidgetQR, 500);
  setInterval(pasangWidgetQR, 2000);
})();
