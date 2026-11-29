(function () {
  const style = document.createElement('style');
  style.textContent = `
    .auth-box-kajang { max-width: 440px; margin: 16px auto; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 14px; padding: 24px; }
    .auth-tabs-kajang { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; background: #e2e8f0; padding: 4px; border-radius: 10px; }
    .auth-tab-kajang { border: none; padding: 8px; border-radius: 8px; font-weight: bold; font-size: 13px; cursor: pointer; background: transparent; color: #475569; }
    .auth-tab-kajang.active { background: white; color: #047857; box-shadow: 0 1px 4px rgba(0,0,0,0.1); }
    .pegawai-session-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 12px 16px; border-radius: 10px; margin-bottom: 18px; max-width: 540px; margin-left: auto; margin-right: auto; }
  `;
  document.head.appendChild(style);

  const secAbsen = document.getElementById('absensi-pegawai');
  if (!secAbsen) return;

  const gridAbsen = secAbsen.querySelector('.grid-2');
  const kotakQR = gridAbsen ? gridAbsen.querySelector('.kotak-dashed') : null;
  const kotakLog = secAbsen.lastElementChild;

  if (kotakQR) kotakQR.style.display = 'none';
  if (kotakLog && kotakLog !== gridAbsen) kotakLog.style.display = 'none';
  if (gridAbsen) {
    gridAbsen.style.gridTemplateColumns = '1fr';
    gridAbsen.style.maxWidth = '540px';
    gridAbsen.style.margin = 'auto';
  }

  const authWrapper = document.createElement('div');
  authWrapper.id = 'wrapperLoginPegawai';
  authWrapper.className = 'auth-box-kajang';
  authWrapper.innerHTML = `
    <div class="auth-tabs-kajang">
      <button type="button" id="btnModeLogin" class="auth-tab-kajang active">Masuk (Login)</button>
      <button type="button" id="btnModeDaftar" class="auth-tab-kajang">Daftar Akun Baru</button>
    </div>
    <form id="fLoginPegawai" class="form-group">
      <div><label>Email Pegawai</label><input type="email" id="inLoginEmail" required placeholder="nama@puskesmaskajang.go.id" /></div>
      <div><label>Password</label><input type="password" id="inLoginPass" required placeholder="Masukkan password" /></div>
      <button type="submit" class="btn-hijau">Masuk ke Formulir Absensi</button>
    </form>
    <form id="fDaftarPegawai" class="form-group hidden">
      <div><label>Nama Lengkap & Gelar</label><input type="text" id="inRegNama" required placeholder="Contoh: Ns. Andi Rina, S.Kep" /></div>
      <div><label>NIP / NRP BLUD</label><input type="text" id="inRegNip" required placeholder="Masukkan NIP / NRP" /></div>
      <div><label>Email Pegawai</label><input type="email" id="inRegEmail" required placeholder="nama@email.com" /></div>
      <div><label>Buat Password</label><input type="password" id="inRegPass" required minlength="4" placeholder="Minimal 4 karakter" /></div>
      <button type="submit" class="btn-hijau">Buat Akun & Masuk</button>
    </form>
    <p id="msgLoginPegawai" style="margin-top:10px;font-size:13px;color:#dc2626;text-align:center;"></p>
  `;
  secAbsen.insertBefore(authWrapper, gridAbsen);

  const sessionBar = document.createElement('div');
  sessionBar.id = 'barSesiPegawai';
  sessionBar.className = 'pegawai-session-bar hidden';
  sessionBar.innerHTML = `
    <div>
      <span style="font-size:12px;color:#065f46;">Login Aktif Sebagai:</span><br>
      <strong id="lblNamaAktif" style="font-size:14px;">-</strong>
    </div>
    <button type="button" id="btnKeluarPegawai" style="background:#dc2626;color:white;border:none;padding:7px 14px;border-radius:8px;font-size:12px;font-weight:bold;cursor:pointer;">Keluar</button>
  `;
  secAbsen.insertBefore(sessionBar, gridAbsen);

  let daftarAkun = JSON.parse(localStorage.getItem('akunPegawaiKajang')) || [];
  let sesiAktif = JSON.parse(sessionStorage.getItem('sesiPegawaiKajang')) || null;

  function perbaruiTampilanAuth() {
    const inNama = document.getElementById('namaPegawai');
    const inNip = document.getElementById('nipPegawai');
    if (sesiAktif) {
      authWrapper.classList.add('hidden');
      sessionBar.classList.remove('hidden');
      if (gridAbsen) gridAbsen.classList.remove('hidden');
      document.getElementById('lblNamaAktif').innerText = `${sesiAktif.nama} (${sesiAktif.email})`;
      if (inNama) { inNama.value = sesiAktif.nama; inNama.readOnly = true; }
      if (inNip) { inNip.value = sesiAktif.nip; inNip.readOnly = true; }
    } else {
      authWrapper.classList.remove('hidden');
      sessionBar.classList.add('hidden');
      if (gridAbsen) gridAbsen.classList.add('hidden');
    }
  }

  document.getElementById('btnModeLogin').onclick = () => {
    document.getElementById('btnModeLogin').classList.add('active');
    document.getElementById('btnModeDaftar').classList.remove('active');
    document.getElementById('fLoginPegawai').classList.remove('hidden');
    document.getElementById('fDaftarPegawai').classList.add('hidden');
    document.getElementById('msgLoginPegawai').innerText = '';
  };

  document.getElementById('btnModeDaftar').onclick = () => {
    document.getElementById('btnModeDaftar').classList.add('active');
    document.getElementById('btnModeLogin').classList.remove('active');
    document.getElementById('fDaftarPegawai').classList.remove('hidden');
    document.getElementById('fLoginPegawai').classList.add('hidden');
    document.getElementById('msgLoginPegawai').innerText = '';
  };

  document.getElementById('fDaftarPegawai').onsubmit = (e) => {
    e.preventDefault();
    const nama = document.getElementById('inRegNama').value.trim();
    const nip = document.getElementById('inRegNip').value.trim();
    const email = document.getElementById('inRegEmail').value.trim().toLowerCase();
    const pass = document.getElementById('inRegPass').value;
    if (daftarAkun.some(a => a.email === email)) {
      document.getElementById('msgLoginPegawai').innerText = 'Email sudah terdaftar, silakan langsung login.';
      return;
    }
    daftarAkun.push({ nama, nip, email, pass });
    localStorage.setItem('akunPegawaiKajang', JSON.stringify(daftarAkun));
    sesiAktif = { nama, nip, email };
    sessionStorage.setItem('sesiPegawaiKajang', JSON.stringify(sesiAktif));
    e.target.reset();
    perbaruiTampilanAuth();
  };

  document.getElementById('fLoginPegawai').onsubmit = (e) => {
    e.preventDefault();
    const email = document.getElementById('inLoginEmail').value.trim().toLowerCase();
    const pass = document.getElementById('inLoginPass').value;
    const akun = daftarAkun.find(a => a.email === email && a.pass === pass);
    if (!akun) {
      document.getElementById('msgLoginPegawai').innerText = 'Email atau password salah!';
      return;
    }
    sesiAktif = { nama: akun.nama, nip: akun.nip, email: akun.email };
    sessionStorage.setItem('sesiPegawaiKajang', JSON.stringify(sesiAktif));
    e.target.reset();
    perbaruiTampilanAuth();
  };

  document.getElementById('btnKeluarPegawai').onclick = () => {
    sesiAktif = null;
    sessionStorage.removeItem('sesiPegawaiKajang');
    perbaruiTampilanAuth();
  };

  const panelAdmin = document.getElementById('panelAdmin');
  if (panelAdmin && kotakLog && kotakQR) {
    kotakQR.style.display = 'flex';
    kotakLog.style.display = 'block';
    panelAdmin.appendChild(kotakQR);
    panelAdmin.appendChild(kotakLog);
  }

  window.cetakQRCode = function () {
    const alamatWeb = window.location.origin + '/#absensi-pegawai';
    const dataQR = 'https://qrserver.com' + encodeURIComponent(alamatWeb);
    const w = window.open('', '', 'width=500,height=620');
    w.document.write('<div style="text-align:center;font-family:sans-serif;padding:30px;border:3px solid #047857;border-radius:16px;"><h2 style="color:#047857;">BLUD UPT PUSKESMAS KAJANG</h2><p>Jl. Pendidikan Kel. Tanah Jaya Kec. Kajang</p><hr style="margin:16px 0;" /><h3>SCAN QR CODE ABSENSI PEGAWAI</h3><img src="' + dataQR + '" style="width:220px;height:220px;margin:12px auto;" /><p style="font-weight:bold;color:#047857;">Kode Harian: KAJANG2026</p><p style="font-size:12px;color:#64748b;">Scan menggunakan Kamera HP, login dengan email & password pegawai, izinkan GPS, lalu foto selfie.</p></div>');
    w.document.close();
    setTimeout(() => w.print(), 700);
  };

  perbaruiTampilanAuth();
})();
