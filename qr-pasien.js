(function () {
  var URL_DAFTAR_QR = "https://github.io";
  var IMG_QR = "https://qrserver.com" + encodeURIComponent(URL_DAFTAR_QR);

  // 1. JIKA HALAMAN DIBUKA LEWAT SCAN QR CODE (?mode=qr)
  function cekModeScanQR() {
    if (window.location.search.indexOf("mode=qr") === -1) return;

    // Paksa baca GPS presisi tinggi segera setelah scan QR
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function () {}, function () {}, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });
    }

    // Gulir otomatis ke bagian form pendaftaran & tampilkan banner sambutan QR
    setTimeout(function () {
      var formSec = document.getElementById("antrean") || document.querySelector('button[onclick*="ambilAntrean"]');
      if (formSec) {
        formSec.scrollIntoView({ behavior: "smooth", block: "center" });
        if (!document.getElementById("bannerScanQRKajang")) {
          var banner = document.createElement("div");
          banner.id = "bannerScanQRKajang";
          banner.style.cssText = "background:#ecfdf5;border:1px solid #10b981;color:#065f46;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:700;margin-bottom:12px;text-align:center;";
          banner.innerHTML = "✅ Mode Scan QR Aktif — Izinkan akses lokasi (GPS) di HP Anda lalu isi data pendaftaran.";
          var parent = formSec.closest("form, .card, div") || formSec.parentNode;
          if (parent) parent.insertBefore(banner, parent.firstChild);
        }
      }
    }, 800);
  }

  // 2. TAMPILKAN KARTU QR CODE DI HALAMAN DEPAN & TOMBOL CETAK DI OPERATOR
  function pasangWidgetQR() {
    var isOp = window.location.href.toLowerCase().indexOf("operator") !== -1;

    if (!isOp) {
      // Pasang kartu mini QR Code di atas kolom komentar / bawah peta pada halaman depan
      if (document.getElementById("kartuQRPublikKajang")) return;
      var target = document.getElementById("boxDaruratUlasanKajang") || document.querySelector("footer");
      if (!target || !target.parentNode) return;

      var card = document.createElement("div");
      card.id = "kartuQRPublikKajang";
      card.style.cssText = "max-width:1100px;margin:20px auto 0;padding:0 16px;font-family:system-ui,-apple-system,sans-serif;";
      card.innerHTML =
        '<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:16px;padding:18px 22px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;box-shadow:0 4px 12px rgba(15,23,42,0.05);">' +
          '<div style="flex:1;min-width:230px;">' +
            '<div style="font-size:16px;font-weight:800;color:#065f46;margin-bottom:4px;">📱 Daftar Antrean Cepat via Scan Barcode (QR Code)</div>' +
            '<div style="font-size:13px;color:#475569;line-height:1.5;">Arahkan kamera HP atau pemindai QR ke barcode di samping untuk langsung membuka formulir antrean & mengaktifkan deteksi lokasi otomatis.</div>' +
          '</div>' +
          '<div style="text-align:center;background:#f8fafc;padding:10px;border:1px solid #e2e8f0;border-radius:12px;">' +
            '<img src="' + IMG_QR + '" alt="QR Code Antrean UPT Puskesmas Kajang" style="width:120px;height:120px;display:block;margin:0 auto 6px;">' +
            '<span style="font-size:11px;font-weight:700;color:#0f172a;">Scan untuk Ambil Antrean</span>' +
          '</div>' +
        '</div>';
      target.parentNode.insertBefore(card, target);
    } else {
      // Pasang tombol Cetak Poster QR Code di Panel Operator
      if (document.getElementById("btnCetakQRKajang")) return;
      var boxOp = document.getElementById("boxDrafAntreanSupabase");
      if (!boxOp) return;

      var bar = document.createElement("div");
      bar.style.cssText = "margin-bottom:12px;display:flex;justify-content:flex-end;";
      bar.innerHTML =
        '<button type="button" id="btnCetakQRKajang" style="background:#065f46;color:#fff;border:none;padding:9px 14px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">🖨️ Cetak Poster Barcode (QR) Meja Pendaftaran</button>';
      boxOp.parentNode.insertBefore(bar, boxOp);

      document.getElementById("btnCetakQRKajang").onclick = function () {
        var win = window.open("", "_blank");
        win.document.write(
          '<html><head><title>Cetak QR Code Antrean - BLUD UPT Puskesmas Kajang</title></head>' +
          '<body style="font-family:system-ui,sans-serif;text-align:center;padding:40px;">' +
            '<div style="max-width:520px;margin:0 auto;border:3px solid #065f46;border-radius:20px;padding:32px;">' +
              '<h2 style="margin:0 0 6px;color:#065f46;">BLUD UPT PUSKESMAS KAJANG</h2>' +
              '<p style="margin:0 0 22px;color:#475569;font-size:14px;">Jl. Pendidikan, Kel. Tanah Jaya, Kec. Kajang, Kab. Bulukumba</p>' +
              '<div style="background:#ecfdf5;padding:12px;border-radius:12px;font-weight:800;color:#065f46;font-size:16px;margin-bottom:20px;">SCAN BARCODE DI BAWAH INI UNTUK PENDAFTARAN ANTREAN ONLINE</div>' +
              '<img src="' + IMG_QR + '" style="width:280px;height:280px;margin:0 auto 18px;display:block;border:1px solid #cbd5e1;padding:10px;border-radius:14px;">' +
              '<p style="font-size:14px;color:#1e293b;line-height:1.6;">1. Buka Kamera HP / Pemindai QR<br>2. Arahkan ke Barcode di atas & buka tautan<br>3. Tekan <strong>Izinkan Lokasi (GPS)</strong> & isi data pasien</p>' +
            '</div>' +
            '<script>window.onload=function(){window.print();};<\/script>' +
          '</body></html>'
        );
        win.document.close();
      };
    }
  }

  function mulai() {
    cekModeScanQR();
    setTimeout(pasangWidgetQR, 1000);
    setInterval(pasangWidgetQR, 3000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai);
  else mulai();
})();
