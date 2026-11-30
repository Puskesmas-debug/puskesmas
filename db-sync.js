(function () {
  var SB_URL = "https://" + "utmsghibhurnqcjupxnp.supabase.co" + "/rest/v1/log_absensi";
  var SB_KEY = "sb_publishable_e61x-ydtmkhZOFm1Mofl_g_oJfi_4LF";
  var HEADERS = {
    "apikey": SB_KEY,
    "Authorization": "Bearer " + SB_KEY,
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

  // Tangkap otomatis setiap absensi baru yang disimpan dari HP pegawai
  var origSetItem = localStorage.setItem;
  localStorage.setItem = function (key, val) {
    if (key === "logAbsensiKajang") {
      try {
        var lama = JSON.parse(localStorage.getItem("logAbsensiKajang") || "[]");
        var baru = JSON.parse(val || "[]");
        if (baru.length > lama.length && baru[0]) {
          kirimKeSupabase(baru[0]);
        }
      } catch (e) {}
    }
    origSetItem.apply(this, [key, val]);
  };

  // Sinkronisasi data dari Cloud Supabase ke layar Operator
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
        origSetItem.apply(localStorage, ["logAbsensiKajang", JSON.stringify(mapped)]);
        if (typeof callback === "function") callback(mapped);
      })
      .catch(function () {});
  };

  // Jalankan tarik data otomatis saat halaman Operator dibuka
  if (window.location.pathname.indexOf("operator") !== -1) {
    window.tarikDataCloudKajang(function () {
      if (typeof window.muatDataMonitoring === "function") {
        window.muatDataMonitoring();
      }
    });
    setInterval(function () {
      if (sessionStorage.getItem("sesiOperatorKajang") === "true") {
        window.tarikDataCloudKajang(function () {
          if (typeof window.muatDataMonitoring === "function") {
            window.muatDataMonitoring();
          }
        });
      }
    }, 10000);
  }
})();
