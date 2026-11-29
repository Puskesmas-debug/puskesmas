// 1. Tanggal & Jadwal Poli
const elTanggal = document.getElementById('tanggalHariIni');
if (elTanggal) {
  elTanggal.innerText = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

const jadwalPoli = [
  { poli: 'Poli Umum', dokter: 'dr. Andi Nurul Hidayah', jam: '08.00 - 13.00 WITA', status: 'BUKA' },
  { poli: 'Poli Gigi & Mulut', dokter: 'drg. Muhammad Akbar', jam: '08.00 - 12.30 WITA', status: 'BUKA' },
  { poli: 'Poli KIA / Ibu & Anak', dokter: 'Bidan Hj. St. Rahmah, S.Tr.Keb', jam: '08.00 - 13.00 WITA', status: 'BUKA' },
  { poli: 'Poli Lansia & PTM', dokter: 'dr. Rezky Amalia', jam: '08.00 - 12.00 WITA', status: 'ISTIRAHAT' },
  { poli: 'Unit Gawat Darurat (UGD)', dokter: 'Tim Dokter & Perawat Jaga', jam: '24 Jam Nonstop', status: 'SIAGA 24 JAM' }
];

const tbody = document.getElementById('tabelJadwalBody');
if (tbody) {
  tbody.innerHTML = jadwalPoli.map(item => {
    const badgeClass = item.status === 'ISTIRAHAT' ? 'badge-istirahat' : 'badge-buka';
    return `<tr><td><strong>${item.poli}</strong></td><td>${item.dokter}</td><td>${item.jam}</td><td><span class="${badgeClass}">${item.status}</span></td></tr>`;
  }).join('');
}

// 2. Pemisah Setiap Menu (Beranda, Antrean, Jadwal, IMT, Absensi)
function bukaTab(namaMenu) {
  const beranda = document.getElementById('halaman-beranda');
  if (beranda) beranda.style.display = 'none';
  document.querySelectorAll('main > section').forEach(sec => {
    sec.style.display = 'none';
  });
  if (namaMenu === 'beranda') {
    if (beranda) beranda.style.display = 'block';
  } else {
    const target = document.getElementById(namaMenu);
    if (target) target.style.display = 'block';
  }
  window.scrollTo(0, 0);
}

if (window.location.hash === '#absensi' || window.location.hash === '#absensi-pegawai') {
  bukaTab('absensi-pegawai');
} else {
  bukaTab('beranda');
}

// 3. Antrean Online & Kalkulator IMT
let daftarAntrean = JSON.parse(localStorage.getItem('antreanPuskesmas')) || [];
updateStatistik();

function updateStatistik() {
  const elTotal = document.getElementById('totalPendaftar');
  if (elTotal) elTotal.innerText = daftarAntrean.length;
  if (daftarAntrean.length > 0) {
    const terakhir = daftarAntrean[daftarAntrean.length - 1];
    document.getElementById('nomorDipanggil').innerText = terakhir.nomor;
    document.getElementById('poliDipanggil').innerText = terakhir.poli;
  }
}

const formAntrean = document.getElementById('formAntrean');
if (formAntrean) {
  formAntrean.addEventListener('submit', function(e) {
    e.preventDefault();
    const nama = document.getElementById('namaPasien').value;
    const nik = document.getElementById('nikPasien').value;
    const bayar = document.getElementById('jenisBayar').value;
    const poli = document.getElementById('poliTujuan').value;
    const keluhan = document.getElementById('keluhanPasien').value || '-';
    const kodePoli = poli.includes('Umum') ? 'A' : poli.includes('Gigi') ? 'B' : poli.includes('KIA') ? 'C' : 'D';
    const nomorTiket = `${kodePoli}-${String(daftarAntrean.length + 1).padStart(3, '0')}`;

    daftarAntrean.push({ nomor: nomorTiket, nama, nik, bayar, poli, keluhan, waktu: new Date().toLocaleTimeString('id-ID') });
    localStorage.setItem('antreanPuskesmas', JSON.stringify(daftarAntrean));
    updateStatistik();

    const pesanWA = encodeURIComponent(`*TIKET ANTREAN ONLINE BLUD UPT PUSKESMAS KAJANG*\nNo. Antrean: *${nomorTiket}*\nNama: ${nama}\nNIK/BPJS: ${nik}\nPoli: ${poli}\nPembayaran: ${bayar}\nKeluhan: ${keluhan}`);
    document.getElementById('kotakTiket').innerHTML = `<span class="badge-buka">Pendaftaran Berhasil!</span><p style="font-size:12px;color:#64748b;margin-top:10px;">Nomor Antrean:</p><p style="font-size:42px;font-weight:900;color:#047857;margin:4px 0;">${nomorTiket}</p><p style="font-weight:bold;">${nama}</p><p style="font-size:12px;color:#475569;margin-bottom:14px;">${poli} • ${bayar}</p><a href="https://wa.me{pesanWA}" target="_blank" style="background:#16a34a;color:white;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:bold;font-size:14px;">Kirim Tiket ke WhatsApp Loket</a>`;
    this.reset();
  });
}

function hitungIMT() {
  const bb = parseFloat(document.getElementById('beratBadan').value);
  const tb = parseFloat(document.getElementById('tinggiBadan').value) / 100;
  const box = document.getElementById('hasilIMT');
  if (!bb || !tb || tb <= 0) { box.innerHTML = '<span style="color:#dc2626;font-weight:bold;">Isi berat dan tinggi badan dengan benar!</span>'; return; }
  const imt = (bb / (tb * tb)).toFixed(1);
  let kategori = imt < 18.5 ? 'Berat Badan Kurang (Kurus)' : imt <= 25.0 ? 'Berat Badan Normal (Ideal)' : imt <= 27.0 ? 'Gemuk Ringan' : 'Obesitas';
  box.innerHTML = `<p style="font-size:12px;color:#64748b;">Nilai IMT Anda:</p><p style="font-size:20px;font-weight:800;color:#0f766e;">${imt} kg/m² — ${kategori}</p>`;
}

// 4. Absensi Barcode + Deteksi HP + GPS + Excel CSV
const PUSKESMAS_LAT = -5.326450;
const PUSKESMAS_LON = 120.320850;
const KODE_QR_SAH = "KAJANG2026";
let logAbsensi = JSON.parse(localStorage.getItem('logAbsensiKajang')) || [];
renderLogAbsen();

function deteksiPerangkatHP() {
  const ua = navigator.userAgent;
  let tipeHP = "Perangkat Tidak Dikenal";
  if (/Android/i.test(ua)) {
    const m = ua.match(/Android\s([0-9.]+);\s([^;)]+)/);
    tipeHP = m ? `HP Android (${m.pop().trim()})` : "HP Android";
  } else if (/iPhone|iPad|iPod/i.test(ua)) {
    tipeHP = "Apple iPhone / iOS";
  } else if (/Windows/i.test(ua)) {
    tipeHP = "Laptop / PC Windows";
  }
  const browser = /Chrome/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "Browser";
  return `${tipeHP} • ${browser}`;
}

