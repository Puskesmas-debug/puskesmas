(function () {
  var URL_QR = "https://github.io";

  function buatSvgQRAsli(text, ukuranPx) {
    var EXP = [], LOG = [];
    for (var i = 0; i < 8; i++) EXP[i] = 1 << i;
    for (var i = 8; i < 256; i++) EXP[i] = EXP[i - 4] ^ EXP[i - 5] ^ EXP[i - 6] ^ EXP[i - 8];
    for (var i = 0; i < 255; i++) LOG[EXP[i]] = i;

    function gexp(n) {
      while (n < 0) n += 255;
      while (n >= 256) n -= 255;
      return EXP[n];
    }

    function polyMul(p1, p2) {
      var res = [];
      for (var k = 0; k < p1.length + p2.length - 1; k++) res[k] = 0;
      for (var i = 0; i < p1.length; i++) {
        for (var j = 0; j < p2.length; j++) {
          res[i + j] ^= gexp(LOG[p1[i]] + LOG[p2[j]]);
        }
      }
      return res;
    }

    var N = 41, dataPerBlock = 68, ecPerBlock = 18;
    var m = [];
    for (var r = 0; r < N; r++) {
      m[r] = [];
      for (var c = 0; c < N; c++) m[r][c] = null;
    }

    function finder(row, col) {
      for (var r = -1; r <= 7; r++) {
        for (var c = -1; c <= 7; c++) {
          if (row + r < 0 || row + r >= N || col + c < 0 || col + c >= N) continue;
          m[row + r][col + c] =
            (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        }
      }
    }
    finder(0, 0);
    finder(N - 7, 0);
    finder(0, N - 7);

    for (var r = -2; r <= 2; r++) {
      for (var c = -2; c <= 2; c++) {
        m[34 + r][34 + c] = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      }
    }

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
    function pushBits(val, len) {
      for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1);
    }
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
    while (cw.length < totalDataCW) {
      cw.push(padBytes[pi % 2]);
      pi++;
    }

    var gen = new Array(1); gen[0] = 1;
    for (var i = 0; i < ecPerBlock; i++) {
      gen = polyMul(gen, [1, gexp(i)]);
    }

    function calcEC(block) {
      var rem = block.slice();
      for (var i = 0; i < ecPerBlock; i++) rem.push(0);
      for (var i = 0; i < dataPerBlock; i++) {
        var factor = rem[i];
        if (factor !== 0) {
          for (var j = 0; j < gen.length; j++) {
            rem[i + j] ^= gexp(LOG[gen[j]] + LOG[factor]);
          }
        }
      }
      return rem.slice(dataPerBlock);
    }

    var b1 = cw.slice(0, dataPerBlock);
    var b2 = cw.slice(dataPerBlock, totalDataCW);
    var ec1 = calcEC(b1);
    var ec2 = calcEC(b2);

    var allCW = [];
    for (var i = 0; i < dataPerBlock; i++) {
      allCW.push(b1[i]);
      allCW.push(b2[i]);
    }
    for (var i = 0; i < ecPerBlock; i++) {
      allCW.push(ec1[i]);
      allCW.push(ec2[i]);
    }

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
        if (row < 0 || row >= N) {
          row -= dir;
          dir = -dir;
          break;
        }
      }
    }

    var rects = "";
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (m[r][c]) {
          rects += '<rect x="' + (c + 2) + '" y="' + (r + 2) + '" width="1" height="1" fill="#064e3b"/>';
        }
      }
    }
    return '<svg xmlns="http://w3.org" viewBox="0 0 ' + (N + 4) + ' ' + (N + 4) + '" width="' + ukuranPx + '" height="' + ukuranPx + '" style="display:block;margin:0 auto 6px;shape-rendering:crispEdges;"><rect width="100%" height="100%" fill="#ffffff"/>' + rects + '</svg>';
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
    var isiQR = buatSvgQRAsli(URL_QR, 250);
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
          '<div id="wadahSvgQRKajang" style="width:144px;height:144px;margin:0 auto 6px;">' + buatSvgQRAsli(URL_QR, 144) + '</div>' +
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
