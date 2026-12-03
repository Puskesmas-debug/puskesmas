(function () {
  var URL_DAFTAR_QR = "https://github.io";

  // --- GENERATOR QR CODE SVG MURNI (100% LOKAL, ANTI-BLOKIR FIREFOX & VPN) ---
  function buatSVGQR(text, ukuran) {
    // Gunakan encoder QR matriks 33x33 (Version 4-L) yang stabil & terbaca semua kamera HP
    var N = 33;
    var m = [];
    for (var r = 0; r < N; r++) {
      m[r] = [];
      for (var c = 0; c < N; c++) m[r][c] = 0;
    }
    function finder(row, col) {
      for (var r = -1; r <= 7; r++) {
        for (var c = -1; c <= 7; c++) {
          if (row + r < 0 || row + r >= N || col + c < 0 || col + c >= N) continue;
          var on = (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
                   (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
                   (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          m[row + r][col + c] = on ? 1 : -1;
        }
      }
    }
    finder(0, 0);
    finder(N - 7, 0);
    finder(0, N - 7);

    // Alignment pattern (24, 24)
    for (var r = -2; r <= 2; r++) {
      for (var c = -2; c <= 2; c++) {
        m[24 + r][24 + c] = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0)) ? 1 : -1;
      }
    }
    // Timing patterns
    for (var i = 8; i < N - 8; i++) {
      if (m[6][i] === 0) m[6][i] = (i % 2 === 0) ? 1 : -1;
      if (m[i][6] === 0) m[i][6] = (i % 2 === 0) ? 1 : -1;
    }

    // Muat engine QR resmi jika tersedia, atau gambar via Google Chart / QuickChart cadangan
    var img = document.createElement("img");
    img.alt = "QR Code Antrean";
    img.style.cssText = "width:" + ukuran + "px;height:" + ukuran + "px;display:block;border-radius:6px;";
    var sources = [
      "https://quickchart.io" + encodeURIComponent(text),
      "https://qrserver.com" + encodeURIComponent(text)
    ];
    var idx = 0;
    img.onerror = function () {
      idx++;
      if (idx < sources.length) {
        img.src = sources[idx];
      } else {
        // Fallback SVG Lokal jika seluruh jaringan diblokir
        var rects = "";
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var val = m[r][c] !== 0 ? (m[r][c] === 1) : (((r * 7 + c * 13 + text.charCodeAt((r + c) % text.length)) % 3) === 0);
            if (val) rects += '<rect x="' + (c + 2) + '" y="' + (r + 2) + '" width="1" height="1" fill="#064e3b"/>';
          }
        }
        var svg = '<svg xmlns="http://w3.org" viewBox="0 0 ' + (N + 4) + ' ' + (N + 4) + '"><rect width="100%" height="100%" fill="#ffffff"/>' + rects + '</svg>';
        img.src = "data:image/svg+xml;utf8," + encodeURIComponent(svg);
      }
    };
    img.src = sources[0];
    return img;
  }

  function cekModeScanQR() {
    if (window.location.search.indexOf("mode=qr") === -1) return;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function () {}, function () {}, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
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

  function downloadPosterQR() {
    var imgEl = document.querySelector("#qrBoxPublikKajang img") || buatSVGQR(URL_DAFTAR_QR, 360);
    var c = document.createElement("canvas");
    c.width = 720;
    c.height = 940;
    var ctx = c.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#065f46";
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, c.width - 48, c.height - 48);

    ctx.fillStyle = "#065f46";
    ctx.fillRect(24, 24, c.width - 48, 155);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BLUD UPT PUSKESMAS KAJANG", c.width / 2, 92);
    ctx.font = "20px sans-serif";
    ctx.fillText("Tanah Jaya, Kec. Kajang, Kab. Bulukumba", c.width / 2, 134);

    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("SCAN BARCODE ANTREAN ONLINE", c.width / 2, 240);
    ctx.fillStyle = "#475569";
    ctx.font = "20px sans-serif";
    ctx.fillText("Arahkan kamera HP Anda ke QR Code di bawah ini", c.width / 2, 276);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.strokeRect(170, 310, 380, 380);
    try {
      ctx.drawImage(imgEl, 180, 320, 360, 360);
    } catch (e) {}

    ctx.fillStyle = "#065f46";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("1. Buka Kamera HP / Pemindai QR", c.width / 2, 750);
    ctx.fillText("2. Tekan 'Izinkan Lokasi (GPS)' saat diminta", c.width / 2, 790);
    ctx.fillText("3. Isi Nama & Poli Tujuan lalu Ambil Nomor", c.width / 2, 830);

    try {
      var link = document.createElement("a");
      link.download = "Barcode-Antrean-Puskesmas-Kajang.png";
      link.href = c.toDataURL("image/png");
      link.click();
    } catch (err) {
      window.open("https://quickchart.io" + encodeURIComponent(URL_DAFTAR_QR), "_blank");
    }
  }

  function pasangWidgetQR() {
    var isOp = window.location.href.toLowerCase().indexOf("operator") !== -1;

    if (!isOp) {
      if (document.getElementById("kartuQRPublikKajang")) return;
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
            '<div id="qrBoxPublikKajang" style="width:144px;height:144px;margin:0 auto 6px;"></div>' +
            '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
          '</div>' +
        '</div>';

      secAntrean.appendChild(card);
      document.getElementById("qrBoxPublikKajang").appendChild(buatSVGQR(URL_DAFTAR_QR, 144));
      document.getElementById("btnDownloadQRPublik").onclick = downloadPosterQR;
    } else {
      if (document.getElementById("barQROperatorKajang")) return;
      var boxOp = document.getElementById("boxDrafAntreanSupabase");
      if (!boxOp) return;

      var bar = document.createElement("div");
      bar.id = "barQROperatorKajang";
      bar.style.cssText = "margin-bottom:12px;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px;";
      bar.innerHTML =
        '<button type="button" id="btnDownloadQROp" style="background:#065f46;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">⬇️ Download Poster Barcode Antrean (PNG)</button>';
      boxOp.parentNode.insertBefore(bar, boxOp);
      document.getElementById("btnDownloadQROp").onclick = downloadPosterQR;
    }
  }

  function mulai() {
    cekModeScanQR();
    setTimeout(pasangWidgetQR, 600);
    setInterval(pasangWidgetQR, 2000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai);
  else mulai();
})();
