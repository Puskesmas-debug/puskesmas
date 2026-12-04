(function () {
var SB = "https://" + "utmsghibhurnqcjupxnp" + ".supabase.co/rest/v1";
var KEY = "sb_publishable_e61x-ydtmkhZOFm1Mofl_g_oJfi_4LF";
var HDR = { "apikey": KEY, "Content-Type": "application/json", "Prefer": "return=representation" };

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
  function tampilkanDrafKomentarLokal() {
    var list = document.getElementById("daftarUlasanBox");
    if (!list) return;
    var lokal = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]");
    if (!lokal.length) return;
    var html = '<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;">💬 Draf & Riwayat Komentar Pengunjung (' + lokal.length + ')</div>';
    for (var i = 0; i < lokal.length; i++) {
      var it = lokal[i];
      var btg = "★".repeat(it.bintang || 5) + "☆".repeat(5 - (it.bintang || 5));
      html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:8px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
          '<strong style="font-size:13px;color:#0f172a;">' + esc(it.nama) + '</strong>' +
          '<span style="color:#f59e0b;font-size:13px;">' + btg + '</span>' +
        '</div>' +
        '<div style="font-size:13px;color:#334155;line-height:1.4;margin-bottom:4px;">' + esc(it.komentar) + '</div>' +
        '<div style="font-size:11px;color:#64748b;">🕒 ' + esc(it.waktu || "") + '</div>' +
      '</div>';
    }
    list.innerHTML = html;
  }
  setTimeout(tampilkanDrafKomentarLokal, 500);

  document.getElementById("btnPostUlasan").onclick = function () {
    var txt = document.getElementById("inKomen").value.trim();
    if (!txt) return alert("Tulis komentar terlebih dahulu.");
    var bp = this;
    bp.disabled = true;
    bp.textContent = "Mengirim...";

    var dataBaru = { nama: u.nama, email: u.email, bintang: starVal, komentar: txt, waktu: waktuWITA() };
    var lokal = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]");
    lokal.unshift(dataBaru);
    localStorage.setItem("kajang_ulasan_list", JSON.stringify(lokal));

    fetch(SB + "/antrean_kajang", {
      method: "POST",
      headers: HDR,
      body: JSON.stringify({
        nomor: "ULASAN-" + starVal,
        nama: u.nama,
        poli: "ULASAN_PUBLIK",
        tanggal: waktuWITA(),
        jam: JSON.stringify({ email: u.email, bintang: starVal, komentar: txt }),
        status: "PUBLIK"
      })
    })
    .catch(function () {})
    .finally(function () {
      document.getElementById("inKomen").value = "";
      bp.disabled = false;
      bp.textContent = "Posting Komentar";
      loadUlasan();
    });
  };
  }

  function loadUlasan() {
    var list = document.getElementById("daftarUlasanBox");
    if (!list) return;

    fetch(SB + "/antrean_kajang?poli=eq.ULASAN_PUBLIK&status=eq.PUBLIK&order=id.desc&limit=50", { headers: HDR })
      .then(function (r) { return r.json(); })
      .catch(function () { return []; })
      .then(function (rows) {
        var daftar = [];
        if (Array.isArray(rows) && rows.length) {
          for (var r = 0; r < rows.length; r++) {
            var meta = {};
            try { meta = JSON.parse(rows[r].jam || "{}"); } catch (e) {}
            daftar.push({
              id: rows[r].id,
              nama: rows[r].nama || "Pengunjung",
              email: meta.email || "-",
              bintang: Math.min(5, Math.max(1, parseInt(meta.bintang, 10) || 5)),
              komentar: meta.komentar || rows[r].jam || "",
              waktu: rows[r].tanggal || ""
            });
          }
        } else {
          daftar = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]");
        }

        var blokir = JSON.parse(localStorage.getItem("ulasanDihapusKajang") || "[]");
        daftar = daftar.filter(function (x) {
          var k = String(x.id || "") + "|" + (x.nama || "") + "|" + (x.komentar || "");
          return blokir.indexOf(k) === -1 && x.komentar !== "[DIHAPUS]";
        });

        if (!daftar.length) {
          list.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:12px;">Belum ada komentar pengunjung.</div>';
          return;
        }

        var isOp = sessionStorage.getItem("sesiOperatorKajang") === "true" || localStorage.getItem("sesiOperatorKajang") === "true";
        var sum = 0, html = '<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:10px;">💬 Komentar & Ulasan Pengunjung (' + daftar.length + ')</div>';

        for (var i = 0; i < daftar.length; i++) {
          var it = daftar[i];
          var b = Math.min(5, Math.max(1, parseInt(it.bintang, 10) || 5));
          sum += b;
          var btg = "★".repeat(b) + "☆".repeat(5 - b);
          var dataJson = encodeURIComponent(JSON.stringify(it));
          var btnHapus = isOp
            ? '<button type="button" onclick="hapusKomentarPublikOp(\'' + dataJson + '\')" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:bold;cursor:pointer;white-space:nowrap;">🗑️ Hapus</button>'
            : '';

          html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
            '<div>' +
              '<div style="margin-bottom:4px;"><strong style="font-size:13px;color:#0f172a;">' + esc(it.nama) + '</strong> <span style="color:#f59e0b;font-size:13px;margin-left:6px;">' + btg + '</span></div>' +
              '<div style="font-size:13px;color:#334155;line-height:1.45;margin-bottom:4px;">' + esc(it.komentar) + '</div>' +
              '<div style="font-size:11px;color:#64748b;">🕒 ' + esc(it.waktu || "") + '</div>' +
            '</div>' +
            btnHapus +
          '</div>';
        }
        list.innerHTML = html;
        var avgEl = document.getElementById("avgStarEl");
        if (avgEl) avgEl.textContent = (sum / daftar.length).toFixed(1) + " ★";
      });
  }

  window.hapusKomentarPublikOp = function (encodedItem) {
    var it = JSON.parse(decodeURIComponent(encodedItem));
    if (!confirm('Hapus komentar publik dari "' + it.nama + '"?\n\n"' + it.komentar + '"')) return;

    var blokir = JSON.parse(localStorage.getItem("ulasanDihapusKajang") || "[]");
    var k = String(it.id || "") + "|" + (it.nama || "") + "|" + (it.komentar || "");
    if (blokir.indexOf(k) === -1) {
      blokir.push(k);
      localStorage.setItem("ulasanDihapusKajang", JSON.stringify(blokir));
    }

    var lokal = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]");
    lokal = lokal.filter(function (x) { return !(x.nama === it.nama && x.komentar === it.komentar); });
    localStorage.setItem("kajang_ulasan_list", JSON.stringify(lokal));

    if (it.id) {
      fetch(SB + "/antrean_kajang?id=eq." + encodeURIComponent(it.id), {
        method: "PATCH", headers: HDR, body: JSON.stringify({ status: "DIHAPUS" })
      }).catch(function () {});
    }
    loadUlasan();
  };

  loadUlasan();
  setInterval(loadUlasan, 6000);
})();
