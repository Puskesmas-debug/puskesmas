(function () {
  if (window.location.href.toLowerCase().indexOf("operator") !== -1) return;

  var SB = "https://" + "utmsghibhurnqcjupxnp" + ".supabase.co/rest/v1";
  var KEY = "sb_publishable_e61x-ydtmkhZOFm1Mofl_g_oJfi_4LF";
  var HDR = { "apikey": KEY, "Content-Type": "application/json", "Prefer": "return=representation" };

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function waktuWITA() {
    var d = new Date();
    var tgl = d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
    var jam = d.toTimeString().slice(0, 5);
    return tgl + ", " + jam + " WITA";
  }

  var box = document.getElementById("boxDaruratUlasanKajang");
  if (!box) {
    box = document.createElement("div");
    box.id = "boxDaruratUlasanKajang";
    box.style.cssText = "max-width:960px;margin:28px auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;font-family:sans-serif;box-shadow:0 4px 16px rgba(15,23,42,0.06);";
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(box, footer);
    } else {
      document.body.appendChild(box);
    }
  }

  var starVal = 5;

  function renderKotakUlasan() {
    var u = null;
    try { u = JSON.parse(localStorage.getItem("kajang_ulasan_user") || "null"); } catch (e) {}

    var headerHtml =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
        '<div>' +
          '<h3 style="margin:0;font-size:18px;color:#0f172a;">⭐ Penilaian &amp; Komentar Pengunjung</h3>' +
          '<p style="margin:4px 0 0;font-size:13px;color:#64748b;">Login email Anda untuk memberikan penilaian bintang dan ulasan.</p>' +
        '</div>' +
        '<div id="avgStarEl" style="background:#fef3c7;color:#b45309;font-weight:800;padding:6px 12px;border-radius:10px;font-size:14px;">5.0 ★</div>' +
      '</div>';

    var formHtml = "";
    if (!u || !u.email) {
      formHtml =
        '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;max-width:460px;margin:0 auto 18px;">' +
          '<div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:10px;">Login Email untuk Menulis Komentar:</div>' +
          '<input id="inEmailUlasan" type="email" placeholder="Alamat Email (contoh: warga@gmail.com)" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;font-size:13px;">' +
          '<input id="inNamaUlasan" type="text" placeholder="Nama Lengkap Anda" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:10px;font-size:13px;">' +
          '<button id="btnMasukUlasan" type="button" style="width:100%;background:#0f172a;color:#fff;border:none;padding:11px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;">Masuk &amp; Tulis Komentar</button>' +
        '</div>';
    } else {
      var bintangBtns = "";
      for (var s = 1; s <= 5; s++) {
        bintangBtns += '<span class="pilih-btg" data-v="' + s + '" style="font-size:26px;cursor:pointer;color:' + (s <= starVal ? "#f59e0b" : "#cbd5e1") + ';margin-right:4px;">★</span>';
      }
      formHtml =
        '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:18px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<span style="font-size:13px;color:#0f172a;">Masuk sebagai: <strong>' + esc(u.nama) + '</strong> (' + esc(u.email) + ')</span>' +
            '<button id="btnKeluarUlasan" type="button" style="background:none;border:none;color:#dc2626;font-size:12px;font-weight:700;cursor:pointer;">Ganti Akun</button>' +
          '</div>' +
          '<div style="margin-bottom:8px;">' + bintangBtns + '</div>' +
          '<textarea id="inKomen" rows="3" placeholder="Tulis kritik, saran, atau pengalaman pelayanan Anda di Puskesmas Kajang..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;font-family:inherit;margin-bottom:10px;"></textarea>' +
          '<button id="btnPostUlasan" type="button" style="background:#059669;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;">Posting Komentar</button>' +
        '</div>';
    }

    box.innerHTML = headerHtml + formHtml + '<div id="daftarUlasanBox"><div style="text-align:center;color:#94a3b8;font-size:13px;padding:12px;">Memuat komentar pengunjung...</div></div>';
    var btnMasuk = document.getElementById("btnMasukUlasan");
    if (btnMasuk) {
      btnMasuk.onclick = function () {
        var em = (document.getElementById("inEmailUlasan").value || "").trim();
        var nm = (document.getElementById("inNamaUlasan").value || "").trim();
        if (!em || em.indexOf("@") === -1) return alert("Masukkan alamat email yang valid.");
        if (!nm) return alert("Masukkan nama lengkap Anda.");
        localStorage.setItem("kajang_ulasan_user", JSON.stringify({ email: em, nama: nm }));
        renderKotakUlasan();
      };
    }

    var btnKeluar = document.getElementById("btnKeluarUlasan");
    if (btnKeluar) {
      btnKeluar.onclick = function () {
        localStorage.removeItem("kajang_ulasan_user");
        renderKotakUlasan();
      };
    }

    var btgs = box.querySelectorAll(".pilih-btg");
    for (var b = 0; b < btgs.length; b++) {
      btgs[b].onclick = function () {
        starVal = parseInt(this.getAttribute("data-v"), 10) || 5;
        var all = box.querySelectorAll(".pilih-btg");
        for (var j = 0; j < all.length; j++) {
          all[j].style.color = (j + 1 <= starVal) ? "#f59e0b" : "#cbd5e1";
        }
      };
    }

    var btnPost = document.getElementById("btnPostUlasan");
    if (btnPost) {
      btnPost.onclick = function () {
        var txtEl = document.getElementById("inKomen");
        var txt = txtEl ? txtEl.value.trim() : "";
        if (!txt) return alert("Tulis komentar terlebih dahulu.");

        var bp = this;
        bp.disabled = true;
        bp.textContent = "Mengirim...";

        var wkt = waktuWITA();
        var dataBaru = { nama: u.nama, email: u.email, bintang: starVal, komentar: txt, waktu: wkt };
        var lokal = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]");
        lokal.unshift(dataBaru);
        localStorage.setItem("kajang_ulasan_list", JSON.stringify(lokal));

        var selesai = false;
        function selesaikanKirim() {
          if (selesai) return;
          selesai = true;
          if (txtEl) txtEl.value = "";
          bp.disabled = false;
          bp.textContent = "Posting Komentar";
          loadUlasan();
        }

        setTimeout(selesaikanKirim, 2000);

        fetch(SB + "/antrean_kajang", {
          method: "POST",
          headers: HDR,
          body: JSON.stringify({
            nomor: "ULASAN-" + starVal,
            nama: u.nama,
            poli: "ULASAN_PUBLIK",
            tanggal: wkt,
            jam: JSON.stringify({ email: u.email, bintang: starVal, komentar: txt }),
            status: "PUBLIK"
          })
        })
        .then(function () { selesaikanKirim(); })
        .catch(function () { selesaikanKirim(); });
      };
    }

    loadUlasan();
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
        var sum = 0;
        var html = '<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:10px;">💬 Komentar &amp; Ulasan Pengunjung (' + daftar.length + ')</div>';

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

  renderKotakUlasan();
  setInterval(loadUlasan, 6000);
})();
