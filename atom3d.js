/* ============================================================================
   MindAR 3D Atomic Structure, 3D Spatial Data Plaques & Molecule Module
   Drop-in extension for index (6).html (requires A-Frame 1.4.0 / THREE)
   ============================================================================ */
(function () {
  'use strict';

  // 1. Bilingual UI Strings
  const A3D_STR = {
    en: {
      modeAtom: 'Atom 3D',
      modeReal: 'Real 3D',
      tabAll: 'Full Atom',
      tabZ: 'Atomic No. (Z)',
      tabA: 'Atomic Mass (A)',
      tabShells: 'Shells',
      labTitle: 'Interactive 3D Atomic Structure',
      labSub: 'Drag to rotate 360 deg. Tap modes below or edit particles to explore.',
      protons: 'Protons (+)',
      neutrons: 'Neutrons (0)',
      electrons: 'Electrons (-)',
      valence: 'Valence',
      resetLab: 'Reset',
      badgeOriginal: 'Original',
      badgeMutated: 'New Element',
      badgeIsotope: 'Isotope',
      plaqueZTitle: 'ATOMIC NUMBER (Z)',
      plaqueZSub: '{p} Protons (+)',
      plaqueATitle: 'ATOMIC MASS (A)',
      plaqueASub: '{p}p + {n}n in nucleus',
      plaqueSTitle: 'ELECTRON SHELLS',
      plaqueSVal: '{s} Shell(s)',
      compareMutated: 'Original: {origName} ({origSym}, Z={origZ}) -> Now: {curName} ({curSym}, Z={curZ})',
      compareIsotope: 'Original: {origName}-{origA} -> Isotope: {curName}-{curA} (Z={curZ} stays the same)',
      mutatedMsg: 'Proton changed! Element mutated to {name} ({sym}, Z={z}).',
      isotopeMsg: 'Isotope {sym}-{a}: Same Atomic Number (Z={z}), new Atomic Mass ({a}).',
      calloutAll: '{name} ({sym}): {p} protons + {n} neutrons in nucleus, {e} electrons in {s} shell(s).',
      calloutZ: 'Atomic Number Z = {p} Protons. Protons define element identity as {name} ({sym}).',
      calloutA: 'Atomic Mass A = {a} ({p} Protons + {n} Neutrons). Electrons have negligible mass.',
      calloutShells: 'Period {per} -> {s} Shell(s): [{dist}] | Valence: {val} e- | Config: {cfg}',
      manualBtn: 'Pick Element',
      manualTitle: 'Select Element Manually',
      manualSearch: 'Search symbol, name, or atomic number (e.g. Fe, 26)...',
      manualSub: 'Use this if your camera struggles with lighting or glare.',
      ptHintOpen: 'Tap any element to inspect its 3D atom (scan with camera to log discovery)'
    },
    id: {
      modeAtom: 'Atom 3D',
      modeReal: 'Objek 3D',
      tabAll: 'Utuh',
      tabZ: 'No. Atom (Z)',
      tabA: 'Massa (A)',
      tabShells: 'Kulit e-',
      labTitle: 'Struktur Atom 3D Interaktif',
      labSub: 'Geser untuk memutar 360 derajat. Pilih mode sorotan atau ubah partikel.',
      protons: 'Proton (+)',
      neutrons: 'Neutron (0)',
      electrons: 'Elektron (-)',
      valence: 'Valensi',
      resetLab: 'Reset',
      badgeOriginal: 'Asli',
      badgeMutated: 'Unsur Baru',
      badgeIsotope: 'Isotop',
      plaqueZTitle: 'NOMOR ATOM (Z)',
      plaqueZSub: '{p} Proton (+)',
      plaqueATitle: 'MASSA ATOM (A)',
      plaqueASub: '{p}p + {n}n di inti',
      plaqueSTitle: 'KULIT ELEKTRON',
      plaqueSVal: '{s} Kulit',
      compareMutated: 'Asli: {origName} ({origSym}, Z={origZ}) -> Sekarang: {curName} ({curSym}, Z={curZ})',
      compareIsotope: 'Asli: {origName}-{origA} -> Isotop: {curName}-{curA} (Z={curZ} tetap sama)',
      mutatedMsg: 'Jumlah proton berubah! Unsur berubah menjadi {name} ({sym}, Z={z}).',
      isotopeMsg: 'Isotop {sym}-{a}: Nomor Atom tetap (Z={z}), Massa Atom berubah ({a}).',
      calloutAll: '{name} ({sym}): {p} proton + {n} neutron di inti, {e} elektron pada {s} kulit.',
      calloutZ: 'Nomor Atom Z = {p} Proton. Jumlah proton menentukan identitas unsur {name} ({sym}).',
      calloutA: 'Massa Atom A = {a} ({p} Proton + {n} Neutron). Massa elektron sangat kecil.',
      calloutShells: 'Periode {per} -> {s} Kulit: [{dist}] | Valensi: {val} e- | Konfigurasi: {cfg}',
      manualBtn: 'Pilih Unsur',
      manualTitle: 'Pilih Unsur Secara Manual',
      manualSearch: 'Cari simbol, nama, atau nomor atom (mis. Fe, 26)...',
      manualSub: 'Gunakan jika kamera kesulitan memindai karena cahaya atau pantulan.',
      ptHintOpen: 'Ketuk unsur mana saja untuk lihat atom 3D (pindai kamera untuk mencatat temuan)'
    }
  };

  function at(key, vars) {
    const lang = (typeof currentLang === 'string' && A3D_STR[currentLang]) ? currentLang : 'en';
    let str = (A3D_STR[lang] && A3D_STR[lang][key]) || A3D_STR.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(k => { str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k])); });
    }
    return str;
  }

  // 2. Chemistry Parsers (Reads Directly From Your ELEMENTS & COMPOUNDS)
  const SUP_MAP = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9' };
  const SUB_MAP = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
  const NOBLE_CORES = {
    He: [2],
    Ne: [2, 8],
    Ar: [2, 8, 8],
    Kr: [2, 8, 18, 8],
    Xe: [2, 8, 18, 18, 8],
    Rn: [2, 8, 18, 32, 18, 8]
  };

  const KEY_BY_NUMBER = {};
  if (typeof ELEMENTS !== 'undefined') {
    Object.keys(ELEMENTS).forEach(k => { KEY_BY_NUMBER[ELEMENTS[k].number] = k; });
  }

  function parseMassNumber(el) {
    if (!el) return 1;
    const raw = String(el.mass || '').replace(/[\[\]u\s]/g, '');
    const n = parseFloat(raw);
    return Number.isFinite(n) ? Math.round(n) : el.number * 2;
  }

  function parseShells(el) {
    if (!el || !el.config) return [el ? el.number : 1];
    let cfg = String(el.config).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, ch => SUP_MAP[ch] || ch);
    const shells = [];
    const coreMatch = cfg.match(/\[([A-Za-z]+)\]/);
    if (coreMatch && NOBLE_CORES[coreMatch[1]]) {
      NOBLE_CORES[coreMatch[1]].forEach((cnt, idx) => { shells[idx] = cnt; });
    }
    const re = /(\d+)[spdf](\d+)/g;
    let m;
    while ((m = re.exec(cfg)) !== null) {
      const n = parseInt(m[1], 10) - 1;
      const cnt = parseInt(m[2], 10);
      shells[n] = (shells[n] || 0) + cnt;
    }
    for (let i = 0; i < shells.length; i++) if (!shells[i]) shells[i] = 0;
    while (shells.length > 1 && shells[shells.length - 1] === 0) shells.pop();
    return shells.length ? shells : [el.number];
  }

  function parseFormulaAtoms(formula) {
    const clean = String(formula || '').replace(/[₀₁₂₃₄₅₆₇₈₉]/g, ch => SUB_MAP[ch] || ch);
    const out = [];
    const re = /([A-Z][a-z]?)(\d*)/g;
    let m;
    while ((m = re.exec(clean)) !== null) {
      const sym = m[1].toUpperCase();
      const count = m[2] ? parseInt(m[2], 10) : 1;
      for (let i = 0; i < Math.min(count, 6); i++) out.push(sym);
    }
    return out;
  }

  function cpkColor(symUpper) {
    const map = {
      H:'#FFFFFF', C:'#334155', N:'#3B82F6', O:'#EF4444', F:'#4ADE80',
      CL:'#22C55E', BR:'#B91C1C', I:'#7C3AED', S:'#FACC15', P:'#FB923C',
      NA:'#A855F7', K:'#9333EA', MG:'#16A34A', CA:'#4ADE80', FE:'#EA580C',
      CU:'#D97706', AU:'#F59E0B', AG:'#CBD5E1', SI:'#94A3B8', AL:'#9CA3AF'
    };
    return map[symUpper] || (ELEMENTS[symUpper] && ELEMENTS[symUpper].color) || '#38BDF8';
  }

  // 3. WebGL Disposal & 3D Floating Plaque Helpers
  function disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse(child => {
      if (child.geometry && typeof child.geometry.dispose === 'function') {
        child.geometry.dispose();
      }
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach(mat => {
          if (!mat) return;
          if (mat.map && typeof mat.map.dispose === 'function') mat.map.dispose();
          if (typeof mat.dispose === 'function') mat.dispose();
        });
      }
    });
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  // Creates a physical 3D glass/neon slab readable from BOTH front and back
  function create3DDataPlaque(THREE, cfg) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 224;
    const ctx = c.getContext('2d');

    // Deep slate card base
    ctx.fillStyle = cfg.bgHex || '#091526';
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle colored wash from top
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, cfg.tintRgba || 'rgba(56,189,248,0.22)');
    grad.addColorStop(1, 'rgba(9,21,38,0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);

    // Crisp inner border
    drawRoundRect(ctx, 10, 10, c.width - 20, c.height - 20, 24);
    ctx.lineWidth = cfg.highlighted ? 10 : 6;
    ctx.strokeStyle = cfg.accentCss;
    ctx.stroke();

    // Header label
    ctx.font = '800 30px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = cfg.headerCss || cfg.accentCss;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.title, c.width / 2, 48);

    // Big bold primary value (e.g. "26" or "56 u")
    ctx.font = '800 84px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(cfg.value, c.width / 2, 120);

    // Bottom breakdown caption (e.g. "26 Protons (+)" or "26p + 30n")
    ctx.font = '700 28px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(cfg.sub, c.width / 2, 182);

    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;

    const w = cfg.width || 0.72;
    const h = cfg.height || 0.315;
    const depth = cfg.depth || 0.042;
    const opacity = cfg.dimmed ? 0.24 : 0.96;

    const faceMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: opacity < 0.99,
      opacity: opacity
    });

    const edgeMat = new THREE.MeshStandardMaterial({
      color: cfg.accentHex,
      emissive: cfg.accentHex,
      emissiveIntensity: cfg.highlighted ? 0.95 : (cfg.dimmed ? 0.12 : 0.45),
      roughness: 0.25,
      metalness: 0.35,
      transparent: opacity < 0.99,
      opacity: opacity
    });

    // BoxGeometry material order: +X, -X, +Y, -Y, +Z (front), -Z (back)
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, depth),
      [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat]
    );
    mesh.frustumCulled = false;

    const holder = new THREE.Group();
    holder.add(mesh);
    return { holder, mesh, edgeMat };
  }

  function create3DLeaderCallout(THREE, startPt, elbowPt, endPt, colorHex, dimmed) {
    const group = new THREE.Group();
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(startPt[0], startPt[1], startPt[2]),
      new THREE.Vector3(elbowPt[0], elbowPt[1], elbowPt[2]),
      new THREE.Vector3(endPt[0], endPt[1], endPt[2])
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: dimmed ? 0.16 : 0.85
    });
    const line = new THREE.Line(geom, lineMat);
    line.frustumCulled = false;
    group.add(line);

    // Glowing 3D anchor bead right on the target (nucleus or shell)
    const dotMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: dimmed ? 0.2 : 0.95
    });
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), dotMat);
    dot.position.set(endPt[0], endPt[1], endPt[2]);
    dot.frustumCulled = false;
    group.add(dot);

    return group;
  }

  // 4. Shared Procedural 3D Bohr Atom + 3D Z/A Plaques Builder
  function fibonacciSpherePoints(count, radius) {
    const pts = [];
    if (count <= 0) return pts;
    if (count === 1) return [{ x: 0, y: 0, z: 0 }];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const frac = (i + 0.5) / count;
      const rLayer = radius * Math.cbrt(frac);
      const y = 1 - 2 * frac;
      const rRing = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      pts.push({
        x: Math.cos(theta) * rRing * rLayer,
        y: y * rLayer,
        z: Math.sin(theta) * rRing * rLayer
      });
    }
    return pts;
  }

  function buildBohrAtomGroup(THREE, opts) {
    const protons = Math.max(1, Math.min(118, opts.protons || 1));
    const neutrons = Math.max(0, Math.min(200, opts.neutrons || 0));
    const massNum = protons + neutrons;
    const shells = (opts.shells && opts.shells.length) ? opts.shells : [protons];
    const mode = opts.mode || 'all';
    const targetRadius = opts.targetRadius || 0.85;
    const totalNucleons = protons + neutrons;

    const outerRoot = new THREE.Group();
    const atomCore = new THREE.Group();
    outerRoot.add(atomCore);

    const nucleusGroup = new THREE.Group();
    atomCore.add(nucleusGroup);

    const nucRadius = totalNucleons === 1 ? 0.14 : Math.min(0.42, 0.13 + Math.cbrt(totalNucleons) * 0.068);
    const particleR = totalNucleons <= 4 ? 0.11 : Math.max(0.055, (nucRadius * 1.15) / Math.cbrt(totalNucleons));

    const points = fibonacciSpherePoints(totalNucleons, nucRadius);
    const pPts = [];
    const nPts = [];
    for (let i = 0; i < totalNucleons; i++) {
      const wantProton = pPts.length < protons && (nPts.length >= neutrons || (i * protons) % totalNucleons < protons);
      if (wantProton) pPts.push(points[i]);
      else nPts.push(points[i]);
    }

    const sphereGeo = new THREE.SphereGeometry(particleR, 14, 12);

    const protonMat = new THREE.MeshStandardMaterial({
      color: 0xEF4444,
      emissive: 0xDC2626,
      emissiveIntensity: mode === 'Z' ? 0.85 : (mode === 'A' ? 0.55 : (mode === 'shells' ? 0.05 : 0.28)),
      roughness: 0.28,
      metalness: 0.15,
      transparent: mode === 'shells',
      opacity: mode === 'shells' ? 0.22 : 1.0
    });

    const neutronMat = new THREE.MeshStandardMaterial({
      color: 0x94A3B8,
      emissive: 0x475569,
      emissiveIntensity: mode === 'A' ? 0.55 : 0.15,
      roughness: 0.38,
      metalness: 0.2,
      transparent: mode === 'Z' || mode === 'shells',
      opacity: mode === 'Z' ? 0.14 : (mode === 'shells' ? 0.18 : 1.0)
    });

    const dummy = new THREE.Object3D();

    const protonMesh = new THREE.InstancedMesh(sphereGeo, protonMat, pPts.length);
    protonMesh.frustumCulled = false;
    pPts.forEach((pt, idx) => {
      dummy.position.set(pt.x, pt.y, pt.z);
      dummy.updateMatrix();
      protonMesh.setMatrixAt(idx, dummy.matrix);
    });
    protonMesh.instanceMatrix.needsUpdate = true;
    nucleusGroup.add(protonMesh);

    if (nPts.length > 0) {
      const neutronMesh = new THREE.InstancedMesh(sphereGeo, neutronMat, nPts.length);
      neutronMesh.frustumCulled = false;
      nPts.forEach((pt, idx) => {
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.updateMatrix();
        neutronMesh.setMatrixAt(idx, dummy.matrix);
      });
      neutronMesh.instanceMatrix.needsUpdate = true;
      nucleusGroup.add(neutronMesh);
    }

    let massHalo = null;
    if (mode === 'A') {
      const haloGeo = new THREE.SphereGeometry(nucRadius + particleR * 1.4, 24, 18);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x6366F1,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      });
      massHalo = new THREE.Mesh(haloGeo, haloMat);
      nucleusGroup.add(massHalo);
    }

    const shellsGroup = new THREE.Group();
    atomCore.add(shellsGroup);

    const numShells = shells.length;
    const minOrbit = nucRadius + 0.34;
    const orbitStep = numShells <= 3 ? 0.30 : (numShells <= 5 ? 0.22 : 0.17);
    const elecGeo = new THREE.SphereGeometry(0.058, 12, 10);

    const innerElecMat = new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      emissive: 0x0EA5E9,
      emissiveIntensity: mode === 'shells' ? 0.85 : 0.45,
      roughness: 0.2,
      transparent: mode === 'Z' || mode === 'A',
      opacity: (mode === 'Z' || mode === 'A') ? 0.15 : 1.0
    });

    const valenceElecMat = new THREE.MeshStandardMaterial({
      color: 0xFBBF24,
      emissive: 0xF59E0B,
      emissiveIntensity: mode === 'shells' ? 1.0 : 0.55,
      roughness: 0.2,
      transparent: mode === 'Z' || mode === 'A',
      opacity: (mode === 'Z' || mode === 'A') ? 0.18 : 1.0
    });

    const ringBaseOpacity = mode === 'shells' ? 0.85 : ((mode === 'Z' || mode === 'A') ? 0.14 : 0.62);
    const animators = [];

    shells.forEach((count, sIdx) => {
      if (count <= 0) return;
      const isValence = (sIdx === numShells - 1);
      const orbitR = minOrbit + sIdx * orbitStep;

      const planeGroup = new THREE.Group();
      planeGroup.rotation.x = (sIdx % 2 === 0 ? 1 : -1) * (0.28 + sIdx * 0.11);
      planeGroup.rotation.y = sIdx * 0.45;

      const ringThickness = isValence
        ? (mode === 'shells' ? 0.018 : 0.014)
        : (mode === 'shells' ? 0.014 : 0.011);
      const ringGeo = new THREE.TorusGeometry(orbitR, ringThickness, 8, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: isValence ? 0xFBBF24 : 0x38BDF8,
        transparent: true,
        opacity: isValence ? (mode === 'shells' ? 0.95 : (mode === 'all' ? 0.78 : ringBaseOpacity)) : ringBaseOpacity
      });
      planeGroup.add(new THREE.Mesh(ringGeo, ringMat));

      const orbitSpinner = new THREE.Group();
      planeGroup.add(orbitSpinner);

      for (let eIdx = 0; eIdx < count; eIdx++) {
        const angle = (eIdx / count) * Math.PI * 2;
        const eMesh = new THREE.Mesh(elecGeo, isValence ? valenceElecMat : innerElecMat);
        eMesh.position.set(Math.cos(angle) * orbitR, Math.sin(angle) * orbitR, 0);
        orbitSpinner.add(eMesh);
      }

      shellsGroup.add(planeGroup);
      animators.push({
        spinner: orbitSpinner,
        speed: (0.0014 - sIdx * 0.00014) * (sIdx % 2 === 0 ? 1 : -1)
      });
    });

    // Scale atom core slightly tighter (~80% of targetRadius) so 3D plaques frame it cleanly
    const maxR = minOrbit + Math.max(0, numShells - 1) * orbitStep + 0.12;
    const normScale = (targetRadius * 0.80) / Math.max(0.7, maxR);
    atomCore.scale.setScalar(normScale);

    // 3D Spatial Data Plaques (scaled directly by targetRadius so text is always crisp)
    const labelsGroup = new THREE.Group();
    labelsGroup.scale.setScalar(targetRadius);
    outerRoot.add(labelsGroup);

    const floatingPlaques = [];

    // 3D Atomic Number (Z) Plaque - Top Left
    const zHighlighted = (mode === 'Z');
    const zDimmed = (mode === 'A' || mode === 'shells');
    const zPlaque = create3DDataPlaque(THREE, {
      title: at('plaqueZTitle'),
      value: String(protons),
      sub: at('plaqueZSub', { p: protons }),
      accentCss: '#F87171',
      headerCss: '#FCA5A5',
      accentHex: 0xEF4444,
      tintRgba: 'rgba(239,68,68,0.28)',
      highlighted: zHighlighted,
      dimmed: zDimmed
    });
    const zPos = [-0.54, 0.78, 0.24];
    zPlaque.holder.position.set(zPos[0], zPos[1], zPos[2]);
    zPlaque.holder.rotation.set(0.06, 0.24, 0);
    if (zHighlighted) zPlaque.holder.scale.setScalar(1.12);
    labelsGroup.add(zPlaque.holder);
    labelsGroup.add(create3DLeaderCallout(
      THREE,
      [zPos[0] + 0.22, zPos[1] - 0.16, zPos[2] - 0.02],
      [-0.20, 0.36, 0.12],
      [-0.06, 0.08, 0.04],
      0xEF4444,
      zDimmed
    ));
    floatingPlaques.push({ holder: zPlaque.holder, edgeMat: zPlaque.edgeMat, baseY: zPos[1], phase: 0, active: zHighlighted });

    // 3D Atomic Mass (A) Plaque - Bottom Right
    const aHighlighted = (mode === 'A');
    const aDimmed = (mode === 'Z' || mode === 'shells');
    const aPlaque = create3DDataPlaque(THREE, {
      title: at('plaqueATitle'),
      value: massNum + ' u',
      sub: at('plaqueASub', { p: protons, n: neutrons }),
      accentCss: '#818CF8',
      headerCss: '#C7D2FE',
      accentHex: 0x6366F1,
      tintRgba: 'rgba(99,102,241,0.30)',
      highlighted: aHighlighted,
      dimmed: aDimmed
    });
    const aPos = [0.54, -0.78, 0.24];
    aPlaque.holder.position.set(aPos[0], aPos[1], aPos[2]);
    aPlaque.holder.rotation.set(-0.06, -0.24, 0);
    if (aHighlighted) aPlaque.holder.scale.setScalar(1.12);
    labelsGroup.add(aPlaque.holder);
    labelsGroup.add(create3DLeaderCallout(
      THREE,
      [aPos[0] - 0.22, aPos[1] + 0.16, aPos[2] - 0.02],
      [0.20, -0.36, 0.12],
      [0.08, -0.07, 0.04],
      0x818CF8,
      aDimmed
    ));
    floatingPlaques.push({ holder: aPlaque.holder, edgeMat: aPlaque.edgeMat, baseY: aPos[1], phase: 2.1, active: aHighlighted });

    // 3D Electron Shells Plaque - Top Right (visible in Utuh & Shells, dimmed in Z/A)
    const sHighlighted = (mode === 'shells');
    const sDimmed = (mode === 'Z' || mode === 'A');
    const sPlaque = create3DDataPlaque(THREE, {
      title: at('plaqueSTitle'),
      value: at('plaqueSVal', { s: shells.length }),
      sub: shells.join(' · '),
      accentCss: '#FBBF24',
      headerCss: '#FDE68A',
      accentHex: 0xF59E0B,
      tintRgba: 'rgba(245,158,11,0.28)',
      highlighted: sHighlighted,
      dimmed: sDimmed,
      width: 0.72
    });
    const sPos = [0.56, 0.78, 0.24];
    sPlaque.holder.position.set(sPos[0], sPos[1], sPos[2]);
    sPlaque.holder.rotation.set(0.05, -0.22, 0);
    if (sHighlighted) sPlaque.holder.scale.setScalar(1.10);
    labelsGroup.add(sPlaque.holder);
    labelsGroup.add(create3DLeaderCallout(
      THREE,
      [sPos[0] - 0.14, sPos[1] - 0.16, sPos[2] - 0.02],
      [0.44, 0.44, 0.12],
      [0.48, 0.24, 0.0],
      0xFBBF24,
      sDimmed
    ));
    floatingPlaques.push({
      holder: sPlaque.holder,
      edgeMat: sPlaque.edgeMat,
      baseY: sPos[1],
      phase: 4.2,
      active: sHighlighted
    });
      const sPlaque = create3DDataPlaque(THREE, {
        title: at('plaqueSTitle'),
        value: at('plaqueSVal', { s: shells.length }),
        sub: shells.join(' · '),
        accentCss: '#FBBF24',
        headerCss: '#FDE68A',
        accentHex: 0xF59E0B,
        tintRgba: 'rgba(245,158,11,0.28)',
        highlighted: true,
        dimmed: false,
        width: 0.78
      });
      const sPos = [0.46, 0.78, 0.24];
      sPlaque.holder.position.set(sPos[0], sPos[1], sPos[2]);
      sPlaque.holder.rotation.set(0.05, -0.22, 0);
      sPlaque.holder.scale.setScalar(1.08);
      labelsGroup.add(sPlaque.holder);
      labelsGroup.add(create3DLeaderCallout(
        THREE,
        [sPos[0] - 0.12, sPos[1] - 0.16, sPos[2] - 0.02],
        [0.44, 0.44, 0.12],
        [0.48, 0.24, 0.0],
        0xFBBF24,
        false
      ));
      floatingPlaques.push({ holder: sPlaque.holder, edgeMat: sPlaque.edgeMat, baseY: sPos[1], phase: 4.2, active: true });
    }

    outerRoot.userData = {
      nucleusGroup,
      protonMesh,
      protonMat,
      massHalo,
      animators,
      floatingPlaques,
      mode
    };
    return outerRoot;
  }

  function animateBohrAtom(root, timeMs, dtMs) {
    if (!root || !root.userData) return;
    const ud = root.userData;
    const safeDt = Math.min(dtMs || 16, 50);
    const tSec = (timeMs || 0) * 0.001;

    if (ud.nucleusGroup) {
      ud.nucleusGroup.rotation.y += 0.0005 * safeDt;
      ud.nucleusGroup.rotation.x += 0.00025 * safeDt;
    }
    if (ud.animators) {
      for (let i = 0; i < ud.animators.length; i++) {
        ud.animators[i].spinner.rotation.z += ud.animators[i].speed * safeDt;
      }
    }
    const pulse = 0.5 + 0.5 * Math.sin(tSec * 5.0);
    if (ud.mode === 'Z' && ud.protonMat) {
      ud.protonMat.emissiveIntensity = 0.45 + pulse * 0.75;
    }
    if (ud.mode === 'A' && ud.massHalo) {
      const s = 1.0 + pulse * 0.08;
      ud.massHalo.scale.set(s, s, s);
    }
    if (ud.floatingPlaques) {
      for (let i = 0; i < ud.floatingPlaques.length; i++) {
        const p = ud.floatingPlaques[i];
        p.holder.position.y = p.baseY + Math.sin(tSec * 2.2 + p.phase) * 0.022;
        if (p.active && p.edgeMat) {
          p.edgeMat.emissiveIntensity = 0.55 + pulse * 0.65;
        }
      }
    }
  }

  // 5. Procedural 3D Ball-and-Stick Molecule Builder
  function buildMoleculeGroup(THREE, formula) {
    const atoms = parseFormulaAtoms(formula);
    const group = new THREE.Group();
    if (!atoms.length) return group;

    const freq = {};
    atoms.forEach(s => { freq[s] = (freq[s] || 0) + 1; });
    const unique = Object.keys(freq);
    let centerSym = unique[0];
    unique.forEach(s => {
      if (centerSym === 'H' && s !== 'H') centerSym = s;
      else if (s !== 'H' && freq[s] < freq[centerSym]) centerSym = s;
    });

    const centerIdx = atoms.indexOf(centerSym);
    const ligands = atoms.filter((_, i) => i !== centerIdx);
    const bondMat = new THREE.MeshStandardMaterial({ color: 0xCBD5E1, roughness: 0.35, metalness: 0.5 });

    function addAtomSphere(sym, pos, rad) {
      const mat = new THREE.MeshStandardMaterial({
        color: cpkColor(sym),
        emissive: cpkColor(sym),
        emissiveIntensity: 0.16,
        roughness: 0.25,
        metalness: 0.2
      });
      const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 14), mat);
      m.position.copy(pos);
      group.add(m);
    }

    function addBond(p1, p2) {
      const dir = new THREE.Vector3().subVectors(p2, p1);
      const len = dir.length();
      if (len < 0.01) return;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, len, 10), bondMat);
      cyl.position.copy(p1).add(p2).multiplyScalar(0.5);
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      group.add(cyl);
    }

    const origin = new THREE.Vector3(0, 0, 0);
    addAtomSphere(centerSym, origin, centerSym === 'H' ? 0.13 : 0.20);

    const fNorm = String(formula || '').replace(/[₀₁₂₃₄₅₆₇₈₉]/g, c => SUB_MAP[c] || c);
    const isBent = (fNorm === 'H2O' || fNorm === 'H2S' || fNorm === 'SO2' || fNorm === 'NO2');
    const dirs = [];

    if (ligands.length === 1) {
      dirs.push(new THREE.Vector3(0.46, 0, 0));
    } else if (ligands.length === 2 && isBent) {
      const half = (104.5 * Math.PI / 180) / 2;
      dirs.push(new THREE.Vector3(Math.sin(half) * 0.48, -Math.cos(half) * 0.48, 0));
      dirs.push(new THREE.Vector3(-Math.sin(half) * 0.48, -Math.cos(half) * 0.48, 0));
    } else if (ligands.length === 2) {
      dirs.push(new THREE.Vector3(0.50, 0, 0));
      dirs.push(new THREE.Vector3(-0.50, 0, 0));
    } else if (ligands.length === 3) {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        dirs.push(new THREE.Vector3(Math.cos(a) * 0.46, -0.18, Math.sin(a) * 0.46));
      }
    } else if (ligands.length === 4) {
      const t = 0.30;
      dirs.push(
        new THREE.Vector3(t, t, t),
        new THREE.Vector3(-t, -t, t),
        new THREE.Vector3(-t, t, -t),
        new THREE.Vector3(t, -t, -t)
      );
    } else {
      fibonacciSpherePoints(ligands.length, 0.52).forEach(pt => {
        dirs.push(new THREE.Vector3(pt.x, pt.y, pt.z).normalize().multiplyScalar(0.50));
      });
    }

    ligands.forEach((sym, i) => {
      const p = dirs[i] || new THREE.Vector3(0.45, 0, 0);
      addAtomSphere(sym, p, sym === 'H' ? 0.13 : 0.17);
      addBond(origin, p);
    });

    return group;
  }

  // 6. Register A-Frame Components
  if (typeof AFRAME !== 'undefined') {
    if (!AFRAME.components['bohr-atom']) {
      AFRAME.registerComponent('bohr-atom', {
        schema: {
          symbol:   { type: 'string', default: 'FE' },
          protons:  { type: 'int',    default: -1 },
          neutrons: { type: 'int',    default: -1 },
          mode:     { type: 'string', default: 'all' },
          radius:   { type: 'number', default: 0.85 },
          lang:     { type: 'string', default: 'en' }
        },
        init: function () { this.atomRoot = null; },
        update: function () {
          if (this.atomRoot) {
            disposeObject3D(this.atomRoot);
            this.el.removeObject3D('mesh');
            this.atomRoot = null;
          }
          const d = this.data;
          const sym = (d.symbol || 'FE').toUpperCase();
          const el = (typeof ELEMENTS !== 'undefined' && ELEMENTS[sym]) || ELEMENTS.FE;
          const p = d.protons > 0 ? d.protons : el.number;
          const n = d.neutrons >= 0 ? d.neutrons : Math.max(0, parseMassNumber(el) - el.number);
          const targetKey = KEY_BY_NUMBER[p] || sym;
          const shells = parseShells(ELEMENTS[targetKey] || el);

          this.atomRoot = buildBohrAtomGroup(AFRAME.THREE, {
            protons: p,
            neutrons: n,
            shells: shells,
            mode: d.mode,
            targetRadius: d.radius
          });
          this.el.setObject3D('mesh', this.atomRoot);
        },
        tick: function (time, dt) {
          if (this.atomRoot) animateBohrAtom(this.atomRoot, time, dt);
        },
        remove: function () {
          if (this.atomRoot) disposeObject3D(this.atomRoot);
          this.el.removeObject3D('mesh');
          this.atomRoot = null;
        }
      });
    }

    if (!AFRAME.components['molecule-3d']) {
      AFRAME.registerComponent('molecule-3d', {
        schema: { formula: { type: 'string', default: 'H2O' } },
        update: function () {
          if (this.molGroup) disposeObject3D(this.molGroup);
          this.molGroup = buildMoleculeGroup(AFRAME.THREE, this.data.formula);
          this.el.setObject3D('mesh', this.molGroup);
        },
        tick: function (time, dt) {
          if (this.molGroup) {
            const safeDt = Math.min(dt || 16, 50);
            this.molGroup.rotation.y += 0.0008 * safeDt;
          }
        },
        remove: function () {
          if (this.molGroup) disposeObject3D(this.molGroup);
          this.el.removeObject3D('mesh');
          this.molGroup = null;
        }
      });
    }
  }

  // 7. Inject Styles & Floating DOM UI
  function injectStylesAndDOM() {
    if (document.getElementById('atom3d-styles')) return;
    const style = document.createElement('style');
    style.id = 'atom3d-styles';
    style.textContent = `
      /* Keep 3D atom & 3D plaques bright above the dim scan-frame backdrop */
      #ar-scene-wrapper { z-index: 4 !important; }
      /* Hide duplicate floating Log pill so it never overlaps the manual picker */
      #log-btn { display: none !important; }

      /* Live AR Atom Teaching HUD */
      #atom-ar-hud {
        position: fixed;
        top: calc(var(--safe-t, 0px) + 60px);
        left: 50%;
        transform: translateX(-50%);
        width: min(368px, calc(100% - 20px));
        z-index: 15;
        display: none;
        flex-direction: column;
        gap: 7px;
        pointer-events: auto;
      }
      #atom-ar-hud.show { display: flex; }
      .a3d-bar {
        display: flex; align-items: center; gap: 5px;
        background: rgba(8, 17, 32, 0.84);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.16);
        border-radius: 14px;
        padding: 5px;
        overflow-x: auto;
      }
      .a3d-pill {
        flex: 1; white-space: nowrap;
        border: 0; border-radius: 10px;
        background: transparent; color: #CBD5E1;
        font-size: 11.5px; font-weight: 650;
        padding: 7px 9px; cursor: pointer;
        transition: background .15s, color .15s;
      }
      .a3d-pill.active { background: #0EA5E9; color: #fff; }
      .a3d-pill.z-active { background: #EF4444; color: #fff; }
      .a3d-pill.a-active { background: #6366F1; color: #fff; }
      .a3d-pill.s-active { background: #D97706; color: #fff; }
      .a3d-pill:disabled { opacity: 0.35; cursor: not-allowed; }
      .a3d-callout {
        background: rgba(8, 17, 32, 0.86);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(56,189,248,0.35);
        color: #F8FAFC;
        border-radius: 12px;
        padding: 8px 12px;
        font-size: 12.5px; line-height: 1.45;
        text-align: center;
      }
      .a3d-mini-row { display: flex; gap: 6px; justify-content: space-between; align-items: center; }
      .a3d-view-switch {
        display: inline-flex; background: rgba(8,17,32,0.84);
        border: 1px solid rgba(255,255,255,0.16); border-radius: 10px; padding: 3px; gap: 3px;
      }
      .a3d-view-switch button {
        border: 0; border-radius: 7px; padding: 5px 10px; font-size: 11px; font-weight: 700;
        background: transparent; color: #94A3B8; cursor: pointer;
      }
      .a3d-view-switch button.active { background: #38BDF8; color: #081120; }
      .a3d-ar-lab-toggle {
        border: 1px solid rgba(255,255,255,0.2); border-radius: 10px;
        background: rgba(8,17,32,0.84); color: #FBBF24;
        padding: 6px 10px; font-size: 11px; font-weight: 700; cursor: pointer;
      }
      .a3d-particle-row {
        display: none; gap: 8px; align-items: center; justify-content: center;
        background: rgba(8,17,32,0.88); border: 1px solid rgba(251,191,36,0.35);
        border-radius: 12px; padding: 7px 10px; color: #fff; font-size: 12px;
      }
      .a3d-particle-row.show { display: flex; flex-wrap: wrap; }
      .a3d-pctrl {
        display: inline-flex; align-items: center; gap: 6px;
        background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.12);
        border-radius: 10px; padding: 4px 6px;
      }
      .a3d-pctrl button {
        width: 26px; height: 26px; border-radius: 7px; border: 0;
        background: #0EA5E9; color: #fff; font-weight: 800; font-size: 15px; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .a3d-pctrl.proton button { background: #EF4444; }
      .a3d-pctrl.neutron button { background: #64748B; }
      .a3d-pctrl span {
        min-width: 56px; padding: 0 6px; text-align: center;
        font-weight: 700; font-size: 12px; color: #F8FAFC; white-space: nowrap;
      }

      /* Comparison Banner inside Top Hero Card */
      #dd-hero-compare {
        display: none;
        align-items: center; justify-content: center; gap: 10px; flex-wrap: wrap;
        margin: 10px auto 14px;
        max-width: 540px;
        padding: 8px 14px;
        border-radius: 12px;
        font-size: 12.5px; font-weight: 650;
        background: rgba(239, 68, 68, 0.18);
        border: 1px solid rgba(248, 113, 113, 0.45);
        color: #FECACA;
      }
      #dd-hero-compare.isotope {
        background: rgba(99, 102, 241, 0.22);
        border-color: rgba(129, 140, 248, 0.5);
        color: #E0E7FF;
      }
      #dd-hero-compare.show { display: inline-flex; }
      #dd-hero-compare button {
        border: 0; border-radius: 8px; padding: 4px 10px;
        background: rgba(255,255,255,0.16); color: #fff;
        font-size: 11.5px; font-weight: 700; cursor: pointer;
      }

      /* Detail Page 3D Interactive Atom Lab */
      .dd-atom-box {
        background: radial-gradient(120% 90% at 50% 25%, #122842 0%, #07101D 80%);
        border-radius: var(--r-xl, 22px);
        padding: 14px;
        margin-bottom: 16px;
        border: 1px solid rgba(56,189,248,0.22);
        color: #F8FAFC;
      }
      .dd-atom-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
      .dd-atom-head h3 { font-size: 15px; font-weight: 700; color: #F8FAFC; margin: 0; }
      .dd-atom-badge {
        font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 99px;
        background: rgba(56,189,248,0.2); color: #7DD3FC;
      }
      .dd-atom-canvas-wrap {
        position: relative; width: 100%; height: 300px; border-radius: 14px;
        overflow: hidden; touch-action: none; cursor: grab;
      }
      .dd-atom-canvas-wrap:active { cursor: grabbing; }
      .dd-atom-canvas-wrap canvas { width: 100% !important; height: 100% !important; display: block; }

      /* Live Periodic Table Tile Overlay Inside 3D Canvas */
      .dd-live-tile {
        position: absolute; top: 10px; left: 10px; z-index: 4;
        width: 92px; padding: 7px 8px; border-radius: 12px;
        background: rgba(11, 27, 48, 0.84);
        backdrop-filter: blur(8px);
        border: 1.5px solid rgba(56, 189, 248, 0.5);
        pointer-events: none;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
      }
      .dd-live-tile.mutated { border-color: #EF4444; background: rgba(69, 10, 10, 0.82); }
      .dd-live-tile.isotope { border-color: #818CF8; background: rgba(30, 27, 75, 0.84); }
      .dlt-top { display: flex; justify-content: space-between; align-items: baseline; font-size: 10.5px; font-weight: 750; }
      .dlt-z { color: #F87171; }
      .dlt-a { color: #94A3B8; font-size: 10px; }
      .dlt-sym { font-size: 26px; font-weight: 800; color: #FFFFFF; text-align: center; line-height: 1.1; margin: 2px 0; }
      .dlt-name { font-size: 10.5px; font-weight: 650; color: #CBD5E1; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .dlt-tag {
        margin-top: 4px; text-align: center; font-size: 9px; font-weight: 750;
        text-transform: uppercase; letter-spacing: .3px;
        padding: 2px 5px; border-radius: 6px;
        background: rgba(56, 189, 248, 0.22); color: #7DD3FC;
      }
      .dd-live-tile.mutated .dlt-tag { background: rgba(239, 68, 68, 0.28); color: #FCA5A5; }
      .dd-live-tile.isotope .dlt-tag { background: rgba(129, 140, 248, 0.28); color: #C7D2FE; }

      .dd-atom-legend {
        display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;
        font-size: 11.5px; color: #CBD5E1; margin: 8px 0;
      }
      .dd-atom-legend i {
        display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 5px; vertical-align: -1px;
      }
      .dd-atom-modes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 8px; }
      .dd-atom-modes button {
        border: 1px solid rgba(255,255,255,0.14); border-radius: 10px;
        background: rgba(255,255,255,0.06); color: #CBD5E1;
        padding: 8px 4px; font-size: 11.5px; font-weight: 650; cursor: pointer;
      }
      .dd-atom-modes button.active { background: #0EA5E9; border-color: #38BDF8; color: #fff; }
      .dd-atom-modes button.z-active { background: #EF4444; border-color: #F87171; color: #fff; }
      .dd-atom-modes button.a-active { background: #6366F1; border-color: #818CF8; color: #fff; }
      .dd-atom-modes button.s-active { background: #D97706; border-color: #FBBF24; color: #fff; }
      .dd-atom-callout {
        margin-top: 10px; padding: 10px 12px; border-radius: 11px;
        background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(56,189,248,0.28);
        font-size: 13px; line-height: 1.5; color: #E2E8F0; text-align: center;
      }
      .dd-lab-controls {
        display: flex; gap: 10px; align-items: center; justify-content: center;
        flex-wrap: wrap; margin-top: 10px; padding-top: 10px;
        border-top: 1px solid rgba(255,255,255,0.12);
      }
      .dd-lab-reset {
        border: 1px solid rgba(255,255,255,0.24); border-radius: 9px;
        background: rgba(255,255,255,0.06); color: #E2E8F0;
        padding: 7px 14px; font-size: 12px; font-weight: 650; cursor: pointer;
      }

      /* Open Explore Mode on Periodic Table cells */
      .pt-cell.explorable {
        cursor: pointer !important;
        color: var(--c-body, #334155);
        background: var(--c-accent-tint, #F0F9FF);
        border-color: var(--c-line, #CBD5E1);
      }
      .pt-cell.explorable:active { transform: scale(.9); }

      /* Manual Element Picker Modal (OCR Fallback in Scanner) */
      #manual-pick-modal {
        position: fixed; inset: 0; z-index: 3200; display: none;
        align-items: flex-end; justify-content: center;
        background: rgba(2, 8, 23, 0.65); backdrop-filter: blur(4px); padding: 14px;
      }
      #manual-pick-modal.show { display: flex; }
      .mp-card {
        width: min(440px, 100%); max-height: 82vh; display: flex; flex-direction: column;
        background: var(--c-surface, #fff); border: 1px solid var(--c-line, #E2E8F0);
        border-radius: 22px; padding: 18px 16px calc(16px + var(--safe-b, 0px));
        box-shadow: var(--sh-3);
      }
      .mp-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
      .mp-head b { font-size: 17px; color: var(--c-navy, #0F172A); }
      .mp-close { border: 0; background: none; font-size: 26px; color: var(--c-muted); cursor: pointer; padding: 0 6px; }
      .mp-sub { font-size: 12.5px; color: var(--c-muted); margin-bottom: 10px; }
      .mp-list { flex: 1; overflow-y: auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding-top: 4px; }
      .mp-item {
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 10px 6px; border-radius: 12px; border: 1px solid var(--c-line);
        background: var(--c-bg); cursor: pointer; text-align: center;
      }
      .mp-item:active { border-color: var(--c-accent); background: var(--c-accent-tint); }
      .mp-item .mp-num { font-size: 10.5px; color: var(--c-muted); font-weight: 700; }
      .mp-item .mp-sym { font-size: 19px; font-weight: 800; color: var(--c-accent-dark, #0284C7); line-height: 1.15; }
      .mp-item .mp-name { font-size: 11px; color: var(--c-navy); font-weight: 600; margin-top: 2px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    `;
    document.head.appendChild(style);

    // 1) Floating AR Atom Teaching HUD
    const hud = document.createElement('div');
    hud.id = 'atom-ar-hud';
    hud.innerHTML = `
      <div class="a3d-mini-row">
        <div class="a3d-view-switch">
          <button id="a3d-sw-atom" class="active" type="button">Atom 3D</button>
          <button id="a3d-sw-real" type="button">Real 3D</button>
        </div>
        <button id="a3d-ar-lab-btn" class="a3d-ar-lab-toggle" type="button">+/- Lab</button>
      </div>
      <div class="a3d-bar" id="a3d-mode-bar">
        <button class="a3d-pill active" data-mode="all" type="button">Full Atom</button>
        <button class="a3d-pill" data-mode="Z" type="button">Atomic No. (Z)</button>
        <button class="a3d-pill" data-mode="A" type="button">Atomic Mass (A)</button>
        <button class="a3d-pill" data-mode="shells" type="button">Shells</button>
      </div>
      <div class="a3d-particle-row" id="a3d-ar-lab-row">
        <div class="a3d-pctrl proton">
          <button type="button" id="a3d-p-dec">-</button>
          <span id="a3d-p-val">Proton: 26</span>
          <button type="button" id="a3d-p-inc">+</button>
        </div>
        <div class="a3d-pctrl neutron">
          <button type="button" id="a3d-n-dec">-</button>
          <span id="a3d-n-val">Neutron: 30</span>
          <button type="button" id="a3d-n-inc">+</button>
        </div>
        <button type="button" class="dd-lab-reset" id="a3d-ar-reset">Reset</button>
      </div>
      <div class="a3d-callout" id="a3d-ar-callout"></div>
    `;
    ['touchstart', 'touchmove', 'touchend'].forEach(ev => {
      hud.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    });
    document.body.appendChild(hud);

    // 2) Manual Element Picker button inside #scanner-top
    const scTop = document.getElementById('scanner-top');
    if (scTop && !document.getElementById('sc-manual-btn')) {
      const mBtn = document.createElement('button');
      mBtn.id = 'sc-manual-btn';
      mBtn.className = 'icon-btn';
      mBtn.setAttribute('aria-label', 'Select Element Manually');
      mBtn.title = 'Select Element';
      mBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
      mBtn.onclick = openManualPicker;
      scTop.insertBefore(mBtn, scTop.lastElementChild);
    }

    // 3) Manual Element Picker Modal
    const mp = document.createElement('div');
    mp.id = 'manual-pick-modal';
    mp.innerHTML = `
      <div class="mp-card">
        <div class="mp-head">
          <b id="mp-title">Select Element Manually</b>
          <button class="mp-close" type="button" id="mp-close-btn">&times;</button>
        </div>
        <div class="mp-sub" id="mp-sub"></div>
        <input id="mp-search" class="discovery-search" type="search" autocomplete="off">
        <div class="mp-list" id="mp-list"></div>
      </div>
    `;
    ['touchstart', 'touchmove', 'touchend'].forEach(ev => {
      mp.addEventListener(ev, e => e.stopPropagation(), { passive: true });
    });
    mp.addEventListener('click', e => { if (e.target === mp) closeManualPicker(); });
    document.body.appendChild(mp);

    document.getElementById('mp-close-btn').onclick = closeManualPicker;
    document.getElementById('mp-search').oninput = e => renderManualPickerList(e.target.value);

    document.getElementById('a3d-sw-atom').onclick = () => setArViewMode('atom');
    document.getElementById('a3d-sw-real').onclick = () => setArViewMode('real');
    document.getElementById('a3d-ar-lab-btn').onclick = () => {
      document.getElementById('a3d-ar-lab-row').classList.toggle('show');
    };
    document.querySelectorAll('#a3d-mode-bar .a3d-pill').forEach(btn => {
      btn.onclick = () => setArHighlightMode(btn.dataset.mode);
    });
    document.getElementById('a3d-p-dec').onclick = () => adjustArParticles(-1, 0);
    document.getElementById('a3d-p-inc').onclick = () => adjustArParticles(1, 0);
    document.getElementById('a3d-n-dec').onclick = () => adjustArParticles(0, -1);
    document.getElementById('a3d-n-inc').onclick = () => adjustArParticles(0, 1);
    document.getElementById('a3d-ar-reset').onclick = resetArParticles;
  }

  // 8. Live AR Atom State & Controls
  let arAtomView = 'atom';
  let arAtomMode = 'all';
  let arBaseSym = null;
  let arCurProtons = 26;
  let arCurNeutrons = 30;

  function buildCalloutText(sym, protons, neutrons, mode) {
    const targetKey = KEY_BY_NUMBER[protons] || sym;
    const el = ELEMENTS[targetKey] || ELEMENTS[sym];
    const dispSym = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[targetKey]) || targetKey;
    const name = typeof getElementName === 'function' ? getElementName(el) : dispSym;
    const shells = parseShells(el);
    const massNum = protons + neutrons;
    const baseMass = parseMassNumber(el);

    if (targetKey !== sym) {
      return at('mutatedMsg', { name, sym: dispSym, z: protons });
    }
    if (massNum !== baseMass) {
      return at('isotopeMsg', { sym: dispSym, a: massNum, z: protons });
    }
    if (mode === 'Z') return at('calloutZ', { p: protons, name, sym: dispSym });
    if (mode === 'A') return at('calloutA', { a: massNum, p: protons, n: neutrons });
    if (mode === 'shells') {
      return at('calloutShells', {
        per: el.period, s: shells.length,
        dist: shells.join(', '), val: shells[shells.length - 1], cfg: el.config
      });
    }
    return at('calloutAll', { name, sym: dispSym, p: protons, n: neutrons, e: protons, s: shells.length });
  }

  function renderArAtomModel() {
    const modelHost = document.getElementById('ar-model');
    if (!modelHost || !arBaseSym) return;

    const targetKey = KEY_BY_NUMBER[arCurProtons] || arBaseSym;
    const el = ELEMENTS[targetKey] || ELEMENTS[arBaseSym];
    const lang = (typeof currentLang === 'string') ? currentLang : 'en';

    if (arAtomView === 'real' && typeof hasElementModel === 'function' && hasElementModel(targetKey)) {
      const modelEl = document.createElement('a-gltf-model');
      modelEl.setAttribute('src', el.model);
      modelEl.setAttribute('position', '0 0 0');
      modelEl.setAttribute('scale', '0.5 0.5 0.5');
      modelEl.setAttribute('animation', 'property: rotation; to: 0 360 0; loop: true; dur: 3000; easing: linear');
      modelEl.addEventListener('model-error', () => {
        if (typeof showFallbackShape === 'function') showFallbackShape(targetKey);
      });
      modelHost.innerHTML = '';
      modelHost.appendChild(modelEl);
    } else {
      const ent = document.createElement('a-entity');
      ent.setAttribute('bohr-atom',
        'symbol: ' + targetKey +
        '; protons: ' + arCurProtons +
        '; neutrons: ' + arCurNeutrons +
        '; mode: ' + arAtomMode +
        '; radius: 0.85' +
        '; lang: ' + lang
      );
      modelHost.innerHTML = '';
      modelHost.appendChild(ent);
    }
  }

  function refreshArHudUI() {
    const hud = document.getElementById('atom-ar-hud');
    if (!hud || !arBaseSym) return;

    const targetKey = KEY_BY_NUMBER[arCurProtons] || arBaseSym;
    const el = ELEMENTS[targetKey] || ELEMENTS[arBaseSym];
    const hasGlb = typeof hasElementModel === 'function' && hasElementModel(targetKey);

    const swAtom = document.getElementById('a3d-sw-atom');
    const swReal = document.getElementById('a3d-sw-real');
    swAtom.textContent = at('modeAtom');
    swReal.textContent = at('modeReal');
    swReal.disabled = !hasGlb;
    swReal.style.opacity = hasGlb ? '1' : '0.35';
    swAtom.classList.toggle('active', arAtomView === 'atom' || !hasGlb);
    swReal.classList.toggle('active', arAtomView === 'real' && hasGlb);

    const modeBar = document.getElementById('a3d-mode-bar');
    modeBar.style.display = (arAtomView === 'atom' || !hasGlb) ? 'flex' : 'none';

    const labels = { all: 'tabAll', Z: 'tabZ', A: 'tabA', shells: 'tabShells' };
    modeBar.querySelectorAll('.a3d-pill').forEach(btn => {
      const m = btn.dataset.mode;
      btn.textContent = at(labels[m]);
      btn.className = 'a3d-pill';
      if (m === arAtomMode) {
        btn.classList.add(m === 'Z' ? 'z-active' : (m === 'A' ? 'a-active' : (m === 'shells' ? 's-active' : 'active')));
      }
    });

    document.getElementById('a3d-p-val').textContent = at('protons') + ': ' + arCurProtons;
    document.getElementById('a3d-n-val').textContent = at('neutrons') + ': ' + arCurNeutrons;
    document.getElementById('a3d-ar-reset').textContent = at('resetLab');
    document.getElementById('a3d-ar-callout').textContent = buildCalloutText(arBaseSym, arCurProtons, arCurNeutrons, arAtomMode);

    const dispSym = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[targetKey]) || targetKey;
    const symEl = document.getElementById('info-symbol');
    const nameEl = document.getElementById('info-name');
    const numEl = document.getElementById('info-number');
    const massEl = document.getElementById('info-mass');
    if (symEl) symEl.textContent = dispSym;
    if (nameEl && el) nameEl.textContent = getElementName(el) + (arCurProtons + arCurNeutrons !== parseMassNumber(el) ? ' (' + at('badgeIsotope') + ')' : '');
    if (numEl) numEl.textContent = String(arCurProtons);
    if (massEl) massEl.textContent = (arCurProtons + arCurNeutrons) + ' u';

    // Keep lock button positioned cleanly above the bottom card in both AR modes
    const lockBtn = document.getElementById('lock-btn');
    const placeBtn = document.getElementById('place-btn');
    if (lockBtn) {
      const hasPlace = placeBtn && placeBtn.style.display !== 'none';
      lockBtn.style.bottom = hasPlace ? 'calc(var(--safe-b, 0px) + 276px)' : 'calc(var(--safe-b, 0px) + 220px)';
    }
  }

  function setArViewMode(v) {
    arAtomView = v;
    refreshArHudUI();
    renderArAtomModel();
  }

  function setArHighlightMode(m) {
    arAtomMode = m;
    refreshArHudUI();
    renderArAtomModel();
  }

  function adjustArParticles(dp, dn) {
    arCurProtons = Math.max(1, Math.min(118, arCurProtons + dp));
    arCurNeutrons = Math.max(0, Math.min(180, arCurNeutrons + dn));
    if (arAtomView !== 'atom') arAtomView = 'atom';
    refreshArHudUI();
    renderArAtomModel();
  }

  function resetArParticles() {
    if (!arBaseSym || !ELEMENTS[arBaseSym]) return;
    const el = ELEMENTS[arBaseSym];
    arCurProtons = el.number;
    arCurNeutrons = Math.max(0, parseMassNumber(el) - el.number);
    arAtomMode = 'all';
    refreshArHudUI();
    renderArAtomModel();
  }

  function showArAtomHud(sym) {
    const el = ELEMENTS[sym];
    if (!el) return;
    arBaseSym = sym;
    arCurProtons = el.number;
    arCurNeutrons = Math.max(0, parseMassNumber(el) - el.number);
    arAtomView = 'atom';
    arAtomMode = 'all';
    const hud = document.getElementById('atom-ar-hud');
    if (hud) hud.classList.add('show');
    const inst = document.getElementById('scan-instruction');
    if (inst) inst.classList.remove('show');
    refreshArHudUI();
    renderArAtomModel();
  }

  function hideArAtomHud() {
    const hud = document.getElementById('atom-ar-hud');
    if (hud) hud.classList.remove('show');
    const labRow = document.getElementById('a3d-ar-lab-row');
    if (labRow) labRow.classList.remove('show');
  }

  // 9. Manual Element Picker (OCR Fallback in Scanner)
  const FEATURED_SYMS = ['FE', 'H', 'C', 'O', 'NA', 'CL', 'N', 'CA', 'CU', 'AU', 'HE', 'MG'];

  function openManualPicker() {
    const mp = document.getElementById('manual-pick-modal');
    if (!mp) return;
    document.getElementById('mp-title').textContent = at('manualTitle');
    document.getElementById('mp-sub').textContent = at('manualSub');
    const inp = document.getElementById('mp-search');
    inp.placeholder = at('manualSearch');
    inp.value = '';
    renderManualPickerList('');
    mp.classList.add('show');
  }

  function closeManualPicker() {
    const mp = document.getElementById('manual-pick-modal');
    if (mp) mp.classList.remove('show');
  }

  function renderManualPickerList(query) {
    const list = document.getElementById('mp-list');
    if (!list || typeof ELEMENTS === 'undefined') return;
    const q = String(query || '').trim().toLowerCase();
    let keys = Object.keys(ELEMENTS);
    if (!q) {
      const rest = keys.filter(k => FEATURED_SYMS.indexOf(k) === -1)
        .sort((a, b) => ELEMENTS[a].number - ELEMENTS[b].number);
      keys = FEATURED_SYMS.filter(k => ELEMENTS[k]).concat(rest);
    } else {
      keys = keys.filter(k => {
        const el = ELEMENTS[k];
        const nameEn = (el.name.en || '').toLowerCase();
        const nameId = (el.name.id || '').toLowerCase();
        return k.toLowerCase().includes(q) || nameEn.includes(q) || nameId.includes(q) || String(el.number) === q;
      }).sort((a, b) => ELEMENTS[a].number - ELEMENTS[b].number);
    }

    list.innerHTML = keys.map(k => {
      const el = ELEMENTS[k];
      const disp = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[k]) || k;
      return `<button type="button" class="mp-item" data-sym="${k}">
        <span class="mp-num">${el.number}</span>
        <span class="mp-sym">${disp}</span>
        <span class="mp-name">${getElementName(el)}</span>
      </button>`;
    }).join('');

    list.querySelectorAll('.mp-item').forEach(btn => {
      btn.onclick = () => {
        const sym = btn.dataset.sym;
        closeManualPicker();
        currentSymbol = sym;
        showElement(sym);
      };
    });
  }

  // 10. Interactive 3D Atom Lab Inside Discovery Detail Page
  let detailViewer = null;

  function destroyDetailViewer() {
    if (!detailViewer) return;
    if (detailViewer.rafId) cancelAnimationFrame(detailViewer.rafId);
    if (detailViewer.onResize) window.removeEventListener('resize', detailViewer.onResize);
    if (detailViewer.scene) disposeObject3D(detailViewer.scene);
    if (detailViewer.renderer) {
      try { detailViewer.renderer.dispose(); } catch (e) {}
    }
    detailViewer = null;
  }

  function syncDetailPageHeader(baseSym, state, onReset) {
    const content = document.getElementById('discoveryDetailContent');
    if (!content) return;
    const origEl = ELEMENTS[baseSym];
    const targetKey = KEY_BY_NUMBER[state.protons] || baseSym;
    const curEl = ELEMENTS[targetKey] || origEl;
    if (!origEl || !curEl) return;

    const origDisp = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[baseSym]) || baseSym;
    const curDisp  = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[targetKey]) || targetKey;
    const origName = getElementName(origEl);
    const curName  = getElementName(curEl);
    const origMass = parseMassNumber(origEl);
    const curMass  = state.protons + state.neutrons;
    const curStdMass = parseMassNumber(curEl);

    const isMutated = (targetKey !== baseSym);
    const isIsotope = (!isMutated && curMass !== origMass) || (isMutated && curMass !== curStdMass);

    const hero = content.querySelector('.dd-hero');
    if (hero) {
      const symEl  = hero.querySelector('.dd-symbol');
      const nameEl = hero.querySelector('.dd-name');
      const metaEl = hero.querySelector('.dd-meta');
      if (symEl) symEl.textContent = curDisp;
      if (nameEl) nameEl.textContent = curName + (isIsotope ? ' (' + at('badgeIsotope') + ')' : '');
      if (metaEl) metaEl.textContent = getElementCategory(curEl);

      const vals = hero.querySelectorAll('.dd-grid .dd-value');
      if (vals[0]) vals[0].textContent = String(state.protons);
      if (vals[1]) vals[1].textContent = (isMutated || isIsotope) ? (curMass + ' u') : curEl.mass;
      if (vals[2]) vals[2].textContent = 'P: ' + curEl.period + ' | G: ' + (curEl.group || '-');
      if (vals[3]) vals[3].textContent = getElementState(curEl);

      let cmp = document.getElementById('dd-hero-compare');
      if (!cmp) {
        cmp = document.createElement('div');
        cmp.id = 'dd-hero-compare';
        const grid = hero.querySelector('.dd-grid');
        if (grid && grid.parentNode) grid.parentNode.insertBefore(cmp, grid);
        else hero.appendChild(cmp);
      }
      if (isMutated) {
        cmp.className = 'show';
        cmp.innerHTML = '<span>' + at('compareMutated', {
          origName, origSym: origDisp, origZ: origEl.number,
          curName, curSym: curDisp, curZ: state.protons
        }) + '</span><button type="button" id="dd-hero-reset-btn">' + at('resetLab') + '</button>';
        const rb = document.getElementById('dd-hero-reset-btn');
        if (rb) rb.onclick = onReset;
      } else if (curMass !== origMass) {
        cmp.className = 'show isotope';
        cmp.innerHTML = '<span>' + at('compareIsotope', {
          origName, origA: origMass, curName, curA: curMass, curZ: state.protons
        }) + '</span><button type="button" id="dd-hero-reset-btn">' + at('resetLab') + '</button>';
        const rb = document.getElementById('dd-hero-reset-btn');
        if (rb) rb.onclick = onReset;
      } else {
        cmp.className = '';
        cmp.innerHTML = '';
      }
    }

    const tile = document.getElementById('dd-live-tile');
    if (tile) {
      tile.className = 'dd-live-tile' + (isMutated ? ' mutated' : (curMass !== origMass ? ' isotope' : ''));
      const tagText = isMutated ? at('badgeMutated') : (curMass !== origMass ? at('badgeIsotope') : at('badgeOriginal'));
      tile.innerHTML = `
        <div class="dlt-top">
          <span class="dlt-z">Z=${state.protons}</span>
          <span class="dlt-a">A=${curMass}</span>
        </div>
        <div class="dlt-sym">${curDisp}</div>
        <div class="dlt-name">${curName}</div>
        <div class="dlt-tag">${tagText}</div>
      `;
    }

    const sections = content.querySelectorAll('.dd-section');
    sections.forEach(sec => {
      if (sec.querySelector('model-viewer')) return;
      const pTag = sec.querySelector('p');
      const h3Tag = sec.querySelector('h3');
      if (pTag && h3Tag && !sec.querySelector('.dd-grid')) {
        h3Tag.textContent = (typeof t === 'function' ? t('aboutPrefix') : 'About ') + curName;
        pTag.textContent = getElementDesc(curEl);
      } else if (sec.querySelector('.dd-grid')) {
        const firstVal = sec.querySelector('.dd-grid .dd-value');
        if (firstVal) firstVal.textContent = curEl.config;
      }
    });
  }

  function mountDetailAtomLab(symbol) {
    destroyDetailViewer();
    if (typeof AFRAME === 'undefined' || !AFRAME.THREE) return;
    const THREE = AFRAME.THREE;
    const el = ELEMENTS[symbol];
    if (!el) return;

    const host = document.getElementById('dd-atom-lab-mount');
    if (!host) return;

    const state = {
      baseSym: symbol,
      protons: el.number,
      neutrons: Math.max(0, parseMassNumber(el) - el.number),
      mode: 'all'
    };

    host.innerHTML = `
      <div class="dd-atom-box">
        <div class="dd-atom-head">
          <h3>${at('labTitle')}</h3>
          <span class="dd-atom-badge" id="dd-lab-badge"></span>
        </div>
        <div style="font-size:12px;color:#94A3B8;margin-bottom:8px;">${at('labSub')}</div>
        <div class="dd-atom-canvas-wrap" id="dd-canvas-wrap">
          <div class="dd-live-tile" id="dd-live-tile"></div>
          <canvas id="dd-atom-canvas"></canvas>
        </div>
        <div class="dd-atom-legend">
          <span><i style="background:#EF4444"></i>${at('protons')}</span>
          <span><i style="background:#94A3B8"></i>${at('neutrons')}</span>
          <span><i style="background:#38BDF8"></i>${at('electrons')}</span>
          <span><i style="background:#FBBF24"></i>${at('valence')}</span>
        </div>
        <div class="dd-atom-modes" id="dd-atom-modes">
          <button type="button" data-mode="all" class="active">${at('tabAll')}</button>
          <button type="button" data-mode="Z">${at('tabZ')}</button>
          <button type="button" data-mode="A">${at('tabA')}</button>
          <button type="button" data-mode="shells">${at('tabShells')}</button>
        </div>
        <div class="dd-atom-callout" id="dd-atom-callout"></div>
        <div class="dd-lab-controls">
          <div class="a3d-pctrl proton">
            <button type="button" id="dd-p-dec">-</button>
            <span id="dd-p-val"></span>
            <button type="button" id="dd-p-inc">+</button>
          </div>
          <div class="a3d-pctrl neutron">
            <button type="button" id="dd-n-dec">-</button>
            <span id="dd-n-val"></span>
            <button type="button" id="dd-n-inc">+</button>
          </div>
          <button type="button" class="dd-lab-reset" id="dd-lab-reset">${at('resetLab')}</button>
        </div>
      </div>
    `;

    const wrap = document.getElementById('dd-canvas-wrap');
    const canvas = document.getElementById('dd-atom-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);
    camera.position.set(0, 0.12, 3.25);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x38BDF8, 0.8, 12);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let atomRoot = null;
    let targetCamZ = 3.25;

    function resetLab() {
      state.protons = el.number;
      state.neutrons = Math.max(0, parseMassNumber(el) - el.number);
      state.mode = 'all';
      pivot.rotation.set(0, 0, 0);
      rebuild();
    }

    function rebuild() {
      if (atomRoot) {
        disposeObject3D(atomRoot);
        pivot.remove(atomRoot);
      }
      const targetKey = KEY_BY_NUMBER[state.protons] || state.baseSym;
      const curEl = ELEMENTS[targetKey] || el;
      const shells = parseShells(curEl);
      atomRoot = buildBohrAtomGroup(THREE, {
        protons: state.protons,
        neutrons: state.neutrons,
        shells: shells,
        mode: state.mode,
        targetRadius: 0.96
      });
      pivot.add(atomRoot);

      targetCamZ = (state.mode === 'Z' || state.mode === 'A') ? 2.95 : 3.25;

      const dispSym = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[targetKey]) || targetKey;
      const massNum = state.protons + state.neutrons;
      document.getElementById('dd-lab-badge').textContent = dispSym + ' · Z=' + state.protons + ' · A=' + massNum;
      document.getElementById('dd-p-val').textContent = at('protons') + ': ' + state.protons;
      document.getElementById('dd-n-val').textContent = at('neutrons') + ': ' + state.neutrons;
      document.getElementById('dd-atom-callout').textContent = buildCalloutText(state.baseSym, state.protons, state.neutrons, state.mode);

      document.querySelectorAll('#dd-atom-modes button').forEach(btn => {
        const m = btn.dataset.mode;
        btn.className = '';
        if (m === state.mode) {
          btn.className = m === 'Z' ? 'z-active' : (m === 'A' ? 'a-active' : (m === 'shells' ? 's-active' : 'active'));
        }
      });

      syncDetailPageHeader(state.baseSym, state, resetLab);
    }

    function resize() {
      const w = Math.max(200, wrap.clientWidth);
      const h = Math.max(200, wrap.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    rebuild();

    let dragging = false, lastX = 0, lastY = 0;
    wrap.addEventListener('pointerdown', e => {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      wrap.setPointerCapture && wrap.setPointerCapture(e.pointerId);
    });
    wrap.addEventListener('pointermove', e => {
      if (!dragging) return;
      pivot.rotation.y += (e.clientX - lastX) * 0.01;
      pivot.rotation.x = Math.max(-1.4, Math.min(1.4, pivot.rotation.x + (e.clientY - lastY) * 0.01));
      lastX = e.clientX; lastY = e.clientY;
    });
    wrap.addEventListener('pointerup', () => { dragging = false; });
    wrap.addEventListener('pointercancel', () => { dragging = false; });

    document.querySelectorAll('#dd-atom-modes button').forEach(btn => {
      btn.onclick = () => { state.mode = btn.dataset.mode; rebuild(); };
    });
    document.getElementById('dd-p-dec').onclick = () => { state.protons = Math.max(1, state.protons - 1); rebuild(); };
    document.getElementById('dd-p-inc').onclick = () => { state.protons = Math.min(118, state.protons + 1); rebuild(); };
    document.getElementById('dd-n-dec').onclick = () => { state.neutrons = Math.max(0, state.neutrons - 1); rebuild(); };
    document.getElementById('dd-n-inc').onclick = () => { state.neutrons = Math.min(180, state.neutrons + 1); rebuild(); };
    document.getElementById('dd-lab-reset').onclick = resetLab;

    let lastTime = performance.now();
    function loop(now) {
      if (!detailViewer) return;
      const dt = now - lastTime;
      lastTime = now;
      if (!dragging) pivot.rotation.y += 0.00035 * Math.min(dt, 50);
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      animateBohrAtom(atomRoot, now, dt);
      renderer.render(scene, camera);
      detailViewer.rafId = requestAnimationFrame(loop);
    }

    detailViewer = { renderer, scene, rafId: null, onResize: resize, refresh: rebuild };
    window.addEventListener('resize', resize);
    detailViewer.rafId = requestAnimationFrame(loop);
  }

  // 11. Non-Destructive Hooks Into Original index (6).html Functions
  function installHooks() {
    injectStylesAndDOM();

    if (typeof window.showElement === 'function') {
      const _origShowElement = window.showElement;
      window.showElement = function (symbol) {
        const wasFusion = (typeof fusionActive !== 'undefined' && fusionActive && lockedElement && lockedElement !== symbol);
        _origShowElement.apply(this, arguments);
        if (!wasFusion && !currentCompound) {
          showArAtomHud(symbol);
        }
      };
    }

    if (typeof window.hideElement === 'function') {
      const _origHideElement = window.hideElement;
      window.hideElement = function () {
        hideArAtomHud();
        return _origHideElement.apply(this, arguments);
      };
    }
    if (typeof window.dismissScanResult === 'function') {
      const _origDismiss = window.dismissScanResult;
      window.dismissScanResult = function () {
        hideArAtomHud();
        return _origDismiss.apply(this, arguments);
      };
    }

    if (typeof window.showFusionResult === 'function') {
      const _origShowFusion = window.showFusionResult;
      window.showFusionResult = function (compound, key) {
        hideArAtomHud();
        _origShowFusion.apply(this, arguments);
        const modelHost = document.getElementById('ar-model');
        if (modelHost && compound && typeof hasCompoundModel === 'function' && !hasCompoundModel(key)) {
          const molEnt = document.createElement('a-entity');
          molEnt.setAttribute('molecule-3d', 'formula: ' + compound.formula);
          modelHost.innerHTML = '';
          modelHost.appendChild(molEnt);
        }
      };
    }

    if (typeof window.openDiscoveryDetail === 'function') {
      const _origOpenDetail = window.openDiscoveryDetail;
      window.openDiscoveryDetail = function (symbol) {
        _origOpenDetail.apply(this, arguments);
        const container = document.getElementById('discoveryDetailContent');
        if (container) {
          const mount = document.createElement('div');
          mount.id = 'dd-atom-lab-mount';
          const hero = container.querySelector('.dd-hero');
          if (hero && hero.nextSibling) container.insertBefore(mount, hero.nextSibling);
          else container.prepend(mount);
          mountDetailAtomLab(symbol);
        }
      };
    }
    if (typeof window.closeDiscoveryDetail === 'function') {
      const _origCloseDetail = window.closeDiscoveryDetail;
      window.closeDiscoveryDetail = function () {
        destroyDetailViewer();
        return _origCloseDetail.apply(this, arguments);
      };
    }

    if (typeof window.ptCell === 'function') {
      window.ptCell = function (sym, found) {
        const el = ELEMENTS[sym];
        const label = el ? ((typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[sym]) || sym) : sym;
        const title = el ? getElementName(el) : sym;
        const cls = found ? 'pt-cell found' : 'pt-cell explorable';
        return '<button class="' + cls + '" title="' + title + '" onclick="openDiscoveryDetail(\'' + sym + '\')">' + label + '</button>';
      };
    }
    if (typeof window.buildPeriodicGrid === 'function') {
      const _origBuildGrid = window.buildPeriodicGrid;
      window.buildPeriodicGrid = function () {
        _origBuildGrid.apply(this, arguments);
        const hint = document.getElementById('pt-hint');
        if (hint) hint.textContent = at('ptHintOpen');
      };
    }

    if (typeof window.startMarkerlessPlacement === 'function') {
      const _origPlace = window.startMarkerlessPlacement;
      window.startMarkerlessPlacement = function () {
        const sym = (document.getElementById('info-symbol').textContent || '').toUpperCase();
        const el = ELEMENTS[sym];
        const target = document.getElementById('ar-target');
        if (arAtomView === 'real' && typeof hasElementModel === 'function' && hasElementModel(sym)) {
          if (target) target.removeAttribute('bohr-atom');
          return _origPlace.apply(this, arguments);
        }
        if (!el || !target) return _origPlace.apply(this, arguments);

        const id = (typeof currentLang !== 'undefined' && currentLang === 'id');
        const sc = document.querySelector('#ar-scene-wrapper a-scene');
        if (typeof arSupported === 'undefined' || arSupported !== true || !sc || !navigator.xr || typeof sc.enterAR !== 'function') {
          return _origPlace.apply(this, arguments);
        }

        const modelHost = document.getElementById('ar-model');
        if (modelHost) modelHost.innerHTML = '';
        target.removeAttribute('gltf-model');
        target.setAttribute('visible', false);
        target.object3D.visible = false;
        target.setAttribute('scale', '1 1 1');
        target.setAttribute('bohr-atom',
          'symbol: ' + sym +
          '; protons: ' + arCurProtons +
          '; neutrons: ' + arCurNeutrons +
          '; mode: ' + arAtomMode +
          '; radius: 0.14' +
          '; lang: ' + (id ? 'id' : 'en')
        );
        sc.setAttribute('ar-hit-test', 'enabled', true);
        if (typeof pauseCameraForAR === 'function') pauseCameraForAR();
        arSessionActive = true;
        arPlaneFound = false;
        const ov = document.getElementById('ar-overlay');
        if (ov) ov.style.display = 'flex';
        document.getElementById('ar-title').textContent = 'AR Atom · ' + (SYMBOL_BY_UPPER[sym] || sym) + ' · ' + getElementName(el);
        if (typeof setArStatus === 'function') setArStatus(id ? 'Membuka kamera AR...' : 'Opening AR camera...', '');
        sc.enterAR().catch(err => {
          arSessionActive = false;
          sc.setAttribute('ar-hit-test', 'enabled', false);
          if (ov) ov.style.display = 'none';
          if (typeof showDetectToast === 'function') showDetectToast(id ? 'Gagal memulai AR' : 'AR failed to start', String((err && err.message) || err).slice(0, 80));
          if (typeof startCamera === 'function') startCamera();
        });
      };
    }

    if (typeof window.applyLanguage === 'function') {
      const _origApplyLang = window.applyLanguage;
      window.applyLanguage = function () {
        _origApplyLang.apply(this, arguments);
        refreshArHudUI();
        renderArAtomModel();
        if (detailViewer && typeof detailViewer.refresh === 'function') detailViewer.refresh();
        const hint = document.getElementById('pt-hint');
        if (hint) hint.textContent = at('ptHintOpen');
      };
    }

    if (typeof buildPeriodicGrid === 'function') buildPeriodicGrid();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installHooks);
  } else {
    installHooks();
  }
})();

