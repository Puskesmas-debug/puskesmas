(function () {
  var css = document.createElement('style');
  css.textContent = '.auth-box-k{max-width:440px;margin:16px auto;background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:24px}.auth-tabs-k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px;background:#e2e8f0;padding:4px;border-radius:10px}.auth-tab-k{border:none;padding:8px;border-radius:8px;font-weight:bold;font-size:13px;cursor:pointer;background:transparent;color:#475569}.auth-tab-k.active{background:#fff;color:#047857;box-shadow:0 1px 4px rgba(0,0,0,.1)}.sesi-bar-k{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#ecfdf5;border:1px solid #a7f3d0;padding:12px 16px;border-radius:10px;margin:0 auto 18px;max-width:540px}';
  document.head.appendChild(css);

  var sec = document.getElementById('absensi-pegawai');
  if (!sec) return;

  var grid = sec.querySelector('.grid-2');
  var boxQR = grid ? grid.querySelector('.kotak-dashed') : null;
  var boxLog = sec.lastElementChild;
  var nav = document.querySelector('.nav-links');

  if (boxQR && boxQR.parentNode) boxQR.parentNode.removeChild(boxQR);
  if (boxLog && boxLog !== grid && boxLog.parentNode) boxLog.parentNode.removeChild(boxLog);

  var btnOp = document.querySelector('.btn-admin-nav');
  if (btnOp) {
    btnOp.innerText = 'Login Operator';
    btnOp.onclick = function () { window.location.href = '/operator.html'; };
  }

  if (grid) {
    grid.style.gridTemplateColumns = '1fr';
    grid.style.maxWidth = '540px';
    grid.style.margin = 'auto';
    if (grid.parentNode) grid.parentNode.removeChild(grid);
  }

  function kunciMenuNavigasi(kunci) {
    if (!nav) return;
    var items = nav.children;
    for (var i = 0; i < items.length; i++) {
      var txt = (items[i].textContent || '').toLowerCase();
      items[i].style.display = kunci ? (txt.indexOf('absensi') !== -1 ? 'inline-block' : 'none') : '';
    }
  }

  var authBox = document.createElement('div');
  authBox.className = 'auth-box-k';
  authBox.innerHTML =
    '<div class="auth-tabs-k">' +
      '<button type="button" id="tLogK" class="auth-tab-k active">Masuk (Login)</button>' +
      '<button type="button" id="tRegK" class="auth-tab-k">Daftar Akun Baru</button>' +
    '</div>' +
    '<form id="fLogK" class="form-group">' +
      '<div><label>Email Pegawai</label><input type="email" id="inLogEm" required placeholder="nama@gmail.com" /></div>' +
      '<div><label>Password</label><input type="password" id="inLogPw" required placeholder="Masukkan password" /></div>' +
      '<button type="submit" class="btn-hijau">Masuk ke Pengisian Absensi</button>' +
    '</form>' +
    '<form id="fRegK" class="form-group hidden">' +
      '<div><label>Nama Lengkap & Gelar</label><input type="text" id="inRegNm" required placeholder="Contoh: Ns. Andi Rina, S.Kep" /></div>' +
      '<div><label>NIP / NRP BLUD</label><input type="text" id="inRegNip" required placeholder="Masukkan NIP / NRP" /></div>' +
      '<div><label>Email Pegawai</label><input type="email" id="inRegEm" required placeholder="nama@gmail.com" /></div>' +
      '<div><label>Buat Password</label><input type="password" id="inRegPw" required minlength="4" placeholder="Minimal 4 karakter" /></div>' +
      '<button type="submit" class="btn-hijau">Daftar & Isi Data Absensi</button>' +
    '</form>' +
    '<p id="msgLogK" style="margin-top:10px;font-size:13px;color:#dc2626;text-align:center;"></p>';
  sec.appendChild(authBox);

  var sesiBar = document.createElement('div');
  sesiBar.className = 'sesi-bar-k hidden';
  sesiBar.innerHTML =
    '<div><span style="font-size:12px;color:#065f46;">Login Aktif:</span><br><strong id="lblUserK" style="font-size:14px;">-</strong></div>' +
    '<button type="button" id="btnOutK" style="background:#dc2626;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-size:12px;font-weight:bold;cursor:pointer;">Keluar</button>';

  var akunList = JSON.parse(localStorage.getItem('akunPegawaiKajang') || '[]');
  var sesi = JSON.parse(sessionStorage.getItem('sesiPegawaiKajang') || 'null');

  function syncTampilan() {
    var modeAbsen = sec.style.display === 'block' || window.location.hash.indexOf('absensi') !== -1;
    if (modeAbsen && typeof window.mintaIzinLokasiOtomatis === 'function') {
      window.mintaIzinLokasiOtomatis();
    }

    if (sesi) {
      if (authBox.parentNode) authBox.parentNode.removeChild(authBox);
      if (!sesiBar.parentNode) sec.appendChild(sesiBar);
      sesiBar.classList.remove('hidden');
      if (grid && !grid.parentNode) sec.appendChild(grid);

      document.getElementById('lblUserK').innerText = sesi.nama + ' (' + sesi.email + ')';
      var inNm = document.getElementById('namaPegawai');
      var inNip = document.getElementById('nipPegawai');
      if (inNm) { inNm.value = sesi.nama; inNm.readOnly = true; }
      if (inNip) { inNip.value = sesi.nip; inNip.readOnly = true; }
      kunciMenuNavigasi(true);
    } else {
      if (sesiBar.parentNode) sesiBar.parentNode.removeChild(sesiBar);
      if (grid && grid.parentNode) grid.parentNode.removeChild(grid);
      if (!authBox.parentNode) sec.appendChild(authBox);
      kunciMenuNavigasi(modeAbsen);
    }
  }

  // Perbaiki link Google Maps otomatis setiap kali data absensi disimpan
  var origSetItem = localStorage.setItem;
  localStorage.setItem = function (key, val) {
    if (key === 'logAbsensiKajang') {
      try {
        var arr = JSON.parse(val);
        for (var j = 0; j < arr.length; j++) {
          if (arr[j].koordinat) {
            var kClean = arr[j].koordinat.replace(/\s+/g, '');
            arr[j].maps = 'https://google.com/maps?q=' + kClean;
          }
        }
        val = JSON.stringify(arr);
      } catch (e) {}
    }
    origSetItem.apply(this, [key, val]);
  };

  // Delegasi klik global agar tombol Keluar, Masuk, dan Daftar selalu merespons
  document.addEventListener('click', function (e) {
    if (!e.target) return;
    if (e.target.id === 'btnOutK') {
      sesi = null;
      sessionStorage.removeItem('sesiPegawaiKajang');
      sessionStorage.removeItem('sesiOtpEmailKajang');
      syncTampilan();
    } else if (e.target.id === 'tLogK') {
      e.target.classList.add('active');
      var tReg = document.getElementById('tRegK');
      if (tReg) tReg.classList.remove('active');
      document.getElementById('fLogK').classList.remove('hidden');
      document.getElementById('fRegK').classList.add('hidden');
      document.getElementById('msgLogK').innerText = '';
    } else if (e.target.id === 'tRegK') {
      e.target.classList.add('active');
      var tLog = document.getElementById('tLogK');
      if (tLog) tLog.classList.remove('active');
      document.getElementById('fRegK').classList.remove('hidden');
      document.getElementById('fLogK').classList.add('hidden');
      document.getElementById('msgLogK').innerText = '';
    }
  });

  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'fRegK') {
      e.preventDefault();
      var nama = document.getElementById('inRegNm').value.trim();
      var nip = document.getElementById('inRegNip').value.trim();
      var email = document.getElementById('inRegEm').value.trim().toLowerCase();
      var pass = document.getElementById('inRegPw').value;
      if (akunList.some(function (a) { return a.email === email; })) {
        document.getElementById('msgLogK').innerText = 'Email sudah terdaftar, silakan langsung login.';
        return;
      }
      akunList.push({ nama: nama, nip: nip, email: email, pass: pass });
      localStorage.setItem('akunPegawaiKajang', JSON.stringify(akunList));
      sesi = { nama: nama, nip: nip, email: email };
      sessionStorage.setItem('sesiPegawaiKajang', JSON.stringify(sesi));
      e.target.reset();
      syncTampilan();
    } else if (e.target && e.target.id === 'fLogK') {
      e.preventDefault();
      var emailL = document.getElementById('inLogEm').value.trim().toLowerCase();
      var passL = document.getElementById('inLogPw').value;
      var cocok = null;
      for (var i = 0; i < akunList.length; i++) {
        if (akunList[i].email === emailL && akunList[i].pass === passL) { cocok = akunList[i]; break; }
      }
      if (!cocok) {
        document.getElementById('msgLogK').innerText = 'Email atau password salah!';
        return;
      }
      sesi = { nama: cocok.nama, nip: cocok.nip, email: cocok.email };
      sessionStorage.setItem('sesiPegawaiKajang', JSON.stringify(sesi));
      e.target.reset();
      syncTampilan();
    }
  });

  var bukaTabAsli = window.bukaTab;
  if (typeof bukaTabAsli === 'function') {
    window.bukaTab = function (m) {
      if (sesi && m !== 'absensi-pegawai') m = 'absensi-pegawai';
      bukaTabAsli(m);
      syncTampilan();
    };
  }

  syncTampilan();
})();
