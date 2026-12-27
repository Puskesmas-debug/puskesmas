/* Paksa Latar Hijau Zamrud Gelap di Semua Bagian & Halaman */
html, body, main, section, .tab-content, #tab-beranda, #tab-pengaduan, #tab-jadwal, #tab-gizi {
  background: radial-gradient(circle at 20% 25%, #065f46 0%, #047857 35%, #022c22 100%) !important;
  background-attachment: fixed !important;
}

/* Sembunyikan Canvas Latar Terang Bawaan agar Tidak Menutupi Latar Hijau Gelap */
body > canvas {
  display: none !important;
}

/* Pertahankan Kartu Formulir & Tabel Tetap Putih Bersih Kontras */
.card, .panel-box, .container-card, section > div > div[style*="background"],
div[style*="background:#fff"], div[style*="background: #fff"], div[style*="background: white"], div[style*="background:white"] {
  background: rgba(255, 255, 255, 0.97) !important;
  box-shadow: 0 14px 35px rgba(2, 44, 34, 0.45) !important;
}

/* Partikel Ikon Medis (+) Melayang Bercahaya */
#puskesmas-bg-particles {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  overflow: hidden;
}

.med-plus {
  position: absolute;
  color: rgba(167, 243, 208, 0.25);
  font-weight: 900;
  user-select: none;
  animation: floatMedPlus linear infinite;
}

@keyframes floatMedPlus {
  0% { transform: translateY(105vh) rotate(0deg) scale(0.8); opacity: 0; }
  15% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translateY(-15vh) rotate(180deg) scale(1.15); opacity: 0; }
}

nav, main, header, section, footer {
  position: relative;
  z-index: 2;
}
document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("puskesmas-bg-particles")) return;

  const wadah = document.createElement("div");
  wadah.id = "puskesmas-bg-particles";
  document.body.insertBefore(wadah, document.body.firstChild);

  const jumlahPartikel = 22;
  for (let i = 0; i < jumlahPartikel; i++) {
    const plus = document.createElement("div");
    plus.className = "med-plus";
    plus.textContent = "+";

    const ukuran = 16 + Math.random() * 26;
    const kiri = Math.random() * 100;
    const durasi = 14 + Math.random() * 18;
    const tunda = -(Math.random() * 20);

    plus.style.fontSize = `${ukuran}px`;
    plus.style.left = `${kiri}vw`;
    plus.style.animationDuration = `${durasi}s`;
    plus.style.animationDelay = `${tunda}s`;
    plus.style.textShadow = "0 0 12px rgba(52, 211, 153, 0.5)";

    wadah.appendChild(plus);
  }
});