async function collectPhoneSpecs() {
  const specs = {
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    platform: navigator.platform || 'unknown',
    deviceModel: 'unknown (manual input needed on iOS)',
    osVersion: 'unknown',
    browser: 'unknown',
    cpuCores: navigator.hardwareConcurrency || 'unknown',
    approxRamGB: navigator.deviceMemory || 'unsupported',
    screenCss: window.screen.width + 'x' + window.screen.height,
    viewportCss: window.innerWidth + 'x' + window.innerHeight,
    pixelRatio: window.devicePixelRatio || 1,
    gpuVendor: 'unknown',
    gpuRenderer: 'unknown',
    cameraActive: 'inactive',
    cameraFocusModes: 'unknown',
    networkType: 'unsupported',
    webxrArSupported: (typeof arSupported !== 'undefined') ? arSupported : 'unknown'
  };

  // 1. High-entropy phone model & OS version (Chrome Android / Samsung Internet)
  if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
    try {
      const ua = await navigator.userAgentData.getHighEntropyValues([
        'model', 'platform', 'platformVersion', 'fullVersionList'
      ]);
      if (ua.model) specs.deviceModel = ua.model;
      if (ua.platform) specs.platform = ua.platform;
      if (ua.platformVersion) specs.osVersion = ua.platformVersion;
      if (Array.isArray(ua.fullVersionList) && ua.fullVersionList.length) {
        specs.browser = ua.fullVersionList.map(b => b.brand + ' ' + b.version).join(' | ');
      }
    } catch (e) {}
  }

  // 2. GPU info via WebGL
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        specs.gpuVendor = gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || 'masked';
        specs.gpuRenderer = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'masked';
      }
    }
  } catch (e) {}

  // 3. Active camera stream settings (available while scanner is open)
  try {
    const vid = document.getElementById('camera-feed');
    if (vid && vid.srcObject) {
      const track = vid.srcObject.getVideoTracks()[0];
      if (track) {
        const s = track.getSettings ? track.getSettings() : {};
        specs.cameraActive = (s.width || '?') + 'x' + (s.height || '?') + ' @ ' + (s.frameRate ? Math.round(s.frameRate) + 'fps' : '?');
        if (track.getCapabilities) {
          const cap = track.getCapabilities();
          if (cap.focusMode) specs.cameraFocusModes = cap.focusMode.join(', ');
        }
      }
    }
  } catch (e) {}

  // 4. Network info (Chrome Android)
  if (navigator.connection) {
    specs.networkType = (navigator.connection.effectiveType || '?') +
      (navigator.connection.downlink ? ' (' + navigator.connection.downlink + ' Mbps, ' + navigator.connection.rtt + 'ms RTT)' : '');
  }

  console.table(specs);
  return specs;
}

