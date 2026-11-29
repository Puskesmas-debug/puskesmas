(function () {
  var css = document.createElement('style');
  css.textContent = '.auth-box-k{max-width:440px;margin:16px auto;background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:24px}.auth-tabs-k{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px;background:#e2e8f0;padding:4px;border-radius:10px}.auth-tab-k{border:none;padding:8px;border-radius:8px;font-weight:bold;font-size:13px;cursor:pointer;background:transparent;color:#475569}.auth-tab-k.active{background:#fff;color:#047857;box-shadow:0 1px 4px rgba(0,0,0,.1)}.sesi-bar-k{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#ecfdf5;border:1px solid #a7f3d0;padding:12px 16px;border-radius:10px;margin:0 auto 18px;max-width:540px}#modalAdmin > div{max-width:980px !important}';
  document.head.appendChild(css);

  var sec = document.getElementById('absensi-pegawai');
  if (!sec) return;

  var grid = sec.querySelector('.grid-2');
  var boxQR = grid ? grid.querySelector('.kotak-dashed') : null;
  var boxLog = sec.lastElementChild;
  var nav = document.querySelector('.nav-links');
  var panelAdmin = document.getElementById('panelAdmin');

  // Hilangkan kartu cetak barcode dari tampilan utama maupun atas dashboard operator
  if (boxQR && boxQR.parentNode) {
    boxQR.parentNode.removeChild(boxQR);
  }

  // Pindahkan langsung tabel monitoring pegawai ke bagian paling atas Dashboard Operator
  if (boxLog && boxLog !== grid && panelAdmin) {
    boxLog.style.display = 'block';
    boxLog.style.marginTop = '0';
    boxLog.style.marginBottom = '20px';
    var btnCetakQR = boxLog.querySelector('button[onclick*="cetakQRCode"]');
    if (btnCetakQR) btnCetakQR.style.display = 'none';
    panelAdmin.insertBefore(boxLog, panelAdmin.firstChild);
  }

  // Lepaskan formulir absensi dari DOM sebelum pegawai login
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
      if (kunci) {
        items[i].style.display = txt.indexOf('absensi') !== -1 ? 'inline-block' : 'none';
      } else {
        items[i].style.display = '';
      }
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
      '<div><label>Email Pegawai</label><input type="email" id="inLogEm" required placeholder="nama@puskesmaskajang.go.id" /></div>' +
      '<div><label>Password</label><input type="password" id="inLogPw" required placeholder="Masukkan password" /></div>' +
      '<button type="submit" class="btn-hijau">Masuk ke Pengisian Absensi</button>' +
    '</form>' +
    '<form id="fRegK" class="form-group hidden">' +
      '<div><label>Nama Lengkap & Gelar</label><input type="text" id="inRegNm" required placeholder="Contoh: Ns. Andi Rina, S.Kep" /></div>' +
      '<div><label>NIP / NRP BLUD</label><input type="text" id="inRegNip" required placeholder="Masukkan NIP / NRP" /></div>' +
      '<div><label>Email Pegawai</label><input type="email" id="inRegEm" required placeholder="nama@email.com" /></div>' +
      '<div><label>Buat Password</label><input type="password" id="inRegPw" required minlength="4" placeholder="Minimal 4 karakter" /></div>' +
      '<button type="submit" class="btn-hijau">Daftar & Isi Data Absensi</button>' +
    '</form>' +
    '<p id="msgLogK" style="margin-top:10px;font-size:13px;color:#dc2626;text-align:center;"></p>';
  sec.appendChild(authBox);

  var sesiBar = document.createElement('div');
  sesiBar.className = 'sesi-bar-k hidden';
  sesiBar.innerHTML =
    '<div><span style="font-size:12px;color:#065f46;">Login Aktif:</span><br><strong id="lblUserK" style="font-size:14px;">-</strong></div>' +
    '<button type="button" id="btnOutK" style="background:#dc2626;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:bold;cursor:pointer;">Keluar</button>';

  var akunList = JSON.parse(localStorage.getItem('akunPegawaiKajang') || '[]');
  var sesi = JSON.parse(sessionStorage.getItem('sesiPegawaiKajang') || 'null');

  function mintaGPSOtomatis() {
    if (typeof window.mintaIzinLokasiOtomatis === 'function') {
      window.mintaIzinLokasiOtomatis();
    }
  }

  function syncTampilan() {
    var modeAbsen = sec.style.display === 'block' || window.location.hash.indexOf('absensi') !== -1;
    if (modeAbsen) mintaGPSOtomatis();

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

  var bukaTabAsli = window.bukaTab;
  if (typeof bukaTabAsli === 'function') {
    window.bukaTab = function (m) {
      if (sesi && m !== 'absensi-pegawai') m = 'absensi-pegawai';
      bukaTabAsli(m);
      syncTampilan();
    };
  }

  document.getElementById('tLogK').onclick = function () {
    this.classList.add('active');
    document.getElementById('tRegK').classList.remove('active');
    document.getElementById('fLogK').classList.remove('hidden');
    document.getElementById('fRegK').classList.add('hidden');
    document.getElementById('msgLogK').innerText = '';
  };

  document.getElementById('tRegK').onclick = function () {
    this.classList.add('active');
    document.getElementById('tLogK').classList.remove('active');
    document.getElementById('fRegK').classList.remove('hidden');
    document.getElementById('fLogK').classList.add('hidden');
    document.getElementById('msgLogK').innerText = '';
  };

  document.getElementById('fRegK').onsubmit = function (e) {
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
  };

  document.getElementById('fLogK').onsubmit = function (e) {
    e.preventDefault();
    var email = document.getElementById('inLogEm').value.trim().toLowerCase();
    var pass = document.getElementById('inLogPw').value;
    var cocok = null;
    for (var i = 0; i < akunList.length; i++) {
      if (akunList[i].email === email && akunList[i].pass === pass) { cocok = akunList[i]; break; }
    }
    if (!cocok) {
      document.getElementById('msgLogK').innerText = 'Email atau password salah!';
      return;
    }
    sesi = { nama: cocok.nama, nip: cocok.nip, email: cocok.email };
    sessionStorage.setItem('sesiPegawaiKajang', JSON.stringify(sesi));
    e.target.reset();
    syncTampilan();
  };

  document.getElementById('btnOutK').onclick = function () {
    sesi = null;
    sessionStorage.removeItem('sesiPegawaiKajang');
    syncTampilan();
  };

  syncTampilan();
})();
