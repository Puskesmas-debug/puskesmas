(function () {
  var SB_URL = "https://" + "utmsghibhurnqcjupxnp.supabase.co" + "/rest/v1/log_absensi";
  var SB_KEY = "sb_publishable_e61x-ydtmkhZOFm1Mofl_g_oJfi_4LF";
  var HEADERS = {
    "apikey": SB_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };

  function kirimKeSupabase(item) {
    var payload = {
      tanggal: item.tanggal || "",
      jam: item.jam || "",
      nama: item.nama || "",
      nip: item.nip || "",
      jenis: item.jenis || "",
      perangkat: item.perangkat || "",
      status_lokasi: item.statusLokasi || "",
      koordinat: item.koordinat || "",
      maps: item.maps || "",
      foto: item.foto || "",
      sah: item.sah !== false
    };
    fetch(SB_URL, {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify(payload)
    }).catch(function () {});
  }

  function kaitkanPengirim() {
    var origProses = window.prosesAbsensiGPS;
    if (typeof origProses === "function" && !origProses._terkaitCloud) {
      var wrapped = function () {
        var sebelum = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]").length;
        origProses.apply(this, arguments);
        setTimeout(function () {
          var sesudah = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
          if (sesudah.length > sebelum && sesudah.length > 0) {
            kirimKeSupabase(sesudah.slice(0, 1).pop());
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

  window.tarikDataCloudKajang = function (callback) {
    // Kapasitas dinaikkan ke 2.000 log untuk mendukung 200+ pegawai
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
      })
      .catch(function () {});
  };

  if (window.location.pathname.indexOf("operator") !== -1) {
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
            headers: HEADERS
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
            }
          }
        });
      }
    }, 10000);
  }
})();
