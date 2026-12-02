(function () {
  var SB = "https://supabase.co";
  var KEY = "TEMPEL_KUNCI_EYJ_DARI_ANTREAN_SYNC_DISINI";
  var HDR = { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json", "Prefer": "return=representation" };

  function waktuWITA() {
    var d = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
    var bln = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return d.getDate() + " " + bln[d.getMonth()] + " " + d.getFullYear() + " • " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + " WITA";
  }

  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function init() {
    if (document.getElementById("boxDaruratUlasanKajang")) return;
    var sec = document.createElement("div");
    sec.id = "boxDaruratUlasanKajang";
    sec.style.cssText = "max-width:1100px;margin:20px auto 36px;padding:0 16px;font-family:system-ui,-apple-system,sans-serif;";
    sec.innerHTML =
      '<div style="background:#fef2f2;border:2px solid #dc2626;border-radius:16px;padding:18px 20px;margin-bottom:20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">' +
        '<div style="flex:1;min-width:240px;">' +
          '<div style="font-size:15px;font-weight:800;color:#991b1b;">🚨 Bantuan Gawat Darurat / Penjemputan Ambulans</div>' +
          '<div style="font-size:13px;color:#7f1d1d;">Tidak perlu mengetik alamat. Tekan tombol merah untuk mengirim titik GPS Anda otomatis ke Operator Puskesmas.</div>' +
          '<div id="msgDaruratOk" style="display:none;margin-top:6px;font-size:13px;font-weight:700;color:#15803d;"></div>' +
        '</div>' +
        '<button type="button" id="btnDaruratAuto" style="background:#dc2626;color:#fff;border:none;padding:12px 18px;border-radius:12px;font-size:13px;font-weight:800;cursor:pointer;">🚨 PANGGIL BANTUAN DARURAT (LOKASI OTOMATIS)</button>' +
      '</div>' +
      '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:20px;box-shadow:0 4px 16px rgba(15,23,42,0.06);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #f1f5f9;padding-bottom:12px;margin-bottom:14px;">' +
          '<div><h3 style="margin:0 0 3px;font-size:18px;color:#0f172a;">⭐ Penilaian & Komentar Pengunjung</h3><p style="margin:0;font-size:13px;color:#64748b;">Login email Anda untuk memberikan penilaian bintang dan ulasan.</p></div>' +
          '<div id="skorUlasan" style="background:#fefce8;border:1px solid #fde047;padding:6px 12px;border-radius:10px;text-align:right;font-weight:800;color:#854d0e;">5.0 ★</div>' +
        '</div>' +
        '<div id="formUlasanBox" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:16px;"></div>' +
        '<div id="daftarUlasanBox" style="display:flex;flex-direction:column;gap:10px;max-height:360px;overflow-y:auto;"></div>' +
      '</div>';

    var ft = document.querySelector("footer");
    if (ft && ft.parentNode) ft.parentNode.insertBefore(sec, ft);
    else document.body.appendChild(sec);

    renderForm();
    loadUlasan();

    document.getElementById("btnDaruratAuto").onclick = function () {
      var b = this;
      b.disabled = true;
      b.textContent = "⏳ Mendeteksi lokasi...";
      function send(lat, lng) {
        fetch(SB + "/antrean_kajang", {
          method: "POST",
          headers: HDR,
          body: JSON.stringify({ nomor: "🚨 UGD", nama: "🚨 PANGGILAN DARURAT", alamat: lat ? ("Titik GPS: " + lat + ", " + lng) : "GPS Tidak Aktif", poli: "UGD / Gawat Darurat", bayar: "DARURAT", waktu: waktuWITA(), lat: lat, lng: lng })
        }).finally(function () {
          b.disabled = false;
          b.textContent = "✅ Lokasi Darurat Terkirim";
          b.style.background = "#15803d";
          var m = document.getElementById("msgDaruratOk");
          m.style.display = "block";
          m.textContent = "Petugas UPT Puskesmas Kajang telah menerima titik lokasi Anda secara otomatis.";
        });
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (p) { send(p.coords.latitude.toFixed(6), p.coords.longitude.toFixed(6)); }, function () { send("", ""); }, { enableHighAccuracy: true, timeout: 7000 });
      } else send("", "");
    };
  }

  function renderForm() {
    var box = document.getElementById("formUlasanBox");
    var u = null;
    try { u = JSON.parse(localStorage.getItem("kajang_ulasan_user") || "null"); } catch (e) {}
    if (!u || !u.email) {
      box.innerHTML =
        '<div style="max-width:460px;margin:0 auto;display:grid;gap:8px;">' +
          '<div style="font-size:13px;font-weight:700;color:#0f172a;">Login Email untuk Menulis Komentar:</div>' +
          '<input type="email" id="inEmail" placeholder="Alamat Email (contoh: warga@gmail.com)" style="padding:9px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">' +
          '<input type="text" id="inNama" placeholder="Nama Lengkap Anda" style="padding:9px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;">' +
          '<button type="button" id="btnLoginUlasan" style="background:#0f172a;color:#fff;border:none;padding:10px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;">Masuk & Tulis Komentar</button>' +
        '</div>';
      document.getElementById("btnLoginUlasan").onclick = function () {
        var em = document.getElementById("inEmail").value.trim();
        var nm = document.getElementById("inNama").value.trim();
        if (em.indexOf("@") === -1) return alert("Masukkan email yang valid.");
        if (!nm) return alert("Masukkan nama Anda.");
        localStorage.setItem("kajang_ulasan_user", JSON.stringify({ email: em, nama: nm }));
        renderForm();
      };
      return;
    }
    var starVal = 5;
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
        '<strong style="font-size:13px;color:#0f172a;">' + esc(u.nama) + ' <span style="font-weight:400;color:#64748b;">(' + esc(u.email) + ')</span></strong>' +
        '<button type="button" id="btnOutUlasan" style="background:none;border:none;color:#dc2626;font-size:12px;cursor:pointer;">Ganti Email</button>' +
      '</div>' +
      '<div id="starRow" style="font-size:26px;cursor:pointer;margin-bottom:8px;user-select:none;color:#f59e0b;">' +
        '<span data-v="1">★</span><span data-v="2">★</span><span data-v="3">★</span><span data-v="4">★</span><span data-v="5">★</span>' +
      '</div>' +
      '<textarea id="inKomen" rows="2" placeholder="Tulis komentar dan pengalaman pelayanan Anda..." style="width:100%;box-sizing:border-box;padding:9px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;margin-bottom:8px;"></textarea>' +
      '<button type="button" id="btnPostUlasan" style="background:#059669;color:#fff;border:none;padding:9px 16px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;">Posting Komentar</button>';

    document.getElementById("btnOutUlasan").onclick = function () { localStorage.removeItem("kajang_ulasan_user"); renderForm(); };
    var sp = document.querySelectorAll("#starRow span");
    for (var i = 0; i < sp.length; i++) {
      sp[i].onclick = function () {
        starVal = parseInt(this.getAttribute("data-v"), 10);
        for (var j = 0; j < sp.length; j++) sp[j].style.color = (j < starVal) ? "#f59e0b" : "#cbd5e1";
      };
    }
    document.getElementById("btnPostUlasan").onclick = function () {
      var txt = document.getElementById("inKomen").value.trim();
      if (!txt) return alert("Tulis komentar terlebih dahulu.");
      var bp = this; bp.disabled = true; bp.textContent = "Mengirim...";
      fetch(SB + "/ulasan_kajang", {
        method: "POST", headers: HDR,
        body: JSON.stringify({ nama: u.nama, email: u.email, bintang: starVal, komentar: txt, waktu: waktuWITA() })
      }).then(function () { document.getElementById("inKomen").value = ""; bp.disabled = false; bp.textContent = "Posting Komentar"; loadUlasan(); });
    };
  }

  function loadUlasan() {
    fetch(SB + "/ulasan_kajang?select=*&order=id.desc&limit=50", { headers: HDR })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        var list = document.getElementById("daftarUlasanBox");
        if (!Array.isArray(rows) || rows.length === 0) {
          list.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:12px;">Belum ada komentar pengunjung.</div>';
          return;
        }
        var sum = 0, html = "";
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i], b = Math.min(5, Math.max(1, parseInt(r.bintang, 10) || 5));
          sum += b;
          html += '<div style="padding:10px 12px;border:1px solid #f1f5f9;background:#f8fafc;border-radius:10px;">' +
            '<div style="display:flex;justify-content:space-between;font-size:13px;"><strong>' + esc(r.nama) + '</strong><span style="font-size:11px;color:#94a3b8;">' + esc(r.waktu) + '</span></div>' +
            '<div style="color:#f59e0b;font-size:14px;">' + "★★★★★".substring(0, b) + "☆☆☆☆☆".substring(0, 5 - b) + '</div>' +
            '<p style="margin:4px 0 0;font-size:13px;color:#334155;">' + esc(r.komentar) + '</p></div>';
        }
        document.getElementById("skorUlasan").innerHTML = (sum / rows.length).toFixed(1) + ' ★ <div style="font-size:10px;font-weight:400;">' + rows.length + ' ulasan</div>';
        list.innerHTML = html;
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
