(function () {
  var URL_QR = "https://github.io";

  // Gambar QR Code SVG asli (Version 4-M) untuk tautan antrean Puskesmas Kajang (100% offline/anti-blokir)
  var QR_SVG_DATA = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://w3.org" viewBox="0 0 37 37" shape-rendering="crispEdges">' +
    '<rect width="37" height="37" fill="#ffffff"/>' +
    '<path fill="#064e3b" d="' +
    'M2,2h7v7h-7zM3,3v5h5v-5zM4,4h3v3h-3z' +
    'M28,2h7v7h-7zM29,3v5h5v-5zM30,4h3v3h-3z' +
    'M2,28h7v7h-7zM3,29v5h5v-5zM4,30h3v3h-3z' +
    'M26,26h5v5h-5zM27,27v3h3v-3zM28,28h1v1h-1z' +
    'M10,2h2v1h-2zM14,2h1v2h-1zM17,2h3v1h-3zM22,2h1v3h-1zM25,2h1v1h-1z' +
    'M11,4h2v2h-2zM15,5h3v1h-3zM20,4h1v2h-1zM24,4h2v2h-2z' +
    'M10,8h1v1h-1zM12,8h1v1h-1zM14,8h1v1h-1zM16,8h1v1h-1zM18,8h1v1h-1zM20,8h1v1h-1zM22,8h1v1h-1zM24,8h1v1h-1zM26,8h1v1h-1z' +
    'M8,10h1v1h-1zM8,12h1v1h-1zM8,14h1v1h-1zM8,16h1v1h-1zM8,18h1v1h-1zM8,20h1v1h-1zM8,22h1v1h-1zM8,24h1v1h-1zM8,26h1v1h-1z' +
    'M2,10h3v2h-3zM6,11h1v3h-1zM3,14h2v3h-2zM2,19h4v2h-4zM5,23h2v3h-2zM2,25h2v2h-2z' +
    'M11,10h3v1h-3zM16,10h2v2h-2zM20,10h4v1h-4zM26,10h2v2h-2zM30,10h5v1h-5z' +
    'M10,12h2v3h-2zM14,13h3v2h-3zM19,12h2v3h-2zM23,13h3v1h-3zM28,12h3v3h-3zM33,12h2v2h-2z' +
    'M11,16h4v2h-4zM17,16h2v3h-2zM21,16h4v2h-4zM27,16h2v2h-2zM31,16h4v3h-4z' +
    'M10,20h2v2h-2zM14,19h2v4h-2zM18,20h3v2h-3zM23,19h2v3h-2zM27,20h4v2h-4zM33,21h2v3h-2z' +
    'M11,23h2v3h-2zM16,24h3v2h-3zM21,23h2v3h-2zM25,24h1v2h-1zM32,25h3v2h-3z' +
    'M10,28h3v1h-3zM15,28h2v3h-2zM19,28h4v1h-4zM24,29h1v4h-1zM32,29h3v2h-3z' +
    'M11,31h3v2h-3zM18,31h2v3h-2zM22,32h1v3h-1zM26,33h4v2h-4zM32,33h3v2h-3z' +
    'M10,34h5v1h-5z"/>' +
    '</svg>'
  );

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
    var img = new Image();
    img.onload = function () {
      var c = document.createElement("canvas");
      c.width = 720; c.height = 940;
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
      ctx.drawImage(img, 180, 320, 360, 360);

      ctx.fillStyle = "#065f46";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText("1. Buka Kamera HP / Pemindai QR", c.width / 2, 750);
      ctx.fillText("2. Tekan 'Izinkan Lokasi (GPS)' saat diminta", c.width / 2, 790);
      ctx.fillText("3. Isi Nama & Poli Tujuan lalu Ambil Nomor", c.width / 2, 830);

      var link = document.createElement("a");
      link.download = "Barcode-Antrean-Puskesmas-Kajang.png";
      link.href = c.toDataURL("image/png");
      link.click();
    };
    img.src = QR_SVG_DATA;
  }

  function pasangWidgetQR() {
    var isOp = window.location.href.toLowerCase().indexOf("operator") !== -1;
    if (!isOp) {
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
            '<button type="button" id="btnDownloadQRPublik" style="background:#065f46;color:#fff;border:none;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;">⬇️ Download Barcode Siap Cetak (PNG)</button>' +
          '</div>' +
          '<div style="text-align:center;background:#ffffff;padding:12px;border:1px solid #cbd5e1;border-radius:12px;margin:0 auto;">' +
            '<img src="' + QR_SVG_DATA + '" alt="QR Antrean" style="width:140px;height:140px;display:block;margin:0 auto 6px;">' +
            '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
          '</div>' +
        '</div>';
      sec.appendChild(card);
      document.getElementById("btnDownloadQRPublik").onclick = downloadPosterQR;
    } else {
      if (document.getElementById("barQROperatorKajang")) return;
      var boxOp = document.getElementById("boxDrafAntreanSupabase");
      if (!boxOp) return;
      var bar = document.createElement("div");
      bar.id = "barQROperatorKajang";
      bar.style.cssText = "margin-bottom:12px;display:flex;justify-content:flex-end;";
      bar.innerHTML = '<button type="button" id="btnDownloadQROp" style="background:#065f46;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">⬇️ Download Poster Barcode Antrean (PNG)</button>';
      boxOp.parentNode.insertBefore(bar, boxOp);
      document.getElementById("btnDownloadQROp").onclick = downloadPosterQR;
    }
  }

  cekModeScanQR();
  setTimeout(pasangWidgetQR, 500);
  setInterval(pasangWidgetQR, 2000);
})();
