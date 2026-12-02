(function () {
  var SB_BASE = "https://supabase.co";
  var SB_ULASAN = SB_BASE + "/rest/v1/ulasan_kajang";
  var SB_ANTREAN = SB_BASE + "/rest/v1/antrean_kajang";
  var SB_KEY = "TEMPEL_KUNCI_EYJ_DARI_ANTREAN_SYNC_DISINI";
  var HDR = {
    "apikey": SB_KEY,
    "Authorization": "Bearer " + SB_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };

  function formatWaktuWITA() {
    var d = new Date();
    var bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    var wita = new Date(d.toLocaleString("en-US", { timeZone: "Asia/Makassar" }));
    var jam = String(wita.getHours()).padStart(2, "0");
    var mnt = String(wita.getMinutes()).padStart(2, "0");
    return wita.getDate() + " " + bulan[wita.getMonth()] + " " + wita.getFullYear() + " • " + jam + ":" + mnt + " WITA";
  }

  function bangunTampilan() {
    if (document.getElementById("seksiUlasanMapKajang")) return;

    var wadah = document.createElement("section");
    wadah.id = "seksiUlasanMapKajang";
    wadah.style.cssText = "max-width:880px;margin:36px auto;padding:0 16px;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;gap:22px;";

    wadah.innerHTML =
      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;box-shadow:0 4px 16px rgba(15,23,42,0.05);">' +
        '<div style="padding:18px 20px 12px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div>' +
            '<h3 style="margin:0 0 4px;font-size:18px;color:#0f172a;">📍 Lokasi & Bantuan Gawat Darurat</h3>' +
            '<p style="margin:0;font-size:13px;color:#64748b;">UPT Puskesmas Kajang — Tanah Jaya, Kec. Kajang, Kab. Bulukumba</p>' +
          '</div>' +
          '<a href="https://openstreetmap.org" target="_blank" rel="noopener noreferrer" style="background:#0f172a;color:#fff;text-decoration:none;padding:9px 14px;border-radius:10px;font-size:12px;font-weight:700;">🧭 Petunjuk Arah ke Puskesmas</a>' +
        '</div>' +
        '<iframe title="Peta UPT Puskesmas Kajang" width="100%" height="260" frameborder="0" style="border:0;display:block;" src="https://openstreetmap.org"></iframe>' +
        '<div style="padding:14px 20px;background:#fef2f2;border-top:1px solid #fecaca;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">' +
          '<div style="font-size:13px;color:#991b1b;"><strong>Butuh Penjemputan Darurat?</strong> Tidak perlu mengetik alamat, cukup tekan tombol merah untuk kirim titik lokasi Anda otomatis ke petugas.</div>' +
          '<button type="button" id="btnDaruratOtomatis" style="background:#dc2626;color:#fff;border:none;padding:11px 18px;border-radius:10px;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap;">🚨 Bantuan Darurat (Kirim Lokasi Otomatis)</button>' +
        '</div>' +
        '<div id="infoDaruratKajang" style="display:none;padding:10px 20px;background:#dcfce7;color:#166534;font-size:13px;font-weight:700;text-align:center;"></div>' +
      '</div>' +

      '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:22px;box-shadow:0 4px 16px rgba(15,23,42,0.05);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #f1f5f9;padding-bottom:14px;margin-bottom:16px;">' +
          '<div>' +
            '<h3 style="margin:0 0 4px;font-size:18px;color:#0f172a;">⭐ Penilaian & Komentar Pengunjung</h3>' +
            '<p style="margin:0;font-size:13px;color:#64748b;">Masukkan email dan nama Anda untuk memberikan penilaian bintang serta ulasan pelayanan.</p>' +
          '</div>' +
          '<div id="skorRataUlasan" style="text-align:right;background:#fefce8;border:1px solid #fde047;padding:8px 14px;border-radius:12px;">' +
            '<div style="font-size:20px;font-weight:800;color:#854d0e;">5.0 <span style="color:#f59e0b;">★</span></div>' +
            '<div style="font-size:11px;color:#a16207;">0 ulasan</div>' +
          '</div>' +
        '</div>' +

        '<div id="areaFormUlasanGoogle" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:18px;"></div>' +

        '<div id="listUlasanPengunjung" style="display:flex;flex-direction:column;gap:12px;max-height:360px;overflow-y:auto;">' +
          '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:14px;">Memuat ulasan pengunjung...</div>' +
        '</div>' +
      '</div>';

    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(wadah, footer);
    } else {
      document.body.appendChild(wadah);
    }

    renderFormUlasan();
    pasangTombolDarurat();
    muatUlasan();
  }

  function renderFormUlasan() {
    var box = document.getElementById("areaFormUlasanGoogle");
    if (!box) return;

    var sesiEmail = null;
    try {
      sesiEmail = JSON.parse(localStorage.getItem("kajang_ulasan_user") || "null");
    } catch (e) {}

    if (!sesiEmail || !sesiEmail.email) {
      box.innerHTML =
        '<div style="max-width:480px;margin:0 auto;">' +
          '<div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:8px;">Masuk dengan Email untuk Menulis Komentar:</div>' +
          '<div style="display:grid;grid-template-columns:1fr;gap:8px;">' +
            '<input type="email" id="loginEmailUlasan" placeholder="Alamat Email Anda (contoh: warga@gmail.com)" style="padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">' +
            '<input type="text" id="loginNamaUlasan" placeholder="Nama Lengkap Anda" style="padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;background:#fff;">' +
            '<button type="button" id="btnMasukEmailUlasan" style="background:#0f172a;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;">Lanjut Berkomentar</button>' +
          '</div>' +
        '</div>';

      document.getElementById("btnMasukEmailUlasan").onclick = function () {
        var em = (document.getElementById("loginEmailUlasan").value || "").trim();
        var nm = (document.getElementById("loginNamaUlasan").value || "").trim();
        if (!em || em.indexOf("@") === -1 || em.indexOf(".") === -1) {
          alert("Mohon masukkan alamat email yang valid (contoh: nama@gmail.com).");
          return;
        }
        if (!nm) {
          alert("Mohon masukkan nama Anda terlebih dahulu.");
          return;
        }
        localStorage.setItem("kajang_ulasan_user", JSON.stringify({ email: em, nama: nm }));
        renderFormUlasan();
      };
      return;
    }

    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<div style="width:32px;height:32px;border-radius:50%;background:#059669;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;">' + esc(sesiEmail.nama.charAt(0).toUpperCase()) + '</div>' +
          '<div>' +
            '<div style="font-size:13px;font-weight:700;color:#0f172a;">' + esc(sesiEmail.nama) + '</div>' +
            '<div style="font-size:11px;color:#64748b;">' + esc(sesiEmail.email) + '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" id="btnGantiEmailUlasan" style="background:none;border:none;color:#dc2626;font-size:12px;font-weight:600;cursor:pointer;">Ganti Email</button>' +
      '</div>' +
      '<div id="barisBintang" style="display:flex;align-items:center;gap:4px;font-size:26px;cursor:pointer;margin-bottom:8px;user-select:none;">' +
        '<span data-v="1" style="color:#f59e0b;">★</span>' +
        '<span data-v="2" style="color:#f59e0b;">★</span>' +
        '<span data-v="3" style="color:#f59e0b;">★</span>' +
        '<span data-v="4" style="color:#f59e0b;">★</span>' +
        '<span data-v="5" style="color:#f59e0b;">★</span>' +
        '<span id="labelBintang" style="font-size:12px;color:#64748b;margin-left:6px;font-weight:600;">Sangat Baik</span>' +
      '</div>' +
      '<textarea id="ulasanTeks" rows="2" placeholder="Tulis pengalaman dan komentar Anda tentang pelayanan UPT Puskesmas Kajang..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;margin-bottom:8px;resize:vertical;background:#fff;"></textarea>' +
      '<button type="button" id="btnKirimUlasan" style="background:#059669;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;">Posting Komentar</button>';

    document.getElementById("btnGantiEmailUlasan").onclick = function () {
      localStorage.removeItem("kajang_ulasan_user");
      renderFormUlasan();
    };

    var rating = 5;
    var ket = ["", "Kurang", "Cukup", "Baik", "Memuaskan", "Sangat Baik"];
    var stars = document.querySelectorAll("#barisBintang span[data-v]");
    var lbl = document.getElementById("labelBintang");
    for (var s = 0; s < stars.length; s++) {
      stars[s].onclick = function () {
        rating = parseInt(this.getAttribute("data-v"), 10) || 5;
        for (var j = 0; j < stars.length; j++) {
          stars[j].style.color = (j < rating) ? "#f59e0b" : "#cbd5e1";
        }
        if (lbl) lbl.textContent = ket[rating] || "";
      };
    }

    document.getElementById("btnKirimUlasan").onclick = function () {
      var teks = (document.getElementById("ulasanTeks").value || "").trim();
      if (!teks) {
        alert("Silakan tulis komentar Anda terlebih dahulu.");
        return;
      }
      var btnPost = this;
      btnPost.disabled = true;
      btnPost.textContent = "Memposting...";
      fetch(SB_ULASAN, {
        method: "POST",
        headers: HDR,
        body: JSON.stringify({
          nama: sesiEmail.nama,
          email: sesiEmail.email,
          bintang: rating,
          komentar: teks,
          waktu: formatWaktuWITA()
        })
      }).then(function () {
        document.getElementById("ulasanTeks").value = "";
        btnPost.disabled = false;
        btnPost.textContent = "Posting Komentar";
        muatUlasan();
      });
    };
  }

  function pasangTombolDarurat() {
    var btnDarurat = document.getElementById("btnDaruratOtomatis");
    var infoDarurat = document.getElementById("infoDaruratKajang");
    if (!btnDarurat) return;

    btnDarurat.onclick = function () {
      btnDarurat.disabled = true;
      btnDarurat.textContent = "⏳ Mendeteksi lokasi Anda...";
      function kirim(lat, lng) {
        fetch(SB_ANTREAN, {
          method: "POST",
          headers: HDR,
          body: JSON.stringify({
            nomor: "🚨 UGD",
            nama: "🚨 PANGGILAN DARURAT",
            alamat: (lat && lng) ? ("Titik GPS: " + lat + ", " + lng) : "GPS Tidak Aktif",
            poli: "UGD / Gawat Darurat",
            bayar: "DARURAT",
            waktu: formatWaktuWITA(),
            lat: lat,
            lng: lng
          })
        }).finally(function () {
          btnDarurat.disabled = false;
          btnDarurat.textContent = "✅ Lokasi Darurat Terkirim ke Petugas";
          btnDarurat.style.background = "#15803d";
          if (infoDarurat) {
            infoDarurat.style.display = "block";
            infoDarurat.textContent = "Petugas UPT Puskesmas Kajang telah menerima titik lokasi Anda secara otomatis.";
          }
        });
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          function (p) { kirim(p.coords.latitude.toFixed(6), p.coords.longitude.toFixed(6)); },
          function () { kirim("", ""); },
          { enableHighAccuracy: true, timeout: 7000 }
        );
      } else {
        kirim("", "");
      }
    };
  }

  function muatUlasan() {
    fetch(SB_ULASAN + "?select=*&order=id.desc&limit=50", { headers: HDR })
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) return;
        var list = document.getElementById("listUlasanPengunjung");
        var skor = document.getElementById("skorRataUlasan");
        if (!list) return;

        if (rows.length === 0) {
          list.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:14px;">Belum ada ulasan. Jadilah yang pertama memberi penilaian!</div>';
          return;
        }

        var sum = 0;
        var out = "";
        for (var i = 0; i < rows.length; i++) {
          var item = rows[i];
          var b = Math.min(5, Math.max(1, parseInt(item.bintang, 10) || 5));
          sum += b;
          var inisial = (item.nama || "P").trim().charAt(0).toUpperCase();
          var bintangStr = "★★★★★".substring(0, b) + "☆☆☆☆☆".substring(0, 5 - b);
          out +=
            '<div style="display:flex;gap:12px;padding:12px 14px;border:1px solid #f1f5f9;background:#f8fafc;border-radius:12px;">' +
              '<div style="width:36px;height:36px;border-radius:50%;background:#059669;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + esc(inisial) + '</div>' +
              '<div style="flex:1;min-width:0;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                  '<strong style="font-size:13px;color:#0f172a;">' + esc(item.nama) + '</strong>' +
                  '<span style="font-size:11px;color:#94a3b8;">' + esc(item.waktu || "") + '</span>' +
                '</div>' +
                '<div style="color:#f59e0b;font-size:14px;margin:2px 0;">' + bintangStr + '</div>' +
                '<p style="margin:0;font-size:13px;color:#334155;line-height:1.45;">' + esc(item.komentar) + '</p>' +
              '</div>' +
            '</div>';
        }

        if (skor) {
          skor.innerHTML =
            '<div style="font-size:20px;font-weight:800;color:#854d0e;">' + (sum / rows.length).toFixed(1) + ' <span style="color:#f59e0b;">★</span></div>' +
            '<div style="font-size:11px;color:#a16207;">Dari ' + rows.length + ' ulasan</div>';
        }
        list.innerHTML = out;
      });
  }

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bangunTampilan);
  } else {
    bangunTampilan();
  }
})();
