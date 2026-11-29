(function () {
  function mulai3D() {
    if (!window.THREE) {
      var s = document.createElement('script');
      s.src = 'https://cloudflare.com';
      s.onload = bangunScene;
      document.head.appendChild(s);
    } else {
      bangunScene();
    }
  }

  function bangunScene() {
 var lama = document.getElementById('kanvas3d') || document.querySelector('canvas');
    if (!lama) return;

    var wadah = lama.parentNode;
    var kanvas = document.createElement('canvas');
    kanvas.id = 'kanvas3dBaru';
    kanvas.style.width = '100%';
    kanvas.style.height = '100%';
    kanvas.style.display = 'block';
    kanvas.style.cursor = 'grab';
    wadah.replaceChild(kanvas, lama);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbeafe);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.014);

    var w = wadah.clientWidth || 800;
    var h = wadah.clientHeight || 420;
    var camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 150);
    var jarakCam = 22;
    camera.position.set(0, 8, jarakCam);

    var renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 0.8));

    var sun = new THREE.DirectionalLight(0xfffbeb, 1.15);
    sun.position.set(16, 26, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 14;
    sun.shadow.camera.bottom = -14;
    scene.add(sun);

    function buatTekstur(warnaDasar, warnaGaris, tipe) {
      var c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      var ctx = c.getContext('2d');
      ctx.fillStyle = warnaDasar;
      ctx.fillRect(0, 0, 256, 256);
      if (tipe === 'genteng') {
        ctx.strokeStyle = warnaGaris;
        ctx.lineWidth = 3;
        for (var y = 0; y < 256; y += 24) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
          for (var x = (y % 48 === 0 ? 0 : 16); x < 256; x += 32) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 24); ctx.stroke();
          }
        }
      } else if (tipe === 'paving') {
        ctx.fillStyle = warnaGaris;
        for (var py = 0; py < 256; py += 16) {
          for (var px = 0; px < 256; px += 16) {
            if ((px + py) % 32 === 0) ctx.fillRect(px, py, 14, 14);
          }
        }
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      return tex;
    }

    var matBiru = new THREE.MeshStandardMaterial({ map: buatTekstur('#0284c7', '#0369a1', 'plester'), roughness: 0.7 });
    var matKrem = new THREE.MeshStandardMaterial({ map: buatTekstur('#fef3c7', '#fde68a', 'plester'), roughness: 0.8 });
    var matPutih = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    var matGenteng = new THREE.MeshStandardMaterial({ map: buatTekstur('#991b1b', '#7f1d1d', 'genteng'), roughness: 0.6 });
    var matKaca = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.85 });
    var matKusen = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });

    var kompleks = new THREE.Group();
    scene.add(kompleks);

    // Lahan Paving & Jalan Aspal
    var lahan = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.5, 14),
      new THREE.MeshStandardMaterial({ map: buatTekstur('#cbd5e1', '#94a3b8', 'paving'), roughness: 0.9 })
    );
    lahan.position.y = -0.25;
    lahan.receiveShadow = true;
    kompleks.add(lahan);

    var aspal = new THREE.Mesh(
      new THREE.BoxGeometry(24, 0.52, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 })
    );
    aspal.position.set(0, -0.24, 5.2);
    aspal.receiveShadow = true;
    kompleks.add(aspal);

    function tambahJendela(x, y, z, wJ, hJ) {
      var bingkai = new THREE.Mesh(new THREE.BoxGeometry(wJ + 0.18, hJ + 0.18, 0.14), matKusen);
      bingkai.position.set(x, y, z);
      kompleks.add(bingkai);
      var kaca = new THREE.Mesh(new THREE.BoxGeometry(wJ, hJ, 0.18), matKaca);
      kaca.position.set(x, y, z);
      kompleks.add(kaca);
    }

    // 1. Gedung Utama Bertingkat (Tengah)
    var gUtama = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.6, 5.2), matBiru);
    gUtama.position.set(-0.4, 2.8, -0.8);
    gUtama.castShadow = true;
    gUtama.receiveShadow = true;
    kompleks.add(gUtama);

    var balkon = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.25, 1.4), matPutih);
    balkon.position.set(-0.4, 2.85, 2.2);
    balkon.castShadow = true;
    kompleks.add(balkon);

    var atapUtama = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.1, 4), matGenteng);
    atapUtama.position.set(-0.4, 6.65, -0.8);
    atapUtama.rotation.y = Math.PI / 4;
    atapUtama.castShadow = true;
    kompleks.add(atapUtama);

    tambahJendela(-2.5, 4.3, 1.82, 1.1, 1.25);
    tambahJendela(-0.4, 4.3, 1.82, 1.1, 1.25);
    tambahJendela(1.7, 4.3, 1.82, 1.1, 1.25);
    tambahJendela(-0.4, 1.25, 1.82, 1.8, 2.2);

    // Papan Nama BLUD UPT PUSKESMAS KAJANG
    var cPapan = document.createElement('canvas');
    cPapan.width = 640; cPapan.height = 140;
    var ctxP = cPapan.getContext('2d');
    ctxP.fillStyle = '#064e3b';
    ctxP.fillRect(0, 0, 640, 140);
    ctxP.strokeStyle = '#fbbf24';
    ctxP.lineWidth = 6;
    ctxP.strokeRect(6, 6, 628, 128);
    ctxP.fillStyle = '#fde047';
    ctxP.font = 'bold 24px sans-serif';
    ctxP.textAlign = 'center';
    ctxP.fillText('PEMERINTAH KABUPATEN BULUKUMBA', 320, 42);
    ctxP.fillStyle = '#ffffff';
    ctxP.font = 'bold 34px sans-serif';
    ctxP.fillText('BLUD UPT PUSKESMAS KAJANG', 320, 86);
    ctxP.fillStyle = '#a7f3d0';
    ctxP.font = '18px sans-serif';
    ctxP.fillText('Jl. Pendidikan, Kel. Tanah Jaya, Kec. Kajang', 320, 118);

    var papanNama = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 1.05, 0.16),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cPapan) })
    );
    papanNama.position.set(-0.4, 2.95, 2.92);
    kompleks.add(papanNama);

    // 2. Gedung Sayap Kiri (Poli & Layanan)
    var gKiri = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 4.4), matKrem);
    gKiri.position.set(-6.4, 1.6, -0.4);
    gKiri.castShadow = true;
    kompleks.add(gKiri);

    var atapKiri = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.5, 4), matGenteng);
    atapKiri.position.set(-6.4, 3.95, -0.4);
    atapKiri.rotation.y = Math.PI / 4;
    atapKiri.castShadow = true;
    kompleks.add(atapKiri);

    tambahJendela(-7.3, 1.5, 1.82, 0.9, 1.1);
    tambahJendela(-5.5, 1.5, 1.82, 0.9, 1.1);

    // 3. Gedung Sayap Kanan (UGD 24 JAM & RRI)
    var gUGD = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 4.6), matKrem);
    gUGD.position.set(6.1, 1.7, -0.4);
    gUGD.castShadow = true;
    kompleks.add(gUGD);

    var atapUGD = new THREE.Mesh(new THREE.ConeGeometry(4.3, 1.6, 4), matGenteng);
    atapUGD.position.set(6.1, 4.2, -0.4);
    atapUGD.rotation.y = Math.PI / 4;
    atapUGD.castShadow = true;
    kompleks.add(atapUGD);

    var kanopiUGD = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.28, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xdc2626 })
    );
    kanopiUGD.position.set(6.1, 2.45, 2.8);
    kompleks.add(kanopiUGD);

    tambahJendela(6.1, 1.15, 1.92, 1.6, 2.0);
    tambahJendela(4.2, 1.5, 1.92, 0.85, 1.1);
    tambahJendela(8.0, 1.5, 1.92, 0.85, 1.1);

    var cUGD = document.createElement('canvas');
    cUGD.width = 512; cUGD.height = 110;
    var ctxU = cUGD.getContext('2d');
    ctxU.fillStyle = '#dc2626';
    ctxU.fillRect(0, 0, 512, 110);
    ctxU.strokeStyle = '#ffffff';
    ctxU.lineWidth = 6;
    ctxU.strokeRect(5, 5, 502, 100);
    ctxU.fillStyle = '#ffffff';
    ctxU.font = 'bold 34px sans-serif';
    ctxU.textAlign = 'center';
    ctxU.fillText('✚ UGD 24 JAM & RRI', 256, 68);

    var papanUGD = new THREE.Mesh(
      new THREE.BoxGeometry(3.0, 0.65, 0.14),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cUGD) })
    );
    papanUGD.position.set(6.1, 2.85, 3.85);
    kompleks.add(papanUGD);

    // 4. Ambulans di Depan UGD
    var amb = new THREE.Group();
    amb.position.set(6.1, 0.45, 4.6);
    var bodyAmb = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 1.1), matPutih);
    bodyAmb.castShadow = true;
    amb.add(bodyAmb);
    var stripMerah = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.22, 1.14), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    stripMerah.position.y = -0.05;
    amb.add(stripMerah);
    var sirene = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.55), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
    sirene.position.set(-0.3, 0.55, 0);
    amb.add(sirene);
    kompleks.add(amb);

    // 5. Tiang Bendera Merah Putih
    var tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.8, 12), matKusen);
    tiang.position.set(-2.2, 2.4, 3.6);
    kompleks.add(tiang);
    var benderaM = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
    benderaM.position.set(-1.62, 4.55, 3.6);
    kompleks.add(benderaM);
    var benderaP = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 0.04), matPutih);
    benderaP.position.set(-1.62, 4.21, 3.6);
    kompleks.add(benderaP);

    // 6. Pepohonan Rindang
    function tambahPohon(x, z) {
      var btg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.6, 10), new THREE.MeshStandardMaterial({ color: 0x78350f }));
      btg.position.set(x, 0.8, z);
      kompleks.add(btg);
      var daun = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 1), new THREE.MeshStandardMaterial({ color: 0x15803d }));
      daun.position.set(x, 2.15, z);
