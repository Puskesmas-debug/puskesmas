(function () {
  var SB_ANTREAN = "https:" + "//utmsghibhurnqcjupxnp.supabase.co/rest/v1/antrean_kajang";
  var SB_KEY = "sb_publishable_e61x-ydtmkhZOfm1Mofl_g_oJfi_4LF";
  var HDR = {
    "apikey": SB_KEY,
    "Authorization": "Bearer " + SB_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };

  function getLokal() {
    try { return JSON.parse(localStorage.getItem("antreanKajangLog") || "[]"); } catch (e) { return []; }
  }

  function setLokal(arr) {
    localStorage.setItem("antreanKajangLog", JSON.stringify(arr));
  }

  // 1. HALAMAN DEPAN: Tambah input Alamat & kirim pendaftaran + GPS ke Supabase (tanpa menampilkan draf ke publik)
  function pasangFormPublik() {
    if (window.location.pathname.indexOf("operator") !== -1) return;
    var btns = document.querySelectorAll("button");
    var btnAmbil = null;
    for (var i = 0; i < btns.length; i++) {
      if ((btns[i].textContent || "").indexOf("Ambil Nomor Antrean") !== -1) {
        btnAmbil = btns[i];
        break;
      }
    }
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
    var arr = getLokal();
    arr.unshift(row);
    setLokal(arr);

    fetch(SB_ANTREAN, {
      method: "POST",
      headers: HDR,
      body: JSON.stringify(row)
    });
  }

  var sedangKirimAntrean = false;

  function prosesKirimAntrean(btn) {
    if (sedangKirimAntrean) return;
    var wadah = btn.closest("form, section, div[style*='border-radius'], .card") || document;
    var elNama = document.getElementById("namaPasien") || wadah.querySelector("input[type='text']");
    var elBayar = document.getElementById("jenisBayar") || wadah.querySelectorAll("select").item(0);
    var elPoli = document.getElementById("poliTujuan") || wadah.querySelectorAll("select").item(1);
    var elAlamat = document.getElementById("inputAlamatKajang");

    var nama = elNama ? (elNama.value || "").trim() : "";
    if (!nama) return;

    sedangKirimAntrean = true;
    setTimeout(function () { sedangKirimAntrean = false; }, 2000);

    var alamat = elAlamat && elAlamat.value.trim() ? elAlamat.value.trim() : "Kec. Kajang";
    var bayarRaw = elBayar ? (elBayar.value || elBayar.options[elBayar.selectedIndex].text) : "Umum";
    var poliRaw = elPoli ? (elPoli.value || elPoli.options[elPoli.selectedIndex].text) : "Poli Umum";
    var bayarSingkat = bayarRaw.indexOf("BPJS") !== -1 ? "BPJS" : "Umum";
    var poliBersih = poliRaw.replace(/\s*\(Kode [A-Z]\)/i, "");

    setTimeout(function () {
      var kotakTiket = document.getElementById("kotakTiket") || wadah;
      var teksTiket = kotakTiket ? kotakTiket.textContent : "";
      var m = teksTiket.match(/\b[A-Z]-\d{3}\b/);
      var nomor = m ? m.shift() : "A-001";

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            simpanKeSupabase(nama, alamat, bayarSingkat, poliBersih, nomor, pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6));
          },
          function () {
            simpanKeSupabase(nama, alamat, bayarSingkat, poliBersih, nomor, "", "");
          },
          { enableHighAccuracy: true, timeout: 6000 }
        );
      } else {
        simpanKeSupabase(nama, alamat, bayarSingkat, poliBersih, nomor, "", "");
      }
    }, 150);
  }

  document.addEventListener("pointerdown", function (e) {
    var btn = e.target && e.target.closest("button");
    if (btn && (btn.textContent || "").indexOf("Ambil Nomor Antrean") !== -1) {
      prosesKirimAntrean(btn);
    }
  }, true);

  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest("button");
    if (btn && (btn.textContent || "").indexOf("Ambil Nomor Antrean") !== -1) {
      prosesKirimAntrean(btn);
    }
  }, true);

  // 2. HALAMAN OPERATOR: Tampilkan Draf Pasien Terdaftar + Titik GPS + Tombol Hapus (Privasi Penuh)
  function renderTabelOperator(rows) {
    var tb = document.getElementById("tbDrafAntreanOperator");
    var cnt = document.getElementById("cntDrafAntreanOperator");
    if (!tb) return;
    if (cnt) cnt.textContent = rows.length + " Pasien";

    if (rows.length === 0) {
      tb.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:18px;color:#64748b;">Belum ada pasien mendaftar antrean online.</td></tr>';
      return;
    }

    var mapsUrl = "https:" + "//://google.com";
    var html = "";
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var warnaBayar = (r.bayar || "").indexOf("BPJS") !== -1 ? "background:#dcfce7;color:#166534;" : "background:#fef3c7;color:#92400e;";
      var gpsBtn = (r.lat && r.lng)
        ? '<a href="' + mapsUrl + r.lat + ',' + r.lng + '" target="_blank" rel="noopener" style="background:#0284c7;color:#fff;padding:5px 9px;border-radius:6px;text-decoration:none;font-size:11px;font-weight:bold;margin-right:5px;display:inline-block;">📍 Lokasi GPS</a>'
        : '<span style="font-size:11px;color:#94a3b8;margin-right:6px;">GPS Off</span>';
      var delId = r.id ? ("sb_" + r.id) : ("loc_" + i);

      html +=
        '<tr style="border-bottom:1px solid #e2e8f0;">' +
          '<td style="padding:10px 12px;font-weight:bold;color:#059669;">' + (r.nomor || "-") + '</td>' +
          '<td style="padding:10px 12px;font-weight:600;color:#0f172a;">' + (r.nama || "-") + '</td>' +
          '<td style="padding:10px 12px;color:#334155;">' + (r.alamat || "-") + '</td>' +
          '<td style="padding:10px 12px;color:#334155;">' + (r.poli || "-") + '</td>' +
          '<td style="padding:10px 12px;"><span style="' + warnaBayar + 'padding:3px 8px;border-radius:12px;font-size:11px;font-weight:bold;">' + (r.bayar || "Umum") + '</span></td>' +
          '<td style="padding:10px 12px;font-size:12px;color:#475569;">' + (r.waktu || "-") + '</td>' +
          '<td style="padding:10px 12px;text-align:center;white-space:nowrap;">' +
            gpsBtn +
            '<button type="button" data-del="' + delId + '" data-nama="' + (r.nama || "") + '" class="btnHapusAntreanOp" style="background:#ef4444;color:#fff;border:none;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:bold;cursor:pointer;">Hapus</button>' +
          '</td>' +
        '</tr>';
    }
    tb.innerHTML = html;

    var btns = tb.querySelectorAll(".btnHapusAntreanOp");
    for (var j = 0; j < btns.length; j++) {
      btns[j].onclick = function () {
        var id = this.getAttribute("data-del");
        var nama = this.getAttribute("data-nama");
        if (!confirm("Hapus data antrean atas nama " + nama + "?")) return;
        if (id.indexOf("sb_") === 0) {
          fetch(SB_ANTREAN + "?id=eq." + id.replace("sb_", ""), {
            method: "DELETE",
            headers: HDR
          }).then(muatDataOperator);
        } else {
          var arr = getLokal();
          arr.splice(parseInt(id.replace("loc_", ""), 10), 1);
          setLokal(arr);
          renderTabelOperator(arr);
        }
      };
    }
  }

  function muatDataOperator() {
    renderTabelOperator(getLokal());
    fetch(SB_ANTREAN + "?select=*&order=id.desc&limit=100", {
      headers: HDR
    })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (Array.isArray(data)) {
          setLokal(data);
          renderTabelOperator(data);
        }
      });
  }

  function pasangBoxOperator() {
    if (window.location.pathname.indexOf("operator") === -1) return;
    if (document.getElementById("boxDrafAntreanOperator")) return;

    var container = document.querySelector("main, .container, body");
    var box = document.createElement("div");
    box.id = "boxDrafAntreanOperator";
    box.style.cssText = "max-width:1200px;margin:24px auto;padding:20px;background:#ffffff;border:1px solid #cbd5e1;border-radius:16px;box-shadow:0 4px 12px rgba(0,0,0,0.05);";
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">' +
        '<div>' +
          '<span style="background:#fef3c7;color:#92400e;padding:3px 8px;border-radius:6px;font-size:11px;font-weight:bold;">🔒 PRIVASI KHUSUS OPERATOR</span>' +
          '<h3 style="margin:6px 0 0;font-size:18px;color:#0f172a;">📋 Draf Pasien Terdaftar Antrean Online</h3>' +
          '<p style="margin:2px 0 0;font-size:12px;color:#64748b;">Tersinkron real-time dari semua HP pasien (Alamat, Tanggal & Jam Daftar, serta Lokasi GPS jika ada barang tertinggal).</p>' +
        '</div>' +
        '<span id="cntDrafAntreanOperator" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:5px 12px;border-radius:20px;font-size:12px;font-weight:bold;">0 Pasien</span>' +
      '</div>' +
      '<div style="overflow-x:auto;border:1px solid #e2e8f0;border-radius:10px;">' +
        '<table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">' +
          '<thead style="background:#f8fafc;color:#475569;border-bottom:1px solid #e2e8f0;">' +
            '<tr>' +
              '<th style="padding:10px 12px;">No. Antrean</th>' +
              '<th style="padding:10px 12px;">Nama Pasien</th>' +
              '<th style="padding:10px 12px;">Alamat</th>' +
              '<th style="padding:10px 12px;">Poliklinik</th>' +
              '<th style="padding:10px 12px;">Pembayaran</th>' +
              '<th style="padding:10px 12px;">Tanggal & Jam</th>' +
              '<th style="padding:10px 12px;text-align:center;">Lokasi GPS & Hapus</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody id="tbDrafAntreanOperator"></tbody>' +
        '</table>' +
      '</div>';

    container.appendChild(box);
    muatDataOperator();
    setInterval(muatDataOperator, 5000);
  }

  setInterval(pasangFormPublik, 800);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pasangBoxOperator);
  } else {
    setTimeout(pasangBoxOperator, 400);
  }
  setInterval(function () {
    var links = document.querySelectorAll("a, button");
    for (var i = 0; i < links.length; i++) {
      var txt = (links[i].textContent || "").trim();
      if (txt === "Login Operator" || txt === "Login Petugas") {
        if (links[i].tagName === "A") {
          links[i].setAttribute("href", "operator.html");
        }
        links[i].onclick = function (e) {
          e.preventDefault();
          window.location.href = "operator.html";
        };
      }
    }
  }, 800);

})();
