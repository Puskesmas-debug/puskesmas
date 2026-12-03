(function () {
  var URL_DAFTAR_QR = "https://github.io";

  // --- ENCODER QR CODE CANVAS MANDIRI (VERSION 6-L, BEBAS ERROR) ---
  function generateQRCanvas(text, size) {
    var EXP = new Array(256), LOG = new Array(256);
    for (var i = 0; i < 8; i++) EXP[i] = 1 << i;
    for (var i = 8; i < 256; i++) EXP[i] = EXP[i - 4] ^ EXP[i - 5] ^ EXP[i - 6] ^ EXP[i - 8];
    for (var i = 0; i < 255; i++) LOG[EXP[i]] = i;
    function gexp(n) { while (n < 0) n += 255; while (n >= 256) n -= 255; return EXP[n]; }
    function polyMul(p1, p2) {
      var res = new Array(p1.length + p2.length - 1);
      for (var k = 0; k < res.length; k++) res[k] = 0;
      for (var i = 0; i < p1.length; i++)
        for (var j = 0; j < p2.length; j++)
          res[i + j] ^= gexp(LOG[p1[i]] + LOG[p2[j]]);
      return res;
    }

    var N = 41, dataPerBlock = 68, ecPerBlock = 18;
    var m = [];
    for (var r = 0; r < N; r++) { m[r] = []; for (var c = 0; c < N; c++) m[r][c] = null; }

    function finder(row, col) {
      for (var r = -1; r <= 7; r++) {
        for (var c = -1; c <= 7; c++) {
          if (row + r < 0 || row + r >= N || col + c < 0 || col + c >= N) continue;
          m[row + r][col + c] = (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
                                (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
                                (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        }
      }
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);

    for (var r = -2; r <= 2; r++)
      for (var c = -2; c <= 2; c++)
        m[34 + r][34 + c] = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));

    for (var i = 8; i < N - 8; i++) {
      if (m[6][i] === null) m[6][i] = (i % 2 === 0);
      if (m[i][6] === null) m[i][6] = (i % 2 === 0);
    }

    var fmt = 0x77c4;
    for (var i = 0; i < 15; i++) {
      var bit = ((fmt >> i) & 1) === 1;
      if (i < 6) m[i][8] = bit;
      else if (i < 8) m[i + 1][8] = bit;
      else m[N - 15 + i][8] = bit;
      if (i < 8) m[8][N - i - 1] = bit;
      else if (i < 9) m[8][15 - i] = bit;
      else m[8][14 - i] = bit;
    }
    m[N - 8][8] = true;

    var totalDataCW = dataPerBlock * 2;
    var bits = [];
    function pushBits(val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1); }
    pushBits(4, 4);
    pushBits(text.length, 8);
    for (var i = 0; i < text.length; i++) pushBits(text.charCodeAt(i) & 0xff, 8);
    pushBits(0, 4);
    while (bits.length % 8 !== 0) bits.push(0);
    var cw = [];
    for (var i = 0; i < bits.length; i += 8) {
      var v = 0;
      for (var b = 0; b < 8; b++) v = (v << 1) | bits[i + b];
      cw.push(v);
    }
    var padBytes = [0xec, 0x11], pi = 0;
    while (cw.length < totalDataCW) { cw.push(padBytes[pi % 2]); pi++; }

    var gen = new Array(1);
    gen[0] = 1;
    for (var i = 0; i < ecPerBlock; i++) {
      var term = new Array(2);
      term[0] = 1;
      term[1] = gexp(i);
      gen = polyMul(gen, term);
    }

    function calcEC(block) {
      var rem = block.slice();
      for (var i = 0; i < ecPerBlock; i++) rem.push(0);
      for (var i = 0; i < dataPerBlock; i++) {
        var factor = rem[i];
        if (factor !== 0) {
          for (var j = 0; j < gen.length; j++) rem[i + j] ^= gexp(LOG[gen[j]] + LOG[factor]);
        }
      }
      return rem.slice(dataPerBlock);
    }

    var b1 = cw.slice(0, dataPerBlock);
    var b2 = cw.slice(dataPerBlock, totalDataCW);
    var ec1 = calcEC(b1), ec2 = calcEC(b2);
    var allCW = [];
    for (var i = 0; i < dataPerBlock; i++) { allCW.push(b1[i]); allCW.push(b2[i]); }
    for (var i = 0; i < ecPerBlock; i++) { allCW.push(ec1[i]); allCW.push(ec2[i]); }

    var dir = -1, row = N - 1, bi = 0, totalBits = allCW.length * 8;
    for (var col = N - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (var c = 0; c < 2; c++) {
          if (m[row][col - c] === null) {
            var bitVal = false;
            if (bi < totalBits) {
              bitVal = ((allCW[bi >> 3] >> (7 - (bi & 7))) & 1) === 1;
              bi++;
            }
            if ((row + (col - c)) % 2 === 0) bitVal = !bitVal;
            m[row][col - c] = bitVal;
          }
        }
        row += dir;
        if (row < 0 || row >= N) { row -= dir; dir = -dir; break; }
      }
    }

    var cvs = document.createElement("canvas");
    cvs.width = size; cvs.height = size;
    var ctx = cvs.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    var pad = 6, cell = (size - pad * 2) / N;
    ctx.fillStyle = "#064e3b";
    for (var r = 0; r < N; r++)
      for (var c = 0; c < N; c++)
        if (m[r][c]) ctx.fillRect(Math.round(pad + c * cell), Math.round(pad + r * cell), Math.ceil(cell), Math.ceil(cell));
    return cvs;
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
    var qrCvs = generateQRCanvas(URL_DAFTAR_QR, 360);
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
    ctx.drawImage(qrCvs, 180, 320, 360, 360);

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
            '<div id="qrBoxPublikKajang" style="width:148px;height:148px;margin:0 auto 6px;"></div>' +
            '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
          '</div>' +
        '</div>';

      secAntrean.appendChild(card);
      document.getElementById("qrBoxPublikKajang").appendChild(generateQRCanvas(148));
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
    setTimeout(pasangWidgetQR, 500);
    setInterval(pasangWidgetQR, 2000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai);
  else mulai();
})();