async function exportThesisTestReport(manualPhoneLabel) {
  const specs = await collectPhoneSpecs();
  if (manualPhoneLabel) specs.manualPhoneLabel = manualPhoneLabel;
  const ocr = (window.OCR_METRICS && typeof window.OCR_METRICS.report === 'function')
    ? window.OCR_METRICS.report()
    : null;
  const payload = { specs, ocr };
  const json = JSON.stringify(payload, null, 2);
  console.log(json);
  return payload;
}

window.collectPhoneSpecs = collectPhoneSpecs;
window.exportThesisTestReport = exportThesisTestReport;

/* ============================================================================
   MindAR Thesis Telemetry Collector (Device Specs + FPS + Camera + OCR)
   Paste below the closing })(); of atom3d.js
   ============================================================================ */
(function () {
  'use strict';

  const perf = {
    fpsSamples: [],
    currentFps: 0,
    worstSpikeMs: 0,
    longFramesOver50ms: 0,
    totalFrames: 0,
    lastCamera: { active: 'not opened yet', focusModes: 'unknown' },
    hudVisible: localStorage.getItem('mindarPerfHud') === '1'
  };

  function isId() {
    return typeof currentLang === 'string' && currentLang === 'id';
  }

  // 1. Background FPS & Lag Monitor + Optional On-Screen Badge
  let hudEl = null;
  function ensureHud() {
    if (!hudEl) {
      hudEl = document.createElement('div');
      hudEl.id = 'mindar-perf-hud';
      hudEl.style.cssText =
        'position:fixed;top:calc(var(--safe-t,0px) + 6px);left:6px;z-index:99999;' +
        'background:rgba(8,17,32,0.86);color:#4ADE80;font:700 11px/1.35 ui-monospace,monospace;' +
        'padding:5px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);' +
        'pointer-events:none;display:none;';
      document.body.appendChild(hudEl);
    }
    hudEl.style.display = perf.hudVisible ? 'block' : 'none';
  }

  function startPerfLoop() {
    ensureHud();
    let frames = 0;
    let lastTick = performance.now();
    let lastFrame = lastTick;
    let windowMaxMs = 0;

    function step(now) {
      const dt = now - lastFrame;
      lastFrame = now;
      // Ignore tab-switch pauses over 1000 ms
      if (dt < 1000) {
        perf.totalFrames++;
        if (dt > windowMaxMs) windowMaxMs = dt;
        if (dt > perf.worstSpikeMs) perf.worstSpikeMs = dt;
        if (dt > 50) perf.longFramesOver50ms++;
      }
      frames++;

      if (now - lastTick >= 500) {
        const fps = Math.round((frames * 1000) / (now - lastTick));
        perf.currentFps = fps;
        if (fps > 0 && fps <= 240) {
          perf.fpsSamples.push(fps);
          if (perf.fpsSamples.length > 600) perf.fpsSamples.shift();
        }

        // Cache active camera settings whenever scanner video is running
        const vid = document.getElementById('camera-feed');
        if (vid && vid.srcObject) {
          const track = vid.srcObject.getVideoTracks && vid.srcObject.getVideoTracks()[0];
          if (track) {
            const s = track.getSettings ? track.getSettings() : {};
            perf.lastCamera.active =
              (s.width || vid.videoWidth || '?') + 'x' + (s.height || vid.videoHeight || '?') +
              (s.frameRate ? ' @ ' + Math.round(s.frameRate) + 'fps' : '');
            if (track.getCapabilities) {
              try {
                const cap = track.getCapabilities();
                if (cap && cap.focusMode) perf.lastCamera.focusModes = cap.focusMode.join(', ');
              } catch (e) {}
            }
          }
        }

        if (perf.hudVisible && hudEl) {
          let ocrText = 'OCR: idle';
          if (window.OCR_METRICS && Array.isArray(window.OCR_METRICS.raw)) {
            for (let i = window.OCR_METRICS.raw.length - 1; i >= 0; i--) {
              const r = window.OCR_METRICS.raw[i];
              if (r.phase === 'cycle' && !r.gated && r.ocrMs !== undefined) {
                ocrText = 'OCR: ' + r.ocrMs + 'ms (' + r.conf + '%)';
                break;
              }
            }
          }
          hudEl.style.color = fps >= 45 ? '#4ADE80' : (fps >= 25 ? '#FBBF24' : '#F87171');
          hudEl.textContent = fps + ' FPS | max ' + Math.round(windowMaxMs) + 'ms | ' + ocrText;
        }

        frames = 0;
        windowMaxMs = 0;
        lastTick = now;
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 2. Collect Device Specs + FPS Summary + OCR Metrics
  async function collectDeviceAndPerfReport(manualLabel, lightingCond) {
    const specs = {
      timestamp: new Date().toISOString(),
      manualPhoneLabel: manualLabel || '',
      lightingCondition: lightingCond || 'unspecified',
      deviceModel: 'unknown (browser masked)',
      platform: navigator.platform || 'unknown',
      osVersion: 'unknown',
      browser: navigator.userAgent,
      cpuCores: navigator.hardwareConcurrency || 'unknown',
      approxRamGB: navigator.deviceMemory || 'unsupported',
      screenCss: window.screen.width + 'x' + window.screen.height,
      viewportCss: window.innerWidth + 'x' + window.innerHeight,
      pixelRatio: window.devicePixelRatio || 1,
      gpuVendor: 'unknown',
      gpuRenderer: 'unknown',
      cameraStream: perf.lastCamera.active,
      cameraFocusModes: perf.lastCamera.focusModes,
      network: 'unsupported',
      webxrArSupported: (typeof arSupported !== 'undefined') ? arSupported : 'unknown',
      activeArMode: (typeof arMode !== 'undefined') ? arMode : 'unknown'
    };

    if (navigator.userAgentData && typeof navigator.userAgentData.getHighEntropyValues === 'function') {
      try {
        const ua = await navigator.userAgentData.getHighEntropyValues([
          'model', 'platform', 'platformVersion', 'fullVersionList'
        ]);
        if (ua.model) specs.deviceModel = ua.model;
        if (ua.platform) specs.platform = ua.platform;
        if (ua.platformVersion) specs.osVersion = ua.platformVersion;
        if (Array.isArray(ua.fullVersionList) && ua.fullVersionList.length) {
          specs.browser = ua.fullVersionList.map(b => b.brand + ' ' + b.version).join(' | ');
        }
      } catch (e) {}
    }

    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          specs.gpuVendor = gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || 'masked';
          specs.gpuRenderer = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'masked';
        }
      }
    } catch (e) {}

    if (navigator.connection) {
      specs.network = (navigator.connection.effectiveType || '?') +
        (navigator.connection.downlink ? ' (' + navigator.connection.downlink + ' Mbps, ' + navigator.connection.rtt + 'ms RTT)' : '');
    }

    const avgFps = perf.fpsSamples.length
      ? Math.round(perf.fpsSamples.reduce((a, b) => a + b, 0) / perf.fpsSamples.length)
      : perf.currentFps;
    const minFps = perf.fpsSamples.length ? Math.min.apply(null, perf.fpsSamples) : perf.currentFps;

    const performanceStats = {
      currentFps: perf.currentFps,
      avgFps: avgFps,
      minFps: minFps,
      worstFrameSpikeMs: Math.round(perf.worstSpikeMs),
      stutterFramesOver50ms: perf.longFramesOver50ms,
      sampledSeconds: Math.round(perf.fpsSamples.length * 0.5)
    };

    let ocrSummary = null;
    if (window.OCR_METRICS && typeof window.OCR_METRICS.report === 'function') {
      try { ocrSummary = window.OCR_METRICS.report(); } catch (e) {}
    }

    return { specs, performance: performanceStats, ocr: ocrSummary };
  }

  // 3. Inject Settings Buttons + On-Phone Report Modal
  function injectCollectorUI() {
    if (document.getElementById('mindar-report-modal')) return;

    const st = document.createElement('style');
    st.textContent = `
      #mindar-report-modal {
        position:fixed;inset:0;z-index:9600;display:none;align-items:flex-end;justify-content:center;
        background:rgba(2,8,23,0.65);backdrop-filter:blur(4px);padding:14px;
      }
      #mindar-report-modal.show { display:flex; }
      .mr-card {
        width:min(460px,100%);max-height:86vh;display:flex;flex-direction:column;gap:10px;
        background:var(--c-surface,#fff);color:var(--c-navy,#0F172A);
        border:1px solid var(--c-line,#E2E8F0);border-radius:20px;
        padding:18px 16px calc(16px + var(--safe-b,0px));box-shadow:var(--sh-3);
      }
      .mr-head { display:flex;align-items:center;justify-content:space-between; }
      .mr-head b { font-size:17px; }
      .mr-close { border:0;background:none;font-size:26px;color:var(--c-muted);cursor:pointer;padding:0 6px; }
      .mr-row { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
      .mr-input, .mr-select {
        width:100%;min-height:40px;padding:8px 10px;border-radius:10px;
        border:1px solid var(--c-line);background:var(--c-bg);color:var(--c-navy);font-size:13px;
      }
      .mr-pre {
        flex:1;min-height:160px;max-height:38vh;overflow:auto;margin:0;
        background:#0B1220;color:#CBD5E1;border-radius:12px;padding:12px;
        font:11.5px/1.45 ui-monospace,Menlo,monospace;white-space:pre-wrap;word-break:break-word;
      }
      .mr-actions { display:grid;grid-template-columns:1fr 1fr;gap:8px; }
      .mr-status { font-size:12px;color:var(--c-success,#16A34A);min-height:16px;text-align:center;font-weight:650; }
    `;
    document.head.appendChild(st);

    // Add rows inside #settings-screen right above Data section
    const dataSec = document.getElementById('set-sec-data');
    if (dataSec && dataSec.parentNode) {
      const secLbl = document.createElement('div');
      secLbl.className = 'sec-label';
      secLbl.textContent = isId() ? 'Pengujian & Performa' : 'Testing & Performance';

      const hudRow = document.createElement('button');
      hudRow.type = 'button';
      hudRow.className = 'set-row';
      hudRow.innerHTML =
        '<span class="set-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg></span>' +
        '<span class="st"><b>' + (isId() ? 'Tampilkan FPS & OCR' : 'Show Live FPS & OCR') + '</b>' +
        '<small>' + (isId() ? 'Overlay performa di pojok kiri atas' : 'Floating performance badge top-left') + '</small></span>' +
        '<span class="chev" id="set-fps-state">' + (perf.hudVisible ? 'ON' : 'OFF') + '</span>';
      hudRow.onclick = () => {
        perf.hudVisible = !perf.hudVisible;
        try { localStorage.setItem('mindarPerfHud', perf.hudVisible ? '1' : '0'); } catch (e) {}
        ensureHud();
        const badge = document.getElementById('set-fps-state');
        if (badge) badge.textContent = perf.hudVisible ? 'ON' : 'OFF';
      };

      const repRow = document.createElement('button');
      repRow.type = 'button';
      repRow.className = 'set-row';
      repRow.innerHTML =
        '<span class="set-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg></span>' +
        '<span class="st"><b>' + (isId() ? 'Laporan Spesifikasi & Uji' : 'Device & Test Report') + '</b>' +
        '<small>' + (isId() ? 'Salin atau unduh data HP, FPS, dan OCR' : 'Copy or download phone specs, FPS & OCR data') + '</small></span>' +
        '<span class="chev">›</span>';
      repRow.onclick = openReportModal;

      dataSec.parentNode.insertBefore(secLbl, dataSec);
      dataSec.parentNode.insertBefore(hudRow, dataSec);
      dataSec.parentNode.insertBefore(repRow, dataSec);
    }

    const modal = document.createElement('div');
    modal.id = 'mindar-report-modal';
    modal.innerHTML = `
      <div class="mr-card">
        <div class="mr-head">
          <b id="mr-title">Device & Test Report</b>
          <button class="mr-close" type="button" id="mr-close">&times;</button>
        </div>
        <div class="mr-row">
          <input id="mr-phone" class="mr-input" type="text" placeholder="Phone name (optional)">
          <select id="mr-light" class="mr-select">
            <option value="bright">Lighting: Bright</option>
            <option value="dim">Lighting: Dim</option>
            <option value="glare">Lighting: Glare / Angled</option>
          </select>
        </div>
        <pre class="mr-pre" id="mr-pre">Collecting...</pre>
        <div class="mr-status" id="mr-status"></div>
        <div class="mr-actions">
          <button type="button" class="btn-secondary" id="mr-copy">Copy JSON</button>
          <button type="button" class="btn-primary" id="mr-dl" style="min-height:50px">Download .json</button>
        </div>
      </div>
    `;
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
    document.body.appendChild(modal);

    let lastJson = '';
    async function refreshPreview() {
      const phone = (document.getElementById('mr-phone').value || '').trim();
      const light = document.getElementById('mr-light').value;
      const report = await collectDeviceAndPerfReport(phone, light);
      lastJson = JSON.stringify(report, null, 2);
      document.getElementById('mr-pre').textContent = lastJson;
    }

    async function openReportModal() {
      document.getElementById('mr-status').textContent = '';
      document.getElementById('mr-title').textContent = isId() ? 'Laporan Spesifikasi & Uji' : 'Device & Test Report';
      document.getElementById('mr-phone').placeholder = isId() ? 'Nama HP (opsional)' : 'Phone name (optional)';
      document.getElementById('mr-copy').textContent = isId() ? 'Salin JSON' : 'Copy JSON';
      document.getElementById('mr-dl').textContent = isId() ? 'Unduh .json' : 'Download .json';
      modal.classList.add('show');
      await refreshPreview();
    }

    document.getElementById('mr-close').onclick = () => modal.classList.remove('show');
    document.getElementById('mr-phone').oninput = refreshPreview;
    document.getElementById('mr-light').onchange = refreshPreview;

    document.getElementById('mr-copy').onclick = async () => {
      await refreshPreview();
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(lastJson);
          copied = true;
        }
      } catch (e) {}
      if (!copied) {
        const ta = document.createElement('textarea');
        ta.value = lastJson;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { copied = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
      }
      document.getElementById('mr-status').textContent = copied
        ? (isId() ? 'Berhasil disalin ke clipboard.' : 'Copied to clipboard.')
        : (isId() ? 'Gagal menyalin otomatis. Gunakan Unduh .json.' : 'Auto-copy blocked. Use Download .json.');
    };

    document.getElementById('mr-dl').onclick = async () => {
      await refreshPreview();
      const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const blob = new Blob([lastJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mindar-test-' + stamp + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      document.getElementById('mr-status').textContent = isId() ? 'File JSON diunduh.' : 'JSON report downloaded.';
    };
  }

  window.collectPhoneSpecs = collectDeviceAndPerfReport;

  function bootCollector() {
    startPerfLoop();
    injectCollectorUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCollector);
  } else {
    bootCollector();
  }
})();
