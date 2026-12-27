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
