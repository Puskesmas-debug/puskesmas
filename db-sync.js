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

  window.tarikDataCloudKajang = function (callback) {
    fetch(SB_URL + "?select=*&order=id.desc&limit=300", {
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
      })
      .catch(function () {});
  };

  if (window.location.pathname.indexOf("operator") !== -1) {
    // Sinkronkan Edit, Hapus, & Reset ke Server Supabase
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
          if (typeof window.muatDataMonitoring === "function") window.muatDataMonitoring();
        });
      }
    }, 8000);
  }
})();
