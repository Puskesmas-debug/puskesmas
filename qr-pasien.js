(function () {
  var URL_DAFTAR_QR = "https://github.io";

  // --- MESIN PEMBUAT QR CODE MANDIRI (100% LOKAL TANPA INTERNET/CDN) ---
  var QRUtil = {
    PATTERN_POSITION_TABLE: [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34]],
    G15: (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18: (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK: (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1),
    getBCHTypeInfo: function (data) {
      var d = data << 10;
      while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
        d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15)));
      }
      return ((data << 10) | d) ^ QRUtil.G15_MASK;
    },
    getBCHTypeNumber: function (data) {
      var d = data << 12;
      while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
        d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18)));
      }
      return (data << 12) | d;
    },
    getBCHDigit: function (data) {
      var digit = 0;
      while (data !== 0) { digit++; data >>>= 1; }
      return digit;
    },
    getPatternPosition: function (typeNumber) {
      return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1] || [];
    },
    getMask: function (maskPattern, i, j) {
      return (i + j) % 2 === 0;
    },
    getErrorCorrectPolynomial: function (errorCorrectLength) {
      var a = new QRPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i++) {
        a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
      }
      return a;
    },
    getLengthInBits: function (type) {
      return type < 10 ? 8 : 16;
    }
  };

  var QRMath = {
    EXP_TABLE: new Array(256),
    LOG_TABLE: new Array(256),
    glog: function (n) { return QRMath.LOG_TABLE[n]; },
    gexp: function (n) {
      while (n < 0) n += 255;
      while (n >= 256) n -= 255;
      return QRMath.EXP_TABLE[n];
    }
  };
  for (var i = 0; i < 8; i++) QRMath.EXP_TABLE[i] = 1 << i;
  for (var i = 8; i < 256; i++) QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
  for (var i = 0; i < 255; i++) QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;

  function QRPolynomial(num, shift) {
    var offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Array(num.length - offset + shift);
    for (var i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
  }
  QRPolynomial.prototype.get = function (index) { return this.num[index]; };
  QRPolynomial.prototype.getLength = function () { return this.num.length; };
  QRPolynomial.prototype.multiply = function (e) {
    var num = new Array(this.getLength() + e.getLength() - 1);
    for (var i = 0; i < this.getLength(); i++) {
      for (var j = 0; j < e.getLength(); j++) {
        num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
      }
    }
    return new QRPolynomial(num, 0);
  };
  QRPolynomial.prototype.mod = function (e) {
    if (this.getLength() - e.getLength() < 0) return this;
    var ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
    var num = new Array(this.getLength());
    for (var i = 0; i < this.getLength(); i++) num[i] = this.get(i);
    for (var i = 0; i < e.getLength(); i++) num[i] ^= QRMath.gexp(QRMath.glog(e.get(i)) + ratio);
    return new QRPolynomial(num, 0).mod(e);
  };

  function QRBitBuffer() { this.buffer = []; this.length = 0; }
  QRBitBuffer.prototype.get = function (index) {
    var bufIndex = Math.floor(index / 8);
    return ((this.buffer[bufIndex] >>> (7 - index % 8)) & 1) === 1;
  };
  QRBitBuffer.prototype.put = function (num, length) {
    for (var i = 0; i < length; i++) this.putBit(((num >>> (length - i - 1)) & 1) === 1);
  };
  QRBitBuffer.prototype.putBit = function (bit) {
    var bufIndex = Math.floor(this.length / 8);
    if (this.buffer.length <= bufIndex) this.buffer.push(0);
    if (bit) this.buffer[bufIndex] |= (0x80 >>> (this.length % 8));
    this.length++;
  };

  var RS_BLOCK_TABLE = [, [1, 44, 34], [1, 70, 55], [1, 100, 80], [1, 134, 108], [2, 86, 68]
  ];

  function buatMatriksQR(text) {
    var bytes = [];
    for (var i = 0; i < text.length; i++) bytes.push(text.charCodeAt(i) & 0xff);
    var typeNumber = 4;
    if (bytes.length > 78) typeNumber = 5;
    if (bytes.length > 106) typeNumber = 6;

    var moduleCount = typeNumber * 4 + 17;
    var modules = new Array(moduleCount);
    for (var r = 0; r < moduleCount; r++) {
      modules[r] = new Array(moduleCount);
      for (var c = 0; c < moduleCount; c++) modules[r][c] = null;
    }

    function setupPositionProbePattern(row, col) {
      for (var r = -1; r <= 7; r++) {
        if (row + r <= -1 || moduleCount <= row + r) continue;
        for (var c = -1; c <= 7; c++) {
          if (col + c <= -1 || moduleCount <= col + c) continue;
          modules[row + r][col + c] = (0 <= r && r <= 6 && (c === 0 || c === 6)) ||
            (0 <= c && c <= 6 && (r === 0 || r === 6)) || (2 <= r && r <= 4 && 2 <= c && c <= 4);
        }
      }
    }

    setupPositionProbePattern(0, 0);
    setupPositionProbePattern(moduleCount - 7, 0);
    setupPositionProbePattern(0, moduleCount - 7);

    var pos = QRUtil.getPatternPosition(typeNumber);
    for (var i = 0; i < pos.length; i++) {
      for (var j = 0; j < pos.length; j++) {
        var row = pos[i], col = pos[j];
        if (modules[row][col] !== null) continue;
        for (var r = -2; r <= 2; r++) {
          for (var c = -2; c <= 2; c++) {
            modules[row + r][col + c] = r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0);
          }
        }
      }
    }

    for (var i = 8; i < moduleCount - 8; i++) {
      if (modules[i][6] === null) modules[i][6] = (i % 2 === 0);
      if (modules[6][i] === null) modules[6][i] = (i % 2 === 0);
    }

    var bits = QRUtil.getBCHTypeInfo((1 << 3) | 0);
    for (var i = 0; i < 15; i++) {
      var mod = ((bits >> i) & 1) === 1;
      if (i < 6) modules[i][8] = mod;
      else if (i < 8) modules[i + 1][8] = mod;
      else modules[moduleCount - 15 + i][8] = mod;
      if (i < 8) modules[8][moduleCount - i - 1] = mod;
      else if (i < 9) modules[8][15 - i - 1 + 1] = mod;
      else modules[8][15 - i - 1] = mod;
    }
    modules[moduleCount - 8][8] = true;

    var rs = RS_BLOCK_TABLE[typeNumber - 1];
    var blockCount = rs[0], totalCount = rs[1], dataCount = rs[2];
    var buffer = new QRBitBuffer();
    buffer.put(4, 4);
    buffer.put(bytes.length, QRUtil.getLengthInBits(typeNumber));
    for (var i = 0; i < bytes.length; i++) buffer.put(bytes[i], 8);
    var totalDataBytes = blockCount * dataCount;
    if (buffer.length + 4 <= totalDataBytes * 8) buffer.put(0, 4);
    while (buffer.length % 8 !== 0) buffer.putBit(false);
    while (buffer.buffer.length < totalDataBytes) {
      buffer.put(0xec, 8);
      if (buffer.buffer.length >= totalDataBytes) break;
      buffer.put(0x11, 8);
    }

    var ecCount = totalCount - dataCount;
    var dcdata = [], ecdata = [], offset = 0;
    for (var b = 0; b < blockCount; b++) {
      dcdata[b] = buffer.buffer.slice(offset, offset + dataCount);
      offset += dataCount;
      var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
      var rawPoly = new QRPolynomial(dcdata[b], rsPoly.getLength() - 1);
      var modPoly = rawPoly.mod(rsPoly);
      ecdata[b] = new Array(rsPoly.getLength() - 1);
      for (var i = 0; i < ecdata[b].length; i++) {
        var modIndex = i + modPoly.getLength() - ecdata[b].length;
        ecdata[b][i] = (modIndex >= 0) ? modPoly.get(modIndex) : 0;
      }
    }

    var data = [];
    for (var i = 0; i < dataCount; i++) for (var b = 0; b < blockCount; b++) data.push(dcdata[b][i]);
    for (var i = 0; i < ecCount; i++) for (var b = 0; b < blockCount; b++) data.push(ecdata[b][i]);

    var inc = -1, row = moduleCount - 1, bitIndex = 7, byteIndex = 0;
    for (var col = moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (var c = 0; c < 2; c++) {
          if (modules[row][col - c] === null) {
            var dark = false;
            if (byteIndex < data.length) dark = (((data[byteIndex] >>> bitIndex) & 1) === 1);
            if (QRUtil.getMask(0, row, col - c)) dark = !dark;
            modules[row][col - c] = dark;
            bitIndex--;
            if (bitIndex === -1) { byteIndex++; bitIndex = 7; }
          }
        }
        row += inc;
        if (row < 0 || moduleCount <= row) { row -= inc; inc = -inc; break; }
      }
    }
    return modules;
  }

  function renderQRCanvas(ukuranPx) {
    var mat = buatMatriksQR(URL_DAFTAR_QR);
    var n = mat.length;
    var canvas = document.createElement("canvas");
    canvas.width = ukuranPx;
    canvas.height = ukuranPx;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, ukuranPx, ukuranPx);
    var pad = 8;
    var cell = (ukuranPx - pad * 2) / n;
    ctx.fillStyle = "#064e3b";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (mat[r][c]) {
          ctx.fillRect(Math.round(pad + c * cell), Math.round(pad + r * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    return canvas;
  }

  // --- 1. JIKA DIBUKA LEWAT SCAN QR (?mode=qr) ---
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
    var qrCvs = renderQRCanvas(360);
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
            '<div id="qrCanvasPublikKajang" style="width:144px;height:144px;display:flex;align-items:center;justify-content:center;margin:0 auto 6px;"></div>' +
            '<div style="font-size:11px;font-weight:800;color:#065f46;">SCAN UNTUK ANTREAN</div>' +
          '</div>' +
        '</div>';

      secAntrean.appendChild(card);
      document.getElementById("qrCanvasPublikKajang").appendChild(renderQRCanvas(144));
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
