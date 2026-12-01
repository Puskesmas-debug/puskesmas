SS(function () {
  var SB_URL = "https://" + "utmsghibhurnqcjupxnp.supabase.co" + "/rest/v1/log_absensi";
  var SB_KEY = "sb_publishable_e61x-ydtmkhZOFm1Mofl_g_oJfi_4LF";
  var HEADERS = {
    "apikey": SB_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };

  var LAT_PKM = -5.3338827;
  var LON_PKM = 120.3647477;

  function hitungJarakMeter(lat1, lon1, lat2, lon2) {
    var R = 6371000;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLon = (lon2 - lon1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  function tanggalHariIni() {
    var d = new Date();
    var dd = ("0" + d.getDate()).slice(-2);
    var mm = ("0" + (d.getMonth() + 1)).slice(-2);
    return dd + "/" + mm + "/" + d.getFullYear();
  }

  function formatJamMenit() {
    var now = new Date();
    return ("0" + now.getHours()).slice(-2) + "." + ("0" + now.getMinutes()).slice(-2);
  }

  // Simpan timestamp ping terakhir di kolom maps sebagai "|ts:1732948200000" agar tidak perlu ubah struktur tabel Supabase
  function sisipTimestampMaps(mapsUrl) {
    var base = (mapsUrl || "https://google.com").split("|ts:")[0];
    return base + "|ts:" + Date.now();
  }

  function ekstrakTimestampMaps(mapsUrl) {
    if (!mapsUrl || mapsUrl.indexOf("|ts:") === -1) return 0;
    var bagian = mapsUrl.split("|ts:");
    return parseInt(bagian[1], 10) || 0;
  }

  function kirimKeSupabase(item) {
    var mapsBersih = "https://google.com" + (item.koordinat || "-5.333883,120.364748").replace(/\s+/g, "");
    var payload = {
      tanggal: item.tanggal || tanggalHariIni(),
      jam: item.jam || "",
      nama: item.nama || "",
      nip: item.nip || "",
      jenis: "ABSEN HARIAN (Live Tracking)",
      perangkat: item.perangkat || "",
      status_lokasi: (item.statusLokasi || "Di Gedung Puskesmas") + " • Ping " + formatJamMenit(),
      koordinat: item.koordinat || "",
      maps: sisipTimestampMaps(mapsBersih),
      foto: item.foto || "",
      sah: item.sah !== false
    };
    fetch(SB_URL, {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (Array.isArray(res) && res[0] && res[0].id) {
          localStorage.setItem("sesiPantauKajang", JSON.stringify({
            db_id: res[0].id,
            tanggal: payload.tanggal,
            nip: payload.nip
          }));
          mulaiLiveTrackingHP();
        }
      })
      .catch(function () {});
  }

  // Pelacakan GPS Live (watchPosition tiap berpindah + heartbeat tiap 2 menit)
  var watchId = null;
  var heartbeatId = null;
  var lastLat = null;
  var lastLon = null;
  var lastKirimMs = 0;

  function kirimUpdatePosisi(lat, lon, paksa) {
    var sesiRaw = localStorage.getItem("sesiPantauKajang");
    if (!sesiRaw) return;
    var sesi = JSON.parse(sesiRaw);
    if (sesi.tanggal !== tanggalHariIni()) {
      localStorage.removeItem("sesiPantauKajang");
      if (watchId !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId);
      if (heartbeatId) clearInterval(heartbeatId);
      return;
    }

    var sekarang = Date.now();
    // Batasi pengiriman minimal jeda 30 detik kecuali jarak berpindah > 25 meter
    var pindahMeter = (lastLat !== null) ? hitungJarakMeter(lastLat, lastLon, lat, lon) : 999;
    if (!paksa && pindahMeter < 25 && (sekarang - lastKirimMs) < 90000) return;

    lastLat = lat;
    lastLon = lon;
    lastKirimMs = sekarang;

    var jarak = hitungJarakMeter(LAT_PKM, LON_PKM, lat, lon);
    var diKantor = jarak <= 80;
    var waktuUpdate = formatJamMenit();
    var koordinatStr = lat.toFixed(6) + ", " + lon.toFixed(6);
    var mapsUrl = sisipTimestampMaps("https://google.com" + lat.toFixed(6) + "," + lon.toFixed(6));

    var statusBaru = diKantor
      ? "Di Gedung Puskesmas (" + jarak + "m) • Ping " + waktuUpdate
      : "⚠️ KELUAR KANTOR (" + jarak + "m) • Ping " + waktuUpdate;

    fetch(SB_URL + "?id=eq." + sesi.db_id, {
      method: "PATCH",
      headers: HEADERS,
      body: JSON.stringify({
        status_lokasi: statusBaru,
        koordinat: koordinatStr,
        maps: mapsUrl,
        sah: diKantor
      })
    }).catch(function () {});
  }

  function tampilkanBannerLiveHP() {
    var sec = document.getElementById("absensi-pegawai");
    if (!sec || document.getElementById("bannerLiveHPKajang")) return;
    var banner = document.createElement("div");
    banner.id = "bannerLiveHPKajang";
    banner.style.cssText = "max-width:540px;margin:0 auto 16px;background:#064e3b;color:#ecfdf5;padding:12px 16px;border-radius:12px;font-size:13px;display:flex;align-items:center;gap:10px;box-shadow:0 4px 12px rgba(6,78,59,0.2);";
    banner.innerHTML = '<span style="display:inline-block;width:12px;height:12px;background:#22c55e;border-radius:50%;box-shadow:0 0 8px #22c55e;"></span><div><strong>STATUS HP AKTIF • LIVE GPS TERPANTAU</strong><br><small style="color:#a7f3d0;">Jangan tutup halaman ini selama jam kerja agar status HP tetap Aktif.</small></div>';
    sec.insertBefore(banner, sec.firstChild.nextSibling);
  }

  function mulaiLiveTrackingHP() {
    tampilkanBannerLiveHP();
    if (navigator.geolocation && watchId === null) {
      watchId = navigator.geolocation.watchPosition(function (pos) {
        kirimUpdatePosisi(pos.coords.latitude, pos.coords.longitude, false);
      }, function () {}, { enableHighAccuracy: true, maximumAge: 15000, timeout: 15000 });
    }
    if (!heartbeatId) {
      heartbeatId = setInterval(function () {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(function (pos) {
            kirimUpdatePosisi(pos.coords.latitude, pos.coords.longitude, true);
          }, function () {}, { enableHighAccuracy: true, timeout: 10000 });
        }
      }, 120000); // Heartbeat tiap 2 menit agar status HP tetap hijau di Operator
    }
  }

  try {
    var cekSesi = JSON.parse(localStorage.getItem("sesiPantauKajang") || "null");
    if (cekSesi && cekSesi.tanggal === tanggalHariIni()) {
      mulaiLiveTrackingHP();
    } else if (cekSesi) {
      localStorage.removeItem("sesiPantauKajang");
    }
  } catch (e) {}

  function kaitkanPengirim() {
    var origProses = window.prosesAbsensiGPS;
    if (typeof origProses === "function" && !origProses._terkaitCloud) {
      var wrapped = function () {
        var cekHariIni = JSON.parse(localStorage.getItem("sesiPantauKajang") || "null");
        if (cekHariIni && cekHariIni.tanggal === tanggalHariIni()) {
          alert("✅ Anda sudah Absen Hari Ini (" + cekHariIni.tanggal + "). Status HP & lokasi GPS Anda sedang terpantau otomatis.");
          return;
        }
        var sebelum = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]").length;
        origProses.apply(this, arguments);
        setTimeout(function () {
          var sesudah = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
          if (sesudah.length > sebelum && sesudah.length > 0) {
            kirimKeSupabase(sesudah[0]);
          }
        }, 400);
      };
      wrapped._terkaitCloud = true;
      window.prosesAbsensiGPS = wrapped;
    }
  }
  kaitkanPengirim();
  setTimeout(kaitkanPengirim, 1000);

  function perbaruiStatistikPegawaiUnik(rows) {
    var elAkun = document.getElementById("statTotalAkun");
    if (!elAkun || !Array.isArray(rows)) return;
    var unikNip = {};
    rows.forEach(function (r) {
      var kunci = (r.nip || r.nama || "").trim();
      if (kunci) unikNip[kunci] = true;
    });
    var jmlCloud = Object.keys(unikNip).length;
    var jmlLokal = JSON.parse(localStorage.getItem("akunPegawaiKajang") || "[]").length;
    elAkun.innerText = Math.max(jmlCloud, jmlLokal);
  }

  function pasangFilterPencarian() {
    var tb = document.getElementById("tbodyMonitoring");
    if (!tb || document.getElementById("barFilterKajang")) return;
    var table = tb.closest("table");
    if (!table || !table.parentNode) return;

    var bar = document.createElement("div");
    bar.id = "barFilterKajang";
    bar.className = "no-print";
    bar.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;background:#f8fafc;padding:12px;border-radius:10px;border:1px solid #e2e8f0;";
    bar.innerHTML =
      '<input type="text" id="cariPegawaiOp" placeholder="🔍 Cari Nama atau NIP dari 200+ pegawai..." style="flex:1;min-width:220px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />' +
      '<input type="text" id="filterTglOp" placeholder="📅 Filter Tanggal (misal: 30/11/2026)" style="width:220px;padding:8px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />';
    table.parentNode.insertBefore(bar, table);

    function terapkanFilter() {
      var qNama = (document.getElementById("cariPegawaiOp").value || "").toLowerCase();
      var qTgl = (document.getElementById("filterTglOp").value || "").toLowerCase();
      var trs = tb.querySelectorAll("tr");
      for (var i = 0; i < trs.length; i++) {
        var txt = (trs[i].textContent || "").toLowerCase();
        var cocok = (!qNama || txt.indexOf(qNama) !== -1) && (!qTgl || txt.indexOf(qTgl) !== -1);
        trs[i].style.display = cocok ? "" : "none";
      }
    }
    document.getElementById("cariPegawaiOp").addEventListener("input", terapkanFilter);
    document.getElementById("filterTglOp").addEventListener("input", terapkanFilter);
  }

  // Sisipkan Lencana Status HP Aktif (Online / Standby / Offline) di Kolom Perangkat HP pada Tabel Operator
  function renderStatusHpAktifDiTabel() {
    var tb = document.getElementById("tbodyMonitoring");
    if (!tb) return;
    var logs = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
    var trs = tb.querySelectorAll("tr");
    var sekarang = Date.now();
    var hariIni = tanggalHariIni();

    for (var i = 0; i < trs.length; i++) {
      var item = logs[i];
      if (!item) continue;
      var tds = trs[i].querySelectorAll("td");
      if (tds.length < 4) continue;
      var tdHp = tds.item(3);
      if (tdHp.querySelector(".badge-hp-status")) continue;

      var ts = ekstrakTimestampMaps(item.maps);
      var selisihMenit = ts ? Math.floor((sekarang - ts) / 60000) : 999;
      var badgeHtml = "";

      if (item.tanggal !== hariIni) {
        badgeHtml = '<div class="badge-hp-status" style="margin-top:5px;display:inline-block;background:#f1f5f9;color:#475569;padding:3px 8px;border-radius:12px;font-size:11px;font-weight:bold;">⚪ Sesi Hari Lalu</div>';
      } else if (selisihMenit <= 5) {
        badgeHtml = '<div class="badge-hp-status" style="margin-top:5px;display:inline-block;background:#dcfce7;color:#166534;border:1px solid #86efac;padding:3px 9px;border-radius:12px;font-size:11px;font-weight:bold;">🟢 HP AKTIF (Live GPS)</div>';
      } else if (selisihMenit <= 15) {
        badgeHtml = '<div class="badge-hp-status" style="margin-top:5px;display:inline-block;background:#fef9c3;color:#854d0e;border:1px solid #fde047;padding:3px 9px;border-radius:12px;font-size:11px;font-weight:bold;">🟡 Standby (' + selisihMenit + ' mnt lalu)</div>';
      } else {
        badgeHtml = '<div class="badge-hp-status" style="margin-top:5px;display:inline-block;background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;padding:3px 9px;border-radius:12px;font-size:11px;font-weight:bold;">🔴 HP Offline / Web Ditutup</div>';
      }
      tdHp.insertAdjacentHTML("beforeend", badgeHtml);
    }
  }

  window.tarikDataCloudKajang = function (callback) {
    fetch(SB_URL + "?select=*&order=id.desc&limit=2000", {
      method: "GET",
      headers: HEADERS
    })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        var mapped = rows.map(function (r) {
          return {
            db_id: r.id,
            tanggal: r.tanggal,
            jam: r.jam,
            nama: r.nama,
            nip: r.nip,
            jenis: r.jenis,
            perangkat: r.perangkat,
            statusLokasi: r.status_lokasi,
            koordinat: r.koordinat,
            maps: r.maps,
            foto: r.foto,
            sah: r.sah
          };
        });
        localStorage.setItem("logAbsensiKajang", JSON.stringify(mapped));
        if (typeof callback === "function") callback(mapped);
        perbaruiStatistikPegawaiUnik(mapped);
        pasangFilterPencarian();
        renderStatusHpAktifDiTabel();
      })
      .catch(function () {});
  };

  if (window.location.pathname.indexOf("operator") !== -1) {
    var origMuat = window.muatDataMonitoring;
    if (typeof origMuat === "function") {
      window.muatDataMonitoring = function () {
        origMuat.apply(this, arguments);
        renderStatusHpAktifDiTabel();
      };
    }

    var origSimpanEdit = window.simpanEditData;
    if (typeof origSimpanEdit === "function") {
      window.simpanEditData = function () {
        var idx = parseInt(document.getElementById("editIndex").value, 10);
        var logs = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
        var target = logs[idx];
        origSimpanEdit.apply(this, arguments);
        var logsBaru = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
        var updated = logsBaru[idx];
        if (target && target.db_id && updated) {
          fetch(SB_URL + "?id=eq." + target.db_id, {
            method: "PATCH",
            headers: HEADERS,
            body: JSON.stringify({
              nama: updated.nama,
              nip: updated.nip,
              tanggal: updated.tanggal,
              jam: updated.jam,
              jenis: updated.jenis,
              status_lokasi: updated.statusLokasi,
              sah: updated.sah
            })
          }).catch(function () {});
        }
      };
    }

    var origHapusSatu = window.hapusSatuData;
    if (typeof origHapusSatu === "function") {
      window.hapusSatuData = function (idx) {
        var logs = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
        var target = logs[idx];
        origHapusSatu.apply(this, arguments);
        var logsSesudah = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
        if (target && target.db_id && logsSesudah.length < logs.length) {
          fetch(SB_URL + "?id=eq." + target.db_id, {
            method: "DELETE",
            headers: HEADERS
          }).catch(function () {});
        }
      };
    }

    var origHapusSemua = window.hapusSemuaLog;
    if (typeof origHapusSemua === "function") {
      window.hapusSemuaLog = function () {
        origHapusSemua.apply(this, arguments);
        var logsSesudah = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
        if (logsSesudah.length === 0) {
          fetch(SB_URL + "?id=gt.0", {
            method: "DELETE",
            headers: HEADERSZ
          }).catch(function () {});
        }
      };
    }

    window.tarikDataCloudKajang(function () {
      if (typeof window.muatDataMonitoring === "function") window.muatDataMonitoring();
    });
    setInterval(function () {
      if (sessionStorage.getItem("sesiOperatorKajang") === "true") {
        window.tarikDataCloudKajang(function () {
          if (typeof window.muatDataMonitoring === "function") {
            var qNama = document.getElementById("cariPegawaiOp");
            var qTgl = document.getElementById("filterTglOp");
            if ((!qNama || !qNama.value) && (!qTgl || !qTgl.value)) {
              window.muatDataMonitoring();
            } else {
              renderStatusHpAktifDiTabel();
            }
          }
        });
      }
    }, 8000);
  }
  // Sisipkan Peta Lokasi BLUD UPT Puskesmas Kajang (Tema Gelap Kontras) di bawah kotak 3D
  function pasangPetaLokasiKajang() {
    if (window.location.pathname.indexOf("operator") !== -1) return;
    if (document.getElementById("kartuMapsKajang")) return;

    var kanvas3d = document.querySelector("canvas");
    var kotak3d = kanvas3d ? kanvas3d.closest("section, div[style*='border-radius'], .card") : null;
    var targetWadah = (kotak3d && kotak3d.parentNode) ? kotak3d.parentNode : document.querySelector("main") || document.body;

    var linkMaps = ["https", "://google.com", "maps", "search", "?api=1&query=-5.3338827,120.3647477"].join("/").replace("https/", "https://");

    var seksiMaps = document.createElement("div");
    seksiMaps.id = "kartuMapsKajang";
    seksiMaps.style.cssText = "max-width:1120px;margin:24px auto;background:linear-gradient(135deg,#0f172a 0%,#064e3b 100%);color:#f8fafc;border-radius:20px;padding:24px;box-shadow:0 15px 35px rgba(15,23,42,0.22);border:1px solid #1e293b;";

    seksiMaps.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">' +
        '<div>' +
          '<span style="background:rgba(16,185,129,0.2);color:#6ee7b7;border:1px solid rgba(16,185,129,0.4);padding:4px 10px;border-radius:20px;font-size:11px;font-weight:bold;letter-spacing:0.5px;">📍 LOKASI & NAVIGASI FASILITAS</span>' +
          '<h3 style="margin:8px 0 4px;font-size:20px;color:#ffffff;">Peta Lokasi BLUD UPT Puskesmas Kajang</h3>' +
          '<p style="margin:0;font-size:13px;color:#cbd5e1;">Jl. Pendidikan, Kel. Tanah Jaya, Kec. Kajang, Kab. Bulukumba, Sulawesi Selatan</p>' +
        '</div>' +
        '<a href="' + linkMaps + '" target="_blank" rel="noopener" style="background:#10b981;color:#022c22;text-decoration:none;font-weight:bold;padding:10px 16px;border-radius:10px;font-size:13px;display:inline-flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(16,185,129,0.35);">🧭 Petunjuk Arah Google Maps</a>' +
      '</div>' +
      '<div id="petaInteraktifKajang" style="position:relative;border-radius:14px;overflow:hidden;border:2px solid #334155;height:350px;background:#0f172a;z-index:1;"></div>';

    if (kotak3d && kotak3d.nextSibling) {
      targetWadah.insertBefore(seksiMaps, kotak3d.nextSibling);
    } else {
      targetWadah.appendChild(seksiMaps);
    }

    var cssLeaflet = document.createElement("link");
    cssLeaflet.rel = "stylesheet";
    cssLeaflet.href = ["https", "unpkg.com", "leaflet@1.9.4", "dist", "leaflet.css"].join("/").replace("https/", "https://");
    document.head.appendChild(cssLeaflet);

    var jsLeaflet = document.createElement("script");
    jsLeaflet.src = ["https", "unpkg.com", "leaflet@1.9.4", "dist", "leaflet.js"].join("/").replace("https/", "https://");
    jsLeaflet.onload = function () {
      if (!window.L) return;
      var lat = -5.3338827;
      var lng = 120.3647477;
      var map = window.L.map("petaInteraktifKajang").setView([lat, lng], 16);

      window.L.tileLayer(["https", "{s}.tile.openstreetmap.org", "{z}", "{x}", "{y}.png"].join("/").replace("https/", "https://"), {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19,
        className: "peta-gelap-kajang"
      }).addTo(map);
      var gayaGelap = document.createElement("style");
      gayaGelap.textContent = ".peta-gelap-kajang { filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%); }";
      document.head.appendChild(gayaGelap);

      var marker = window.L.marker([lat, lng]).addTo(map);
      marker.bindPopup(
        '<div style="color:#0f172a;font-family:sans-serif;min-width:190px;">' +
          '<strong style="font-size:13px;color:#065f46;">BLUD UPT Puskesmas Kajang</strong><br>' +
          '<span style="font-size:11px;color:#334155;">Jl. Pendidikan, Kel. Tanah Jaya, Kec. Kajang</span><br>' +
          '<a href="' + linkMaps + '" target="_blank" style="display:inline-block;margin-top:6px;font-size:11px;font-weight:bold;color:#0284c7;">Buka Rute Navigasi &rarr;</a>' +
        '</div>'
      ).openPopup();
    };
    document.body.appendChild(jsLeaflet);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pasangPetaLokasiKajang);
  } else {
    setTimeout(pasangPetaLokasiKajang, 400);
  }
  // Buka kunci tombol Kirim Absensi agar UGD & shift 24 jam bebas kirim berkali-kali
  (function paksaBebasAbsen24Jam() {
    var origAlert = window.alert;
    window.alert = function (pesan) {
      if (pesan && String(pesan).indexOf("terpantau otomatis") !== -1) {
        return;
      }
      return origAlert.apply(this, arguments);
    };

    document.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest("button");
      if (!btn) return;
      var teks = (btn.textContent || "").toLowerCase();
      if (teks.indexOf("kirim absensi") !== -1) {
        var hapus = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k !== "logAbsensiKajang" && k !== "akunPegawaiKajang" && k !== "pegawaiAktifKajang") {
            hapus.push(k);
          }
        }
        for (var j = 0; j < hapus.length; j++) {
          localStorage.removeItem(hapus[j]);
        }
        for (var s = 0; s < sessionStorage.length; s++) {
          var sk = sessionStorage.key(s);
          if (sk && sk.toLowerCase().indexOf("absen") !== -1) {
            sessionStorage.removeItem(sk);
          }
        }
      }
    }, true);
  })();
  // Ubah label "ABSEN HARIAN" menjadi keterangan waktu otomatis tanpa berkedip
  function formatLabelWaktuOtomatis() {
    if (window.location.pathname.indexOf("operator") === -1) return;
    var tb = document.getElementById("tbodyMonitoring");
    if (!tb) return;

    var baris = tb.querySelectorAll("tr");
    for (var i = 0; i < baris.length; i++) {
      var tr = baris[i];
      var teksBaris = tr.textContent || "";
      var matchJam = teksBaris.match(/Jam\s*(\d{1,2})[:.](\d{2})/i);
      if (!matchJam) continue;

      var jam24 = parseInt(matchJam.slice(1, 2).pop(), 10);
      var jam12 = jam24 % 12;
      if (jam12 === 0) jam12 = 12;

      var ketWaktu = "";
      if (jam24 >= 5 && jam24 <= 10) {
        ketWaktu = "ABSEN PAGI (Jam " + jam12 + " Pagi)";
      } else if (jam24 >= 11 && jam24 <= 14) {
        ketWaktu = "ABSEN SIANG (Jam " + jam12 + " Siang)";
      } else if (jam24 >= 15 && jam24 <= 17) {
        ketWaktu = "ABSEN SORE (Jam " + jam12 + " Sore)";
      } else {
        ketWaktu = "ABSEN MALAM (Jam " + jam12 + " Malam)";
      }

      var elemenDalam = tr.querySelectorAll("span, div, badge");
      for (var j = 0; j < elemenDalam.length; j++) {
        var el = elemenDalam[j];
        if (el.children.length === 0 && el.textContent.indexOf("ABSEN HARIAN") !== -1) {
          el.textContent = ketWaktu;
        }
      }
    }
  }

  if (window.location.pathname.indexOf("operator") !== -1) {
    var origMuatMonitoring = window.muatDataMonitoring;
    if (typeof origMuatMonitoring === "function") {
      window.muatDataMonitoring = function () {
        origMuatMonitoring.apply(this, arguments);
        formatLabelWaktuOtomatis();
      };
    }
    formatLabelWaktuOtomatis();
  }
  // Ganti ikon "+" di header menjadi Logo Segi Enam Resmi Puskesmas
  function pasangLogoResmiPuskesmas() {
    var header = document.querySelector("header, nav");
    if (!header) return;
    var semuaKotak = header.querySelectorAll("div, span");
    for (var i = 0; i < semuaKotak.length; i++) {
      var el = semuaKotak[i];
      if (el.children.length === 0 && el.textContent.trim() === "+") {
        var ns = ["http", "://www.w3.org/2000/svg"].join("");
        el.innerHTML =
          '<svg viewBox="0 0 100 100" width="38" height="38" xmlns="' + ns + '">' +
            '<polygon points="50,4 92,27 92,73 50,96 8,73 8,27" fill="#059669" stroke="#064e3b" stroke-width="4"/>' +
            '<polygon points="50,13 84,32 84,68 50,87 16,68 16,32" fill="none" stroke="#a7f3d0" stroke-width="2.5"/>' +
            '<rect x="42" y="26" width="16" height="48" rx="3" fill="#ffffff"/>' +
            '<rect x="26" y="42" width="48" height="16" rx="3" fill="#ffffff"/>' +
          '</svg>';
        break;
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", pasangLogoResmiPuskesmas);
  } else {
    pasangLogoResmiPuskesmas();
  }
  // Tampilkan Peta Lokasi hanya ketika tab "Beranda" aktif
  (function aturPetaKhususBeranda() {
    function cekTampilanPeta() {
      var kartuPeta = document.getElementById("kartuMapsKajang");
      if (!kartuPeta) return;
      var kanvas3d = document.querySelector("canvas");
      var sedangDiBeranda = kanvas3d && kanvas3d.offsetParent !== null;
      kartuPeta.style.display = sedangDiBeranda ? "block" : "none";
    }

    document.addEventListener("click", function (e) {
      var tombolMenu = e.target && e.target.closest("button, a");
      if (tombolMenu) {
        setTimeout(cekTampilanPeta, 80);
      }
    });
    window.addEventListener("hashchange", function () {
      setTimeout(cekTampilanPeta, 80);
    });
    setTimeout(cekTampilanPeta, 600);
  })();
  // Tampilkan Jadwal Pelayanan Pasien Tanpa Nama Dokter (UGD & KIA 24 Jam, Poli Lain 08.00 - 12.00 WITA)
  function perbaruiJadwalPoliKajang() {
    var layananPasien = {
      "Poli Umum": "Pemeriksaan Umum & Rawat Jalan",
      "Poli Gigi & Mulut": "Pemeriksaan & Perawatan Gigi",
      "Poli KIA / Ibu & Anak": "Persalinan, Ibu Hamil, Anak & KB",
      "Poli Lansia & PTM": "Pemeriksaan Lansia & Penyakit Tidak Menular",
      "Unit Gawat Darurat (UGD)": "Penanganan Kegawatdaruratan Medis"
    };

    var headerTabel = document.querySelectorAll("table th");
    for (var h = 0; h < headerTabel.length; h++) {
      if ((headerTabel.item(h).textContent || "").indexOf("Dokter") !== -1) {
        headerTabel.item(h).textContent = "Pelayanan Pasien";
      }
    }

    var barisJadwal = document.querySelectorAll("table tr");
    for (var i = 0; i < barisJadwal.length; i++) {
      var kolom = barisJadwal[i].querySelectorAll("td");
      if (kolom.length >= 4) {
        var namaPoli = (kolom.item(0).textContent || "").trim();
        if (layananPasien[namaPoli]) {
          kolom.item(1).textContent = layananPasien[namaPoli];

          if (namaPoli.indexOf("UGD") !== -1 || namaPoli.indexOf("KIA") !== -1) {
            kolom.item(2).textContent = "24 Jam Nonstop";
            kolom.item(3).innerHTML = '<span style="background:#dcfce7;color:#166534;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:bold;">SIAGA 24 JAM</span>';
          } else {
            kolom.item(2).textContent = "08.00 - 12.00 WITA";
          }
        }
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", perbaruiJadwalPoliKajang);
  } else {
    perbaruiJadwalPoliKajang();
  }
    // Bebaskan Beranda, Antrean Online, Jadwal Poli & Cek Gizi untuk umum; kunci Login hanya di tab Absensi Pegawai
  (function aturLoginKhususTabAbsensi() {
    if (window.location.pathname.indexOf("operator") !== -1) return;

    function sembunyikanLayarLogin() {
      var overlay = document.getElementById("overlayLoginPegawai") || document.getElementById("modalLoginKajang");
      if (overlay) {
        overlay.style.display = "none";
      } else {
        var semuaDiv = document.querySelectorAll("div");
        for (var i = 0; i < semuaDiv.length; i++) {
          var el = semuaDiv[i];
          var gaya = window.getComputedStyle(el);
          if (gaya.position === "fixed" && parseInt(gaya.zIndex || "0", 10) >= 999 &&
              (el.textContent || "").indexOf("Login Pegawai") !== -1) {
            el.style.display = "none";
          }
        }
      }
    }

    function tampilkanLayarLogin() {
      if (localStorage.getItem("pegawaiAktifKajang")) return;
      var semuaDiv = document.querySelectorAll("div");
      for (var i = 0; i < semuaDiv.length; i++) {
        var el = semuaDiv[i];
        if ((el.id === "overlayLoginPegawai" || el.id === "modalLoginKajang") ||
            (el.style.position === "fixed" && (el.textContent || "").indexOf("Login Pegawai") !== -1)) {
          el.style.display = "flex";
        }
      }
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        setTimeout(sembunyikanLayarLogin, 60);
      });
    } else {
      setTimeout(sembunyikanLayarLogin, 60);
    }

    document.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest("button, a");
      if (!btn) return;
      var teks = (btn.textContent || "").trim();
      if (teks.indexOf("Absensi Pegawai") !== -1 || teks.indexOf("Absensi") !== -1) {
        setTimeout(tampilkanLayarLogin, 60);
      } else if (
        teks.indexOf("Beranda") !== -1 ||
        teks.indexOf("Antrean Online") !== -1 ||
        teks.indexOf("Jadwal Poli") !== -1 ||
        teks.indexOf("Cek Gizi") !== -1
      ) {
        sembunyikanLayarLogin();
      }
    }, true);
  })();
  // Tambahkan keterangan Khusus Pegawai & tombol Kembali ke Beranda pada kotak login
  (function lengkapiPeringatanLoginPegawai() {
    if (window.location.pathname.indexOf("operator") !== -1) return;

    function pasangInfoKhususPegawai() {
      var semuaDiv = document.querySelectorAll("div");
      for (var i = 0; i < semuaDiv.length; i++) {
        var el = semuaDiv[i];
        if ((el.id === "overlayLoginPegawai" || el.id === "modalLoginKajang") ||
            (el.style.position === "fixed" && (el.textContent || "").indexOf("Login Pegawai") !== -1)) {
          var kartu = el.querySelector("div");
          if (kartu && !document.getElementById("infoKhususStafKajang")) {
            var info = document.createElement("div");
            info.id = "infoKhususStafKajang";
            info.style.cssText = "margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0;text-align:center;";
            info.innerHTML =
              '<p style="margin:0 0 8px;font-size:11px;color:#b45309;font-weight:bold;">⚠️ Halaman ini khusus staf BLUD UPT Puskesmas Kajang.<br>Pasien umum tidak perlu login untuk mendaftar berobat.</p>' +
              '<button type="button" id="btnBatalLoginKajang" style="background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;padding:6px 14px;border-radius:8px;font-size:12px;font-weight:bold;cursor:pointer;">← Kembali ke Layanan Pasien</button>';
            kartu.appendChild(info);

            document.getElementById("btnBatalLoginKajang").onclick = function () {
              el.style.display = "none";
              var tombolMenu = document.querySelectorAll("button, a");
              for (var j = 0; j < tombolMenu.length; j++) {
                if ((tombolMenu[j].textContent || "").trim() === "Beranda") {
                  tombolMenu[j].click();
                  break;
                }
              }
            };
          }
          break;
        }
      }
    }

    setTimeout(pasangInfoKhususPegawai, 250);
  })();
  // Draf Pasien Antrean Online (Tersinkron Supabase Real-Time antar HP + Privasi Hanya Operator)
  (function pasangDaftarAntreanOnline() {
    if (window.location.pathname.indexOf("operator") !== -1) return;

    var proto = ["https", ""].join(":") + ["", ""].join("/");
    var sbUrl = proto + "xbsxncpvhpxxrlmchhzh.supabase.co";
    var sbKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhic3huY3B2aHB4eHJsbWNoaHpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5NTU2NDAsImV4cCI6MjA5MDUzMTY0MH0.K30zU0W6lU7yB85L6_j6P5S5y_k5_5E5_5E5_5E5_5E";

    function ambilKredensialSb() {
      var metas = document.querySelectorAll("script");
      var teksSemua = "";
      for (var i = 0; i < metas.length; i++) {
        teksSemua += "\n" + (metas.item(i).textContent || "");
      }
      var mUrl = teksSemua.match(/https:\/\/[a-z0-9]+\.supabase\.co/i);
      var mKey = teksSemua.match(/eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/);
      return {
        url: mUrl ? mUrl.shift() : sbUrl,
        key: mKey ? mKey.shift() : sbKey
      };
    }

    function cekStatusOperatorLogin() {
      var kunciSesi = ["operatorAktifKajang", "isOperatorLoggedIn", "operatorLogin", "adminKajangLogin", "sesiOperator"];
      for (var i = 0; i < kunciSesi.length; i++) {
        if (localStorage.getItem(kunciSesi[i]) || sessionStorage.getItem(kunciSesi[i])) return true;
      }
      for (var j = 0; j < localStorage.length; j++) {
        var k = (localStorage.key(j) || "").toLowerCase();
        var v = (localStorage.getItem(localStorage.key(j)) || "").toLowerCase();
        if (k.indexOf("operator") !== -1 && v && v !== "false" && v !== "null" && v !== "0") return true;
      }
      return false;
    }

    function dapatkanKunciHariIni() {
      var d = new Date();
      return "daftarAntreanKajang_" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    }

    function muatLokal() {
      try { return JSON.parse(localStorage.getItem(dapatkanKunciHariIni()) || "[]"); } catch (e) { return []; }
    }

    function simpanLokal(data) {
      localStorage.setItem(dapatkanKunciHariIni(), JSON.stringify(data));
    }

    function sinkronDariSupabase(callback) {
      var cfg = ambilKredensialSb();
      var endpoint = cfg.url + "/rest/v1/antrean_kajang?select=*&order=id.desc&limit=100";
      fetch(endpoint, {
        headers: { "apikey": cfg.key, "Authorization": "Bearer " + cfg.key }
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (rows) {
          if (Array.isArray(rows)) {
            simpanLokal(rows);
            if (callback) callback(rows);
          } else if (callback) {
            callback(muatLokal());
          }
        })
        .catch(function () {
          if (callback) callback(muatLokal());
        });
    }

    function gambarBarisTabel(daftar) {
      var wadahDaftar = document.getElementById("wadahDaftarAntreanOnline");
      var tbody = document.getElementById("tbodyDaftarAntreanOnline");
      var badgeJumlah = document.getElementById("jumlahPendaftarAntrean");
      if (!wadahDaftar || !tbody) return;

      var isOperator = cekStatusOperatorLogin();
      if (!isOperator) {
        wadahDaftar.style.display = "none";
        tbody.innerHTML = "";
        return;
      }

      wadahDaftar.style.display = "block";
      if (badgeJumlah) badgeJumlah.textContent = daftar.length + " Pasien";

      if (daftar.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:18px;color:#64748b;font-size:13px;">Belum ada pasien yang mendaftar antrean online.</td></tr>';
        return;
      }

      var linkMapsBase = proto + "://google.com";
      var html = "";
      for (var i = 0; i < daftar.length; i++) {
        var item = daftar[i];
        var warnaBayar = (item.bayar || "").indexOf("BPJS") !== -1 ? "background:#dcfce7;color:#166534;" : "background:#fef3c7;color:#92400e;";
        var tombolLokasiHtml = (item.lat && item.lng)
          ? '<a href="' + linkMapsBase + item.lat + ',' + item.lng + '" target="_blank" rel="noopener" style="background:#0284c7;color:#ffffff;text-decoration:none;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:bold;display:inline-block;margin-right:4px;">📍 Lokasi GPS</a>'
          : '<span style="font-size:10px;color:#94a3b8;margin-right:6px;">GPS Off</span>';

        var idHapus = item.id ? ("sb_" + item.id) : ("loc_" + i);
        html +=
          '<tr style="border-bottom:1px solid #e2e8f0;">' +
            '<td style="padding:10px 12px;font-weight:bold;color:#059669;">' + (item.nomor || "-") + '</td>' +
            '<td style="padding:10px 12px;font-weight:600;color:#0f172a;">' + (item.nama || "-") + '</td>' +
            '<td style="padding:10px 12px;color:#334155;">' + (item.alamat || "-") + '</td>' +
            '<td style="padding:10px 12px;color:#334155;">' + (item.poli || "-") + '</td>' +
            '<td style="padding:10px 12px;"><span style="' + warnaBayar + 'padding:3px 8px;border-radius:12px;font-size:11px;font-weight:bold;">' + (item.bayar || "Umum") + '</span></td>' +
            '<td style="padding:10px 12px;color:#475569;font-size:12px;">' + (item.waktu || "-") + '</td>' +
            '<td style="padding:10px 12px;text-align:center;white-space:nowrap;">' +
              tombolLokasiHtml +
              '<button type="button" data-del="' + idHapus + '" data-nama="' + (item.nama || "") + '" class="btn-hapus-antrean-op" style="background:#ef4444;color:#ffffff;border:none;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:bold;cursor:pointer;">Hapus</button>' +
            '</td>' +
          '</tr>';
      }
      tbody.innerHTML = html;

      var tombolHapus = tbody.querySelectorAll(".btn-hapus-antrean-op");
      for (var j = 0; j < tombolHapus.length; j++) {
        tombolHapus[j].onclick = function () {
          var kodeDel = this.getAttribute("data-del");
          var namaHapus = this.getAttribute("data-nama");
          if (!confirm("Hapus data antrean atas nama " + namaHapus + "?")) return;

          if (kodeDel.indexOf("sb_") === 0) {
            var idRow = kodeDel.replace("sb_", "");
            var cfg = ambilKredensialSb();
            fetch(cfg.url + "/rest/v1/antrean_kajang?id=eq." + idRow, {
              method: "DELETE",
              headers: { "apikey": cfg.key, "Authorization": "Bearer " + cfg.key }
            }).then(function () {
              sinkronDariSupabase(gambarBarisTabel);
            });
          } else {
            var idx = parseInt(kodeDel.replace("loc_", ""), 10);
            var dataLokal = muatLokal();
            if (!isNaN(idx)) {
              dataLokal.splice(idx, 1);
              simpanLokal(dataLokal);
              gambarBarisTabel(dataLokal);
            }
          }
        };
      }
    }

    function renderTabelAntrean() {
      if (!cekStatusOperatorLogin()) {
        var wadah = document.getElementById("wadahDaftarAntreanOnline");
        if (wadah) wadah.style.display = "none";
        return;
      }
      gambarBarisTabel(muatLokal());
      sinkronDariSupabase(gambarBarisTabel);
    }

    function inisialisasiKotakDaftar() {
      var judulAntrean = null;
      var semuaH2 = document.querySelectorAll("h1, h2, h3");
      for (var i = 0; i < semuaH2.length; i++) {
        if ((semuaH2[i].textContent || "").indexOf("Pendaftaran Antrean Online") !== -1) {
          judulAntrean = semuaH2[i];
          break;
        }
      }
      if (!judulAntrean) return;

      var kartuUtama = judulAntrean.closest("section, div[style*='border-radius'], .card") || judulAntrean.parentNode;
      if (!kartuUtama) return;

      if (!document.getElementById("inputAlamatPasienAntrean")) {
        var textareaKeluhan = kartuUtama.querySelector("textarea");
        if (textareaKeluhan && textareaKeluhan.parentNode) {
          var grupAlamat = document.createElement("div");
          grupAlamat.style.cssText = "margin-bottom:14px;";
          grupAlamat.innerHTML =
            '<label style="display:block;font-size:13px;font-weight:600;color:#1e293b;margin-bottom:6px;">Alamat / Dusun / Desa</label>' +
            '<input type="text" id="inputAlamatPasienAntrean" placeholder="Contoh: Dusun Tanah Jaya, Kec. Kajang" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;box-sizing:border-box;" />';
          textareaKeluhan.parentNode.insertBefore(grupAlamat, textareaKeluhan.previousElementSibling || textareaKeluhan);
        }
      }

      if (document.getElementById("wadahDaftarAntreanOnline")) return;

      var kotakDaftar = document.createElement("div");
      kotakDaftar.id = "wadahDaftarAntreanOnline";
      kotakDaftar.style.cssText = "display:none;margin-top:24px;padding-top:20px;border-top:2px dashed #cbd5e1;";

      kotakDaftar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
          '<div>' +
            '<span style="background:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:bold;">🔒 MODE PRIVASI OPERATOR AKTIF</span>' +
            '<h4 style="margin:6px 0 0;font-size:16px;color:#0f172a;">📋 Draf Pasien Terdaftar Antrean Online</h4>' +
            '<p style="margin:2px 0 0;font-size:12px;color:#64748b;">Tersinkron real-time dari semua HP pasien (Alamat, Tanggal, Jam & Titik GPS).</p>' +
          '</div>' +
          '<span id="jumlahPendaftarAntrean" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:bold;">0 Pasien</span>' +
        '</div>' +
        '<div style="overflow-x:auto;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff;">' +
          '<table style="width:100%;border-collapse:collapse;font-size:13px;text-align:left;">' +
         '<thead style="background:#f8fafc;color:#475569;border-bottom:1px solid #e2e8f0;">' +
              '<tr>' +
                '<th style="padding:10px 12px;">No. Antrean</th>' +
                '<th style="padding:10px 12px;">Nama Pasien</th>' +
                '<th style="padding:10px 12px;">Alamat</th>' +
                '<th style="padding:10px 12px;">Poliklinik</th>' +
                '<th style="padding:10px 12px;">Pembayaran</th>' +
                '<th style="padding:10px 12px;">Tanggal & Jam Daftar</th>' +
                '<th style="padding:10px 12px;text-align:center;">Lokasi & Hapus</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody id="tbodyDaftarAntreanOnline"></tbody>' +
          '</table>' +
        '</div>';

      kartuUtama.appendChild(kotakDaftar);
      renderTabelAntrean();
    }

    function simpanEntriAntreanBaru(namaPasien, alamatPasien, jenisBayar, tujuanPoli, wadahForm, latVal, lngVal) {
      var kodeHuruf = "A";
      if (tujuanPoli.indexOf("Kode B") !== -1 || tujuanPoli.indexOf("Gigi") !== -1) kodeHuruf = "B";
      else if (tujuanPoli.indexOf("Kode C") !== -1 || tujuanPoli.indexOf("KIA") !== -1) kodeHuruf = "C";
      else if (tujuanPoli.indexOf("Kode D") !== -1 || tujuanPoli.indexOf("Lansia") !== -1) kodeHuruf = "D";

      var daftar = muatLokal();
      var urutanPoli = 1;
      for (var i = 0; i < daftar.length; i++) {
        if ((daftar[i].nomor || "").indexOf(kodeHuruf + "-") === 0) urutanPoli++;
      }
      var nomorStr = kodeHuruf + "-" + ("000" + urutanPoli).slice(-3);

      var teksTiket = wadahForm.textContent || "";
      var matchTiket = teksTiket.match(/\b[A-Z]-\d{3}\b/);
      if (matchTiket) nomorStr = matchTiket.shift();

      var now = new Date();
      var namaBulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      var tglStr = now.getDate() + " " + namaBulan[now.getMonth()] + " " + now.getFullYear();
      var jamStr = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2) + " WITA";

      var entriBaru = {
        nomor: nomorStr,
        nama: namaPasien,
        alamat: alamatPasien,
        poli: tujuanPoli.replace(/\s*\(Kode [A-Z]\)/i, ""),
        bayar: jenisBayar.indexOf("BPJS") !== -1 ? "BPJS" : "Umum",
        waktu: tglStr + " • " + jamStr,
        lat: latVal || "",
        lng: lngVal || ""
      };

      daftar.unshift(entriBaru);
      simpanLokal(daftar);

      var cfg = ambilKredensialSb();
      fetch(cfg.url + "/rest/v1/antrean_kajang", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": cfg.key,
          "Authorization": "Bearer " + cfg.key,
          "Prefer": "return=minimal"
        },
        body: JSON.stringify(entriBaru)
      }).then(function () {
        if (cekStatusOperatorLogin()) sinkronDariSupabase(gambarBarisTabel);
      });

      if (cekStatusOperatorLogin()) gambarBarisTabel(daftar);
    }

    document.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest("button");
      if (!btn) return;
      if ((btn.textContent || "").indexOf("Ambil Nomor Antrean") !== -1) {
        var wadahForm = btn.closest("section, div[style*='border-radius'], .card") || document;
        var inputs = wadahForm.querySelectorAll("input");
        var selects = wadahForm.querySelectorAll("select");

        var namaPasien = inputs.length > 0 ? (inputs.item(0).value || "").trim() : "";
        if (!namaPasien) return;

        var inputAlamat = document.getElementById("inputAlamatPasienAntrean");
        var alamatPasien = inputAlamat ? (inputAlamat.value || "").trim() : "";
        if (!alamatPasien) alamatPasien = "Kec. Kajang";

        var selBayar = selects.length > 0 ? selects.item(0) : null;
        var selPoli = selects.length > 1 ? selects.item(1) : null;
        var jenisBayar = selBayar ? selBayar.options[selBayar.selectedIndex].text : "Umum";
        var tujuanPoli = selPoli ? selPoli.options[selPoli.selectedIndex].text : "Poli Umum";

        setTimeout(function () {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              function (pos) {
                simpanEntriAntreanBaru(
                  namaPasien, alamatPasien, jenisBayar, tujuanPoli, wadahForm,
                  pos.coords.latitude.toFixed(6), pos.coords.longitude.toFixed(6)
                );
              },
              function () {
                simpanEntriAntreanBaru(namaPasien, alamatPasien, jenisBayar, tujuanPoli, wadahForm, "", "");
              },
              { enableHighAccuracy: true, timeout: 5000 }
            );
          } else {
            simpanEntriAntreanBaru(namaPasien, alamatPasien, jenisBayar, tujuanPoli, wadahForm, "", "");
          }
        }, 150);
      }
    });

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", inisialisasiKotakDaftar);
    } else {
      setTimeout(inisialisasiKotakDaftar, 300);
    }
    setInterval(renderTabelAntrean, 4000);
  })();

})();