function hitungJarakMeter(lat1, lon1, lat2, lon2) {
  const R = 6371e3, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function prosesAbsensiGPS() {
  const nama = document.getElementById('namaPegawai').value.trim();
  const nip = document.getElementById('nipPegawai').value.trim();
  const jenis = document.getElementById('jenisAbsen').value;
  const kodeQr = document.getElementById('kodeQrInput').value.trim().toUpperCase();
  const statusBox = document.getElementById('statusAbsenBox');

  if (!nama || !nip) { alert("Mohon isi Nama Pegawai dan NIP/NRP!"); return; }
  if (kodeQr !== KODE_QR_SAH) {
    statusBox.style.display = "block"; statusBox.style.background = "#fee2e2"; statusBox.style.color = "#991b1b";
    statusBox.innerHTML = "<strong>Kode QR Salah!</strong> Masukkan kode QR Puskesmas."; return;
  }

  const infoPerangkat = deteksiPerangkatHP();
  const tglSekarang = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const jamSekarang = new Date().toLocaleTimeString('id-ID');

  statusBox.style.display = "block"; statusBox.style.background = "#fef3c7"; statusBox.style.color = "#92400e";
  statusBox.innerHTML = "Mengakses lokasi GPS & jaringan HP... Klik 'Izinkan / Allow' pada pop-up.";

  function simpanHasilLokasi(pos) {
    const lat = pos.coords.latitude.toFixed(6);
    const lon = pos.coords.longitude.toFixed(6);
    const jarak = hitungJarakMeter(PUSKESMAS_LAT, PUSKESMAS_LON, pos.coords.latitude, pos.coords.longitude);
    const diKantor = jarak <= 150;

    logAbsensi.unshift({
      tanggal: tglSekarang, jam: jamSekarang, nama, nip, jenis, perangkat: infoPerangkat,
      statusLokasi: diKantor ? `Di Gedung Puskesmas (${jarak}m)` : `Di Luar Kantor / Rumah (${jarak}m)`,
      koordinat: `${lat}, ${lon}`, maps: `https://google.com{lat},${lon}`, sah: diKantor
    });
    localStorage.setItem('logAbsensiKajang', JSON.stringify(logAbsensi));
    renderLogAbsen();

    statusBox.style.background = "#d1fae5"; statusBox.style.color = "#065f46";
    statusBox.innerHTML = `<strong>Absensi Berhasil!</strong> Nama: <strong>${nama}</strong> | Perangkat: ${infoPerangkat} | Lokasi: ${lat}, ${lon}`;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => simpanHasilLokasi(pos),
    (err) => {
      if (err.code === 1) {
        statusBox.style.background = "#fee2e2"; statusBox.style.color = "#991b1b";
        statusBox.innerHTML = "<strong>Izin Lokasi Diblokir!</strong> Aktifkan izin lokasi di browser HP lalu coba lagi.";
      } else {
        navigator.geolocation.getCurrentPosition(
          (pos2) => simpanHasilLokasi(pos2),
          () => { statusBox.style.background = "#fee2e2"; statusBox.style.color = "#991b1b"; statusBox.innerHTML = "Nyalakan tombol GPS/Lokasi HP lalu coba lagi."; },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
        );
      }
    },
    { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
  );
}

function renderLogAbsen() {
  const tbodyAbsen = document.getElementById('tabelLogAbsen');
  if (!tbodyAbsen) return;
  if (logAbsensi.length === 0) {
    tbodyAbsen.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#64748b;">Belum ada data absensi pegawai hari ini.</td></tr>';
    return;
  }
  tbodyAbsen.innerHTML = logAbsensi.map(i => `<tr><td><strong>${i.tanggal}</strong><br><span style="font-size:12px;color:#64748b;">Jam ${i.jam}</span></td><td><strong>${i.nama}</strong><br><span style="font-size:12px;color:#475569;">NIP: ${i.nip} • ${i.jenis}</span></td><td style="font-size:12px;">${i.perangkat || '-'}</td><td><span class="${i.sah ? 'badge-buka' : 'badge-pelanggaran'}">${i.statusLokasi}</span></td><td><span style="font-size:11px;color:#475569;">${i.koordinat}</span><br><a href="${i.maps}" target="_blank" style="color:#0284c7;font-weight:bold;font-size:12px;">Buka Google Maps</a></td></tr>`).join('');
}

function cetakQRCode() {
  const win = window.open('', '', 'width=500,height=600');
  win.document.write(`<div style="text-align:center;font-family:sans-serif;padding:30px;border:3px solid #047857;border-radius:16px;"><h2 style="color:#047857;">BLUD UPT PUSKESMAS KAJANG</h2><p style="font-size:13px;">Jl. Pendidikan Kel. Tanah Jaya Kec. Kajang Kab. Bulukumba</p><hr style="margin:16px 0;" /><h3>SCAN QR CODE ABSENSI PEGAWAI</h3><img src="https://qrserver.com" style="margin:16px auto;" /><p style="font-size:16px;font-weight:bold;color:#047857;">Kode Harian: KAJANG2026</p></div>`);
  win.document.close(); win.print();
}

function downloadLaporanCSV() {
  if (logAbsensi.length === 0) { alert("Belum ada data absensi untuk diunduh!"); return; }
  let csv = "Tanggal,Jam,Nama Pegawai,NIP/NRP,Jenis Absen,Perangkat HP,Status Lokasi,Titik Koordinat,Link Google Maps\n";
  logAbsensi.forEach(r => { csv += `"${r.tanggal}","${r.jam}","${r.nama}","${r.nip}","${r.jenis}","${r.perangkat}","${r.statusLokasi}","${r.koordinat}","${r.maps}"\n`; });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  link.download = `Rekap_Absensi_Puskesmas_Kajang_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
}

function bukaModalAdmin() { document.getElementById('modalAdmin').classList.add('flex'); }
function tutupModalAdmin() { document.getElementById('modalAdmin').classList.remove('flex'); }
function cekPinAdmin() {
  if (document.getElementById('pinAdmin').value === '1234') {
    document.getElementById('loginBox').classList.add('hidden');
    document.getElementById('panelAdmin').classList.remove('hidden');
    document.getElementById('daftarPasienAdmin').innerHTML = daftarAntrean.length === 0 ? '<p>Belum ada pasien.</p>' : daftarAntrean.map(p => `<div style="border:1px solid #cbd5e1;padding:8px;border-radius:8px;"><strong>[${p.nomor}] ${p.nama}</strong> - ${p.poli} (${p.bayar})</div>`).join('');
  } else { alert('PIN salah!'); }
}
function resetAntrean() { if (confirm('Reset antrean hari ini?')) { localStorage.removeItem('antreanPuskesmas'); daftarAntrean = []; updateStatistik(); cekPinAdmin(); } }
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
  } else if (req.url === '/app.js') {
    fs.readFile(path.join(__dirname, 'app.js'), (err, data) => {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => console.log(`Aktif di http://localhost:${PORT}`));
