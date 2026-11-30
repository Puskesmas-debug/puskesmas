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
    })
      .then(function (res) {
        if (!res.ok) {
          return res.text().then(function (t) {
            alert("Info Server: Gagal sinkron ke Cloud (" + res.status + "): " + t);
          });
        }
      })
      .catch(function (err) {
        alert("Koneksi ke database terputus: " + err.message);
      });
  }

  // Kaitkan langsung ke tombol Kirim Absensi di HP Pegawai
  function kaitkanPengirim() {
    var origProses = window.prosesAbsensiGPS;
    if (typeof origProses === "function" && !origProses._terkaitCloud) {
      var wrapped = function () {
        var sebelum = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]").length;
        origProses.apply(this, arguments);
        setTimeout(function () {
          var sesudah = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
          if (sesudah.length > sebelum && sesudah[0]) {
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

  // Tarik data dari Supabase ke layar Operator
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
      })
      .catch(function () {});
  };

  if (window.location.pathname.indexOf("operator") !== -1) {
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
