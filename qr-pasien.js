(function () {
  var IMG_QR_GITHUB = "barcode-antrean.png?v=1";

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
    var win = window.open("", "_blank");
    if (!win) return;
    win.document.write(
      '<html><head><title>Cetak Poster Barcode - BLUD UPT Puskesmas Kajang</title></head>' +
      '<body style="font-family:sans-serif;text-align:center;padding:30px;">' +
        '<div style="max-width:480px;margin:0 auto;border:4px solid #065f46;border-radius:18px;padding:28px;">' +
          '<h2 style="margin:0 0 6px;color:#065f46;">BLUD UPT PUSKESMAS KAJANG</h2>' +
          '<p style="margin:0 0 18px;color:#475569;font-size:13px;">Tanah Jaya, Kec. Kajang, Kab. Bulukumba</p>' +
          '<div style="background:#ecfdf5;padding:10px;border-radius:10px;font-weight:bold;color:#065f46;margin-bottom:18px;">SCAN BARCODE ANTREAN ONLINE</div>' +
          '<img src="' + IMG_QR_GITHUB + '" style="width:260px;height:260px;border:1px solid #cbd5e1;padding:10px;border-radius:12px;"><br><br>' +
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
          '<img src="' + IMG_QR_GITHUB + '" alt="Barcode Antrean Puskesmas Kajang" style="width:144px;height:144px;display:block;margin:0 auto 6px;">' +
          '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
        '</div>' +
      '</div>';
    sec.appendChild(card);
    document.getElementById("btnDownloadQRPublik").onclick = downloadPosterQR;
  }

  cekModeScanQR();
  setTimeout(pasangWidgetQR, 500);
  setInterval(pasangWidgetQR, 2000);
  function perbaikiTombolGoogleMaps() {
    var linkMaps = "https://google.com" + "/maps/search/?api=1&query=UPT+Puskesmas+Kajang+Bulukumba";
    var tombols = document.querySelectorAll("a, button");
    for (var i = 0; i < tombols.length; i++) {
      var txt = (tombols[i].textContent || "").trim();
      if (/Petunjuk Arah|Google Maps/i.test(txt)) {
        if (tombols[i].tagName === "A") {
          tombols[i].setAttribute("href", linkMaps);
          tombols[i].setAttribute("target", "_blank");
          tombols[i].setAttribute("rel", "noopener noreferrer");
          tombols[i].onclick = null;
        } else {
          tombols[i].onclick = function () {
            window.location.assign(linkMaps);
          };
        }
      }
    }
  }
  setTimeout(perbaikiTombolGoogleMaps, 800);
  setInterval(perbaikiTombolGoogleMaps, 2500);
})();
