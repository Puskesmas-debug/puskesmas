(function () {
  if (location.href.toLowerCase().indexOf("operator") !== -1) return;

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
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) + ", " + d.toTimeString().slice(0, 5) + " WITA";
  }

  var box = document.getElementById("boxDaruratUlasanKajang");
  if (!box) {
    box = document.createElement("div");
    box.id = "boxDaruratUlasanKajang";
    box.style.cssText = "max-width:960px;margin:28px auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;font-family:sans-serif;box-shadow:0 4px 16px rgba(15,23,42,0.06);";
    var ft = document.querySelector("footer");
    if (ft && ft.parentNode) ft.parentNode.insertBefore(box, ft);
    else document.body.appendChild(box);
  }

  var starVal = 5;
  function renderKotakUlasan() {
    var u = null;
    try { u = JSON.parse(localStorage.getItem("kajang_ulasan_user") || "null"); } catch (e) {}

    var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
      '<div><h3 style="margin:0;font-size:18px;color:#0f172a;">⭐ Penilaian &amp; Komentar Pengunjung</h3>' +
      '<p style="margin:4px 0 0;font-size:13px;color:#64748b;">Login email Anda untuk memberikan penilaian bintang dan ulasan.</p></div>' +
      '<div id="avgStarEl" style="background:#fef3c7;color:#b45309;font-weight:800;padding:6px 12px;border-radius:10px;font-size:14px;">5.0 ★</div></div>';

    if (!u || !u.email) {
      h += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;max-width:460px;margin:0 auto 18px;">' +
        '<div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:10px;">Login Email untuk Menulis Komentar:</div>' +
        '<input id="inEmailUlasan" type="email" placeholder="Alamat Email (contoh: warga@gmail.com)" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:8px;font-size:13px;">' +
        '<input id="inNamaUlasan" type="text" placeholder="Nama Lengkap Anda" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;margin-bottom:10px;font-size:13px;">' +
        '<button id="btnMasukUlasan" type="button" style="width:100%;background:#0f172a;color:#fff;border:none;padding:11px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;">Masuk &amp; Tulis Komentar</button></div>';
    } else {
      var btg = "";
      for (var s = 1; s <= 5; s++) btg += '<span class="pilih-btg" data-v="' + s + '" style="font-size:26px;cursor:pointer;color:' + (s <= starVal ? "#f59e0b" : "#cbd5e1") + ';margin-right:4px;">★</span>';
      h += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:18px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
        '<span style="font-size:13px;color:#0f172a;">Masuk sebagai: <strong>' + esc(u.nama) + '</strong> (' + esc(u.email) + ')</span>' +
        '<button id="btnKeluarUlasan" type="button" style="background:none;border:none;color:#dc2626;font-size:12px;font-weight:700;cursor:pointer;">Ganti Akun</button></div>' +
        '<div style="margin-bottom:8px;">' + btg + '</div>' +
        '<textarea id="inKomen" rows="3" placeholder="Tulis kritik, saran, atau pengalaman pelayanan Anda..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;margin-bottom:10px;"></textarea>' +
        '<button id="btnPostUlasan" type="button" style="background:#059669;color:#fff;border:none;padding:10px 18px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;">Posting Komentar</button></div>';
    }

    box.innerHTML = h + '<div id="daftarUlasanBox"></div>';
    pasangEventUlasan(u);
    loadUlasan();
  }
  function pasangEventUlasan(u) {
    var bm = document.getElementById("btnMasukUlasan");
    if (bm) bm.onclick = function () {
      var em = document.getElementById("inEmailUlasan").value.trim();
      var nm = document.getElementById("inNamaUlasan").value.trim();
      if (!em || em.indexOf("@") === -1) return alert("Masukkan alamat email yang valid.");
      if (!nm) return alert("Masukkan nama lengkap Anda.");
      localStorage.setItem("kajang_ulasan_user", JSON.stringify({ email: em, nama: nm }));
      renderKotakUlasan();
    };

    var bk = document.getElementById("btnKeluarUlasan");
    if (bk) bk.onclick = function () { localStorage.removeItem("kajang_ulasan_user"); renderKotakUlasan(); };

    var bs = box.querySelectorAll(".pilih-btg");
    for (var b = 0; b < bs.length; b++) bs[b].onclick = function () {
      starVal = parseInt(this.getAttribute("data-v"), 10) || 5;
      var all = box.querySelectorAll(".pilih-btg");
      for (var j = 0; j < all.length; j++) all[j].style.color = (j + 1 <= starVal) ? "#f59e0b" : "#cbd5e1";
    };

    var bp = document.getElementById("btnPostUlasan");
    if (bp) bp.onclick = function () {
      var txt = document.getElementById("inKomen").value.trim();
      if (!txt) return alert("Tulis komentar terlebih dahulu.");
      bp.disabled = true; bp.textContent = "Mengirim...";
      var wkt = waktuWITA();
      var lokal = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]");
      lokal.unshift({ nama: u.nama, email: u.email, bintang: starVal, komentar: txt, waktu: wkt });
      localStorage.setItem("kajang_ulasan_list", JSON.stringify(lokal));

      var done = false;
      function finish() {
        if (done) return; done = true;
        document.getElementById("inKomen").value = "";
        bp.disabled = false; bp.textContent = "Posting Komentar";
        loadUlasan();
      }
      setTimeout(finish, 2000);

      fetch(SB + "/antrean_kajang", {
        method: "POST", headers: HDR,
        body: JSON.stringify({
          nomor: "ULASAN-" + starVal,
          nama: u.nama,
          alamat: txt,
          poli: "ULASAN_PUBLIK",
          bayar: u.email,
          waktu: wkt
        })
      }).then(finish).catch(finish);
    };
  }

  function loadUlasan() {
    var list = document.getElementById("daftarUlasanBox");
    if (!list) return;
    fetch(SB + "/antrean_kajang?poli=eq.ULASAN_PUBLIK&order=id.desc&limit=50", { headers: HDR })
      .then(function (r) { return r.json(); }).catch(function () { return []; })
      .then(function (rows) {
        var daftar = [];
        if (Array.isArray(rows) && rows.length) {
          for (var r = 0; r < rows.length; r++) {
            var btgNum = parseInt(String(rows[r].nomor || "5").replace(/\D/g, ""), 10) || 5;
            daftar.push({
              id: rows[r].id,
              nama: rows[r].nama || "Pengunjung",
              bintang: btgNum,
              komentar: rows[r].alamat || "",
              waktu: rows[r].waktu || ""
            });
          }
        } else { daftar = JSON.parse(localStorage.getItem("kajang_ulasan_list") || "[]"); }

        var blokir = JSON.parse(localStorage.getItem("ulasanDihapusKajang") || "[]");
        daftar = daftar.filter(function (x) { return blokir.indexOf(String(x.id || "") + "|" + x.nama + "|" + x.komentar) === -1; });
        if (!daftar.length) { list.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:12px;">Belum ada komentar pengunjung.</div>'; return; }

        var isOp = sessionStorage.getItem("sesiOperatorKajang") === "true" || localStorage.getItem("sesiOperatorKajang") === "true";
        var sum = 0, html = '<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:10px;">💬 Komentar &amp; Ulasan Pengunjung (' + daftar.length + ')</div>';
        for (var i = 0; i < daftar.length; i++) {
          var it = daftar[i], b = Math.min(5, Math.max(1, it.bintang || 5)); sum += b;
          var btn = isOp ? '<button type="button" onclick="hapusKomentarPublikOp(\'' + encodeURIComponent(JSON.stringify(it)) + '\')" style="background:#dc2626;color:#fff;border:none;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:bold;cursor:pointer;">🗑️ Hapus</button>' : '';
          html += '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
            '<div><div style="margin-bottom:4px;"><strong style="font-size:13px;color:#0f172a;">' + esc(it.nama) + '</strong> <span style="color:#f59e0b;margin-left:6px;">' + "★".repeat(b) + "☆".repeat(5 - b) + '</span></div>' +
            '<div style="font-size:13px;color:#334155;margin-bottom:4px;">' + esc(it.komentar) + '</div><div style="font-size:11px;color:#64748b;">🕒 ' + esc(it.waktu) + '</div></div>' + btn + '</div>';
        }
        list.innerHTML = html;
        var avg = document.getElementById("avgStarEl"); if (avg) avg.textContent = (sum / daftar.length).toFixed(1) + " ★";
      });
  }

  window.hapusKomentarPublikOp = function (enc) {
    var it = JSON.parse(decodeURIComponent(enc));
    if (!confirm('Hapus komentar dari "' + it.nama + '"?')) return;
    var blokir = JSON.parse(localStorage.getItem("ulasanDihapusKajang") || "[]");
    blokir.push(String(it.id || "") + "|" + it.nama + "|" + it.komentar);
    localStorage.setItem("ulasanDihapusKajang", JSON.stringify(blokir));
    if (it.id) fetch(SB + "/antrean_kajang?id=eq." + encodeURIComponent(it.id), { method: "PATCH", headers: HDR, body: JSON.stringify({ status: "DIHAPUS" }) }).catch(function () {});
    loadUlasan();
  };

  renderKotakUlasan();
  setInterval(loadUlasan, 6000);
})();

