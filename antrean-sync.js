(function () {
  var SB_ANTREAN = "https:" + "//utmsghibhurnqcjupxnp.supabase.co/rest/v1/antrean_kajang";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV0bXNnaGliaHVybnFjanVweG5wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5OTkxNTAsImV4cCI6MjExMTU3NTE1MH0.DNZL2utOnx6zkAqNM2Q7Pt8ZbrunV8jDJmUhtWTjRgI";
  var HDR = {
    "apikey": SB_KEY,
    "Authorization": "Bearer " + SB_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };

  var cachedLat = "", cachedLng = "", bestAcc = 999999, gpsSatelitOk = false;
  function cadanganJaringan(urls, idx) {
    if (gpsSatelitOk || cachedLat || idx >= urls.length) return;
    fetch(urls[idx])
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var lat = d && (d.latitude || d.lat);
        var lng = d && (d.longitude || d.lon);
        if (!gpsSatelitOk && lat && lng) {
          cachedLat = Number(lat).toFixed(6);
          cachedLng = Number(lng).toFixed(6);
        } else {
          cadanganJaringan(urls, idx + 1);
        }
      })
      .catch(function () {
        cadanganJaringan(urls, idx + 1);
      });
  }

  if (window.location.href.toLowerCase().indexOf("operator") === -1) {
    if (navigator.geolocation) {
      navigator.geolocation.watchPosition(function (pos) {
        if (pos.coords.accuracy <= bestAcc || !gpsSatelitOk) {
          bestAcc = pos.coords.accuracy;
          cachedLat = pos.coords.latitude.toFixed(6);
          cachedLng = pos.coords.longitude.toFixed(6);
          gpsSatelitOk = true;
        }
      }, function () {}, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    }
    setTimeout(function () {
      if (!gpsSatelitOk && !cachedLat) {
        cadanganJaringan([
          "https://ipwho.is",
          "https://geojs.io",
          "https://ipapi.co" + "/json/"
        ], 0);
      }
    }, 6000);
  }

function pasangFormPublik() {
  var btnAmbil = document.querySelector('button[onclick*="ambilAntrean"]');
  if (!btnAmbil || document.getElementById("inputAlamatKajang")) return;

    var formBox = btnAmbil.parentNode;
    var divAlamat = document.createElement("div");
    divAlamat.style.cssText = "margin-bottom:14px;text-align:left;";
    divAlamat.innerHTML =
      '<label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:6px;">Alamat / Dusun / Desa</label>' +
      '<input type="text" id="inputAlamatKajang" placeholder="Contoh: Dusun Tanah Jaya, Kec. Kajang" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box;" />';

    var keluhanEl = formBox.querySelector("textarea");
    var targetSisip = keluhanEl ? keluhanEl.parentNode : btnAmbil;
    if (targetSisip && targetSisip.parentNode === formBox) {
      formBox.insertBefore(divAlamat, targetSisip);
    } else {
      formBox.insertBefore(divAlamat, btnAmbil);
    }
  }

  function simpanKeSupabase(nama, alamat, bayar, poli, nomor, lat, lng) {
    var now = new Date();
    var bln = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    var waktu = now.getDate() + " " + bln[now.getMonth()] + " " + now.getFullYear() + " • " +
                ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2) + " WITA";

    var row = { nomor: nomor, nama: nama, alamat: alamat, poli: poli, bayar: bayar, waktu: waktu, lat: lat, lng: lng };
    fetch(SB_ANTREAN, {
      method: "POST",
      headers: HDR,
      body: JSON.stringify(row)
    });
  }

  var ketikanAlamat = "";
  var pilihanBayar = "BPJS";

  document.addEventListener("input", function (e) {
    if (e.target && e.target.id === "inputAlamatKajang") {
      ketikanAlamat = (e.target.value || "").trim();
    }
  }, true);

  document.addEventListener("change", function (e) {
    if (e.target && e.target.id === "jenisBayar") {
      pilihanBayar = (e.target.value || "").indexOf("Umum") !== -1 ? "Umum" : "BPJS";
    }
  }, true);

  var tiketTerakhirTerkirim = "";

  setInterval(function () {
    if (window.location.href.toLowerCase().indexOf("operator") !== -1) return;
    var kotak = document.getElementById("kotakTiket");
    if (!kotak || kotak.offsetParent === null) return;

    var teks = (kotak.innerText || kotak.textContent || "").trim();
    var mNomor = teks.match(/\b([A-Z]-\d{3})\b/);
    if (!mNomor) return;

    var nomor = mNomor[1];
    var baris = teks.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    var barisIdentitas = "";
    for (var i = 0; i < baris.length; i++) {
      if (baris[i].indexOf("(") !== -1 && baris[i].indexOf(")") !== -1 && baris[i].indexOf(nomor) === -1) {
        barisIdentitas = baris[i];
        break;
      }
    }

    var nama = "Pasien";
    var poli = "Poli Umum";
    if (barisIdentitas) {
      var idxBuka = barisIdentitas.lastIndexOf("(");
      nama = barisIdentitas.substring(0, idxBuka).trim() || "Pasien";
      poli = barisIdentitas.substring(idxBuka + 1, barisIdentitas.lastIndexOf(")")).trim() || "Poli Umum";
    }

    var kunciUnik = nomor + "|" + nama + "|" + poli;
    if (kunciUnik === tiketTerakhirTerkirim) return;
    tiketTerakhirTerkirim = kunciUnik;

    var alamatFinal = ketikanAlamat || "Kec. Kajang";
    var bayarFinal = pilihanBayar || "BPJS";
    ketikanAlamat = "";

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          simpanKeSupabase(nama, alamatFinal, bayarFinal, poli, nomor, pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6));
        },
        function () {
      simpanKeSupabase(nama, alamatFinal, bayarFinal, poli, nomor, cachedLat, cachedLng);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      simpanKeSupabase(nama, alamatFinal, bayarFinal, poli, nomor, cachedLat, cachedLng);
    }
  }, 600);

  document.addEventListener("click", function (e) {
    var el = e.target && e.target.closest("a, button");
    if (!el) return;
    var teks = (el.textContent || "").trim();
    if (teks === "Login Operator" || teks === "Login Petugas") {
      e.preventDefault();
      e.stopImmediatePropagation();
      window.location.href = "operator.html";
    }
  }, true);

  function cariKoordinatDraf(r) {
    var kandidat = [
      r.lat && r.lng ? String(r.lat) + ", " + String(r.lng) : "",
      r.bayar || "",
      r.alamat || ""
    ];
    for (var i = 0; i < kandidat.length; i++) {
      var match = String(kandidat[i]).match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
      if (match) return match[1] + ", " + match[2];
    }
    return "";
  }

  function renderTabelOperator(rows) {
    rows = (rows || []).filter(function (x) { return x.poli !== "ULASAN_PUBLIK" && x.poli !== "GPS_PUSTU_APK" && x.poli !== "UNLOCK_GPS_APK"; });
    var tb = document.getElementById("tbDrafAntreanOperator");
    var cnt = document.getElementById("cntDrafAntreanOperator");
    if (!tb) return;
    if (cnt) cnt.textContent = rows.length + " Pengaduan";

    if (rows.length === 0) {
      tb.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:18px;color:#64748b;">Belum ada pengaduan atau komentar masyarakat masuk.</td></tr>';
      return;
    }

    var html = "";
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var koordinatGPS = cariKoordinatDraf(r);
      var linkPeta = "https://" + "google.com/maps?q=" + encodeURIComponent(koordinatGPS);
      var gpsBtn = koordinatGPS
        ? '<a href="' + linkPeta + '" target="_blank" rel="noopener noreferrer" style="background:#0284c7;color:#fff;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:700;text-decoration:none;margin-right:6px;">📍 Buka Peta</a>'
        : '<span style="font-size:11px;color:#94a3b8;margin-right:6px;">GPS Off</span>';

      html +=
        '<tr style="border-bottom:1px solid #e2e8f0;">' +
          '<td style="padding:10px 12px;font-weight:bold;color:#059669;">' + (r.nomor || "-") + '</td>' +
          '<td style="padding:10px 12px;font-weight:600;color:#0f172a;">' + (r.nama || "-") + '</td>' +
          '<td style="padding:10px 12px;color:#334155;">' + (r.alamat || "-") + '</td>' +
          '<td style="padding:10px 12px;color:#334155;">' + (r.poli || "-") + '</td>' +
          '<td style="padding:10px 12px;font-size:12px;color:#475569;">' + (koordinatGPS || r.bayar || "-") + '</td>' +
          '<td style="padding:10px 12px;font-size:12px;color:#475569;">' + (r.waktu || "-") + '</td>' +
          '<td style="padding:10px 12px;text-align:center;white-space:nowrap;">' +
            gpsBtn +
            '<button type="button" data-id="' + r.id + '" data-nama="' + (r.nama || "") + '" class="btnHapusAntreanOp" style="background:#ef4444;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">Hapus</button>' +
          '</td>' +
        '</tr>';
    }
    tb.innerHTML = html;

    var btns = tb.querySelectorAll(".btnHapusAntreanOp");
    for (var j = 0; j < btns.length; j++) {
      btns[j].onclick = function () {
        var id = this.getAttribute("data-id");
        var nama = this.getAttribute("data-nama");
        if (!confirm("Hapus data antrean atas nama " + nama + "?")) return;
        fetch(SB_ANTREAN + "?id=eq." + id, {
          method: "DELETE",
          headers: HDR
        }).then(muatDataOperator);
      };
    }
  }

  function muatDataOperator() {
  fetch(SB_ANTREAN + "?select=*&poli=not.in.(GPS_PUSTU_APK,UNLOCK_GPS_APK,ULASAN_PUBLIK)&order=id.desc&limit=100", {
      headers: HDR
    })
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (data) {
        if (Array.isArray(data)) renderTabelOperator(data);
      });
  }

  function pasangBoxOperator() {
    if (window.location.href.toLowerCase().indexOf("operator") === -1) return;

    var semuaBtn = document.querySelectorAll("button");
    for (var k = 0; k < semuaBtn.length; k++) {
      if ((semuaBtn[k].textContent || "").indexOf("Masuk Panel Monitoring") !== -1 && semuaBtn[k].offsetParent !== null) {
        return;
      }
    }

    if (document.getElementById("boxDrafAntreanOperator")) return;

    var container = document.querySelector("main, .container, body");
    var box = document.createElement("div");
    box.id = "boxDrafAntreanOperator";
    box.style.cssText = "max-width:1200px;margin:24px auto;padding:20px;background:#ffffff;border:1px solid #cbd5e1;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.05);";
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">' +
        '<div>' +
          '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:bold;">🔒 PRIVASI KHUSUS OPERATOR</span>' +
          '<h3 style="margin:6px 0 0;font-size:18px;color:#0f172a;">📢 Draf Pengaduan &amp; Komentar Masyarakat</h3>' +
          '<p style="margin:2px 0 0;font-size:12px;color:#64748b;">Tersinkron real-time dari server Supabase (Komentar/Aduan, Kategori, Waktu, serta Titik Lokasi GPS Pengadu).</p>' +
        '</div>' +
        '<span id="cntDrafAntreanOperator" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:5px 12px;border-radius:20px;font-size:12px;font-weight:700;">0 Pengaduan</span>' +
      '</div>' +
      '<div style="overflow-x:auto;border:1px solid #e2e8f0;border-radius:10px;">' +
        '<table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">' +
          '<thead style="background:#f8fafc;color:#475569;border-bottom:1px solid #e2e8f0;">' +
            '<tr>' +
              '<th style="padding:10px 12px;">Kode Tiket</th>' +
              '<th style="padding:10px 12px;">Nama &amp; No. WA</th>' +
              '<th style="padding:10px 12px;">Komentar / Isi Aduan</th>' +
              '<th style="padding:10px 12px;">Kategori Layanan</th>' +
              '<th style="padding:10px 12px;">Titik GPS</th>' +
              '<th style="padding:10px 12px;">Tanggal &amp; Jam</th>' +
              '<th style="padding:10px 12px;text-align:center;">Lokasi GPS & Hapus</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="tbDrafAntreanOperator"></tbody>' +
        '</table>' +
      '</div>';

    container.appendChild(box);
    muatDataOperator();
    setInterval(muatDataOperator, 4000);
  }
  setInterval(pasangFormPublik, 800);
  setInterval(pasangBoxOperator, 800);

  function sinkronAngkaBeranda() {
    if (window.location.href.toLowerCase().indexOf("operator") !== -1) return;
    fetch(SB_URL + "?select=nomor,poli,waktu&poli=not.in.(GPS_PUSTU_APK,UNLOCK_GPS_APK,ULASAN_PUBLIK)&order=id.desc", { headers: HDR })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        var elNomor = document.getElementById("displayNomorTerakhir") || document.querySelector(".antrean-terakhir, #nomorTerakhir");
        var elTotal = document.getElementById("displayTotalPasien") || document.querySelector(".total-pasien, #totalPasien");
        var elPoli = document.getElementById("displayPoliTerakhir") || document.querySelector(".poli-terakhir, #poliTerakhir");

        var semuaKartu = document.querySelectorAll("div, h2, h3, p, span");
        for (var i = 0; i < semuaKartu.length; i++) {
          var txt = (semuaKartu[i].textContent || "").trim();
          if (/^[A-D]-\d{3}$/.test(txt) && semuaKartu[i].children.length === 0) {
            elNomor = semuaKartu[i];
          }
        }

        if (rows.length === 0) {
          if (elNomor) elNomor.textContent = "A-000";
          if (elTotal) elTotal.textContent = "0";
          if (elPoli) elPoli.textContent = "Belum Ada";
        } else {
          if (elNomor) elNomor.textContent = rows[0].nomor || "A-000";
          if (elTotal) elTotal.textContent = String(rows.length);
          if (elPoli) elPoli.textContent = rows[0].poli || "Poli Umum";
        }
      })
      .catch(function () {});
  }

  setTimeout(sinkronAngkaBeranda, 800);
  setInterval(sinkronAngkaBeranda, 4000);

  function syncKartuAtasOperator() {
    if (window.location.href.toLowerCase().indexOf("operator") === -1) return;
    fetch(SB_ANTREAN + "?select=id&poli=not.in.(GPS_PUSTU_APK,UNLOCK_GPS_APK,ULASAN_PUBLIK)", { headers: HDR })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        var cards = document.querySelectorAll("div, h1, h2, h3, p, span");
        for (var i = 0; i < cards.length; i++) {
          var p = cards[i].parentElement;
          if (p && /Antrean Pasien Hari Ini/i.test(p.textContent) && /^\d+$/.test(cards[i].textContent.trim()) && cards[i].children.length === 0) {
            cards[i].textContent = String(rows.length);
          }
        }
      }).catch(function () {});
  }
  setTimeout(syncKartuAtasOperator, 800);
  setInterval(syncKartuAtasOperator, 3000);
  function syncKartuHalamanDepan() {
    if (window.location.href.toLowerCase().indexOf("operator") !== -1) return;
    fetch(SB_ANTREAN + "?select=nomor,poli&order=id.desc", { headers: HDR })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        var nomorTerakhir = rows.length ? (rows[0].nomor || "A-000") : "A-000";
        var poliTerakhir = rows.length ? (rows[0].poli || "Poli Umum") : "Belum Ada";
        var totalPasien = String(rows.length);

        var semua = document.querySelectorAll("div, h1, h2, h3, p, span, strong");
        for (var i = 0; i < semua.length; i++) {
          var el = semua[i];
          if (el.children.length > 0) continue;
          var txt = (el.textContent || "").trim();
          var box = el.closest("div");
          var boxTxt = box ? box.textContent : "";

          if (/Antrean Terakhir/i.test(boxTxt) && /^[A-D]-\d{3}$/.test(txt)) {
            if (el.textContent !== nomorTerakhir) el.textContent = nomorTerakhir;
          }
          if (/Antrean Terakhir/i.test(boxTxt) && /^(Belum Ada|Poli .+)$/i.test(txt)) {
            if (el.textContent !== poliTerakhir) el.textContent = poliTerakhir;
          }
          if (/Pasien Hari Ini/i.test(boxTxt) && /^\d+$/.test(txt)) {
            if (el.textContent !== totalPasien) el.textContent = totalPasien;
          }
        }
      }).catch(function () {});
  }
  setTimeout(syncKartuHalamanDepan, 400);
  setInterval(syncKartuHalamanDepan, 1200);
  setTimeout(syncKartuHalamanDepan, 400);
  setInterval(syncKartuHalamanDepan, 1200);

  // --- PENGAMAN ANTI-DOBEL PENDAFTARAN ANTREAN ---
  (function () {
    var origFetch = window.fetch;
    var terakhirKirim = { kunci: "", waktu: 0 };

    window.fetch = function (url, opts) {
      try {
        var u = typeof url === "string" ? url : (url && url.url) || "";
        var method = (opts && opts.method ? opts.method : "GET").toUpperCase();
        if (u.indexOf("antrean_kajang") !== -1 && method === "POST" && opts && opts.body) {
          var data = JSON.parse(opts.body);
          var item = Array.isArray(data) ? data[0] : data;
          var kunci = (item.nama || "") + "|" + (item.poli || "") + "|" + (item.nomor || "");
          var sekarang = Date.now();
          if (kunci === terakhirKirim.kunci && (sekarang - terakhirKirim.waktu) < 4000) {
            return Promise.resolve(new Response("[]", { status: 201 }));
          }
          terakhirKirim = { kunci: kunci, waktu: sekarang };
        }
      } catch (e) {}
      return origFetch.apply(this, arguments);
    };
  })();
})();


