(function () {
  var URL_DAFTAR_QR = "https://github.io";

  // 1. JIKA HALAMAN DIBUKA LEWAT SCAN QR CODE (?mode=qr)
  function cekModeScanQR() {
    if (window.location.search.indexOf("mode=qr") === -1) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function () {}, function () {}, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });
    }

    setTimeout(function () {
      var navAntrean = document.querySelector('a[href="#antrean"], button[onclick*="antrean"]');
      if (navAntrean) navAntrean.click();
      var formSec = document.getElementById("antrean") || document.querySelector('button[onclick*="ambilAntrean"]');
      if (formSec) {
        formSec.scrollIntoView({ behavior: "smooth", block: "start" });
        if (!document.getElementById("bannerScanQRKajang")) {
          var banner = document.createElement("div");
          banner.id = "bannerScanQRKajang";
          banner.style.cssText = "background:#ecfdf5;border:1px solid #10b981;color:#065f46;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:700;margin-bottom:14px;text-align:center;";
          banner.innerHTML = "✅ Mode Scan QR Aktif — Tekan Izinkan Lokasi (GPS) di HP Anda lalu isi data pendaftaran.";
          var parent = formSec.closest("form, .card, div") || formSec.parentNode;
          if (parent) parent.insertBefore(banner, parent.firstChild);
        }
      }
    }, 600);
  }

  // 2. MUAT LIBRARY QR LOKAL / MULTI-CDN UNTUK GAMBAR CANVAS ANTI-BLOKIR
  function muatEngineQR(cb) {
    if (window.QRCode) return cb();
    var s = document.createElement("script");
    s.src = "https://cloudflare.com";
    s.onload = cb;
    s.onerror = function () {
      var s2 = document.createElement("script");
      s2.src = "https://jsdelivr.net";
      s2.onload = cb;
      document.head.appendChild(s2);
    };
    document.head.appendChild(s);
  }

  function gambarQRKeBox(elId, ukuran) {
    var el = document.getElementById(elId);
    if (!el || el.getAttribute("data-drawn") === "1") return;
    muatEngineQR(function () {
      if (!window.QRCode || el.getAttribute("data-drawn") === "1") return;
      el.innerHTML = "";
      new window.QRCode(el, {
        text: URL_DAFTAR_QR,
        width: ukuran,
        height: ukuran,
        colorDark: "#064e3b",
        colorLight: "#ffffff",
        correctLevel: window.QRCode.CorrectLevel.H
      });
      el.setAttribute("data-drawn", "1");
    });
  }

  // 3. DOWNLOAD GAMBAR POSTER BARCODE (PNG SIAP CETAK & TEMPEL)
  function downloadPosterQR() {
    var box = document.getElementById("qrCanvasPublikKajang") || document.getElementById("qrCanvasOpKajang");
    var srcCanvas = box ? box.querySelector("canvas") : null;
    var srcImg = box ? box.querySelector("img") : null;

    var c = document.createElement("canvas");
    c.width = 720;
    c.height = 940;
    var ctx = c.getContext("2d");

    // Latar putih bersih + bingkai hijau Puskesmas
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#065f46";
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, c.width - 48, c.height - 48);

    // Header hijau
    ctx.fillStyle = "#065f46";
    ctx.fillRect(24, 24, c.width - 48, 155);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BLUD UPT PUSKESMAS KAJANG", c.width / 2, 92);
    ctx.font = "20px sans-serif";
    ctx.fillText("Tanah Jaya, Kec. Kajang, Kab. Bulukumba", c.width / 2, 134);

    // Judul perintah scan
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("SCAN BARCODE ANTREAN ONLINE", c.width / 2, 240);
    ctx.fillStyle = "#475569";
    ctx.font = "20px sans-serif";
    ctx.fillText("Arahkan kamera HP Anda ke QR Code di bawah ini", c.width / 2, 276);

    // Kotak Bingkai QR
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(170, 310, 380, 380);

    var sumber = srcCanvas || srcImg;
    if (sumber) {
      ctx.drawImage(sumber, 190, 330, 340, 340);
    }

    // Petunjuk langkah di bawah QR
    ctx.fillStyle = "#065f46";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("1. Buka Kamera HP / Pemindai QR", c.width / 2, 750);
    ctx.fillText("2. Tekan 'Izinkan Lokasi (GPS)' saat diminta", c.width / 2, 790);
    ctx.fillText("3. Isi Nama & Poli Tujuan lalu Ambil Nomor", c.width / 2, 830);

    var link = document.createElement("a");
    link.download = "Barcode-Antrean-Puskesmas-Kajang.png";
    link.href = c.toDataURL("image/png");
    link.click();
  }

  // 4. PASANG HANYA DI DALAM MENU ANTREAN ONLINE & PANEL OPERATOR
  function pasangWidgetQR() {
    var isOp = window.location.href.toLowerCase().indexOf("operator") !== -1;

    if (!isOp) {
      if (document.getElementById("kartuQRPublikKajang")) return;

      // Cari bagian/tab Antrean Online secara spesifik
      var secAntrean = document.getElementById("antrean");
      if (!secAntrean) {
        var btnAmbil = document.querySelector('button[onclick*="ambilAntrean"]');
        if (btnAmbil) secAntrean = btnAmbil.closest("section, .tab-content, .card, div[id]");
      }
      if (!secAntrean) return;

      var card = document.createElement("div");
      card.id = "kartuQRPublikKajang";
      card.style.cssText = "margin-top:22px;padding-top:20px;border-top:1px dashed #cbd5e1;font-family:system-ui,-apple-system,sans-serif;";
      card.innerHTML =
        '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:18px 20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;">' +
          '<div style="flex:1;min-width:240px;">' +
            '<div style="display:inline-block;background:#dcfce7;color:#166534;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;margin-bottom:6px;">LOKET MANDIRI PASIEN</div>' +
            '<div style="font-size:16px;font-weight:800;color:#0f172a;margin-bottom:6px;">📱 Daftar Antrean Cepat via Scan Barcode (QR Code)</div>' +
            '<p style="margin:0 0 12px;font-size:13px;color:#475569;line-height:1.5;">Pasien yang berada di Puskesmas cukup memindai barcode di samping menggunakan kamera HP untuk membuka formulir antrean & mengaktifkan lokasi otomatis.</p>' +
            '<button type="button" id="btnDownloadQRPublik" style="background:#065f46;color:#fff;border:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;">⬇️ Download Barcode Siap Cetak (PNG)</button>' +
          '</div>' +
          '<div style="text-align:center;background:#ffffff;padding:12px;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 2px 8px rgba(15,23,42,0.05);margin:0 auto;">' +
            '<div id="qrCanvasPublikKajang" style="width:140px;height:140px;display:flex;align-items:center;justify-content:center;margin:0 auto 6px;"></div>' +
            '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
          '</div>' +
        '</div>';

      secAntrean.appendChild(card);
      gambarQRKeBox("qrCanvasPublikKajang", 140);
      document.getElementById("btnDownloadQRPublik").onclick = downloadPosterQR;
    } else {
      if (document.getElementById("barQROperatorKajang")) return;
      var boxOp = document.getElementById("boxDrafAntreanSupabase");
      if (!boxOp) return;

      var bar = document.createElement("div");
      bar.id = "barQROperatorKajang";
      bar.style.cssText = "margin-bottom:12px;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;";
      bar.innerHTML =
        '<div id="qrCanvasOpKajang" style="display:none;"></div>' +
        '<button type="button" id="btnDownloadQROp" style="background:#065f46;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">⬇️ Download Poster Barcode Antrean (PNG)</button>';
      boxOp.parentNode.insertBefore(bar, boxOp);

      gambarQRKeBox("qrCanvasOpKajang", 260);
      document.getElementById("btnDownloadQROp").onclick = downloadPosterQR;
    }
  }

  function mulai() {
    cekModeScanQR();
    setTimeout(pasangWidgetQR, 700);
    setInterval(pasangWidgetQR, 2000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai);
  else mulai();
})();
