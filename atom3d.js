/* ============================================================================
   MindAR 3D Atomic Structure, Particle Lab & Procedural Molecule Module
   Drop-in extension for index (6).html (requires A-Frame 1.4.0 / THREE)
   ============================================================================ */
   (function () {
    'use strict';
  
    // ── 1. Bilingual UI Strings ───────────────────────────────────────────────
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
        resetLab: 'Reset',
        isotopeBadge: 'Isotope',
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
        ptHintOpen: 'Tap any element to inspect its 3D atom (scan with camera to log discovery)',
        realModelTitle: 'Real-World 3D Object',
        molBondTitle: '3D Molecular Structure'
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
        resetLab: 'Reset',
        isotopeBadge: 'Isotop',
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
        ptHintOpen: 'Ketuk unsur mana saja untuk lihat atom 3D (pindai kamera untuk mencatat temuan)',
        realModelTitle: 'Model 3D Benda Nyata',
        molBondTitle: 'Struktur Molekul 3D'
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
  
    // ── 2. Chemistry Parsers (Reads Directly From Your ELEMENTS & COMPOUNDS) ──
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
  
    // Lookup table: Atomic Number (1..118) -> Uppercase key in ELEMENTS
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
  
    // CPK standard colors for procedural 3D molecules
    function cpkColor(symUpper) {
      const map = {
        H:'#FFFFFF', C:'#334155', N:'#3B82F6', O:'#EF4444', F:'#4ADE80',
        CL:'#22C55E', BR:'#B91C1C', I:'#7C3AED', S:'#FACC15', P:'#FB923C',
        NA:'#A855F7', K:'#9333EA', MG:'#16A34A', CA:'#4ADE80', FE:'#EA580C',
        CU:'#D97706', AU:'#F59E0B', AG:'#CBD5E1', SI:'#94A3B8', AL:'#9CA3AF'
      };
      return map[symUpper] || (ELEMENTS[symUpper] && ELEMENTS[symUpper].color) || '#38BDF8';
    }
  
    // ── 3. Shared Procedural 3D Bohr Atom Builder (Three.js) ──────────────────
    function fibonacciSpherePoints(count, radius) {
      const pts = [];
      if (count <= 0) return pts;
      if (count === 1) return [{ x: 0, y: 0, z: 0 }];
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        // Pack in concentric shells so dense nuclei (like Fe=56) stay solid & spherical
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
      const shells = (opts.shells && opts.shells.length) ? opts.shells : [protons];
      const mode = opts.mode || 'all'; // 'all' | 'Z' | 'A' | 'shells'
      const totalNucleons = protons + neutrons;
  
      const root = new THREE.Group();
      const nucleusGroup = new THREE.Group();
      root.add(nucleusGroup);
  
      // Sizing scales cleanly whether H (1 nucleon) or Og (294 nucleons)
      const nucRadius = totalNucleons === 1 ? 0.14 : Math.min(0.42, 0.13 + Math.cbrt(totalNucleons) * 0.068);
      const particleR = totalNucleons <= 4 ? 0.11 : Math.max(0.055, (nucRadius * 1.15) / Math.cbrt(totalNucleons));
  
      const points = fibonacciSpherePoints(totalNucleons, nucRadius);
      // Interleave protons & neutrons evenly across the cluster
      const pPts = [];
      const nPts = [];
      for (let i = 0; i < totalNucleons; i++) {
        const wantProton = pPts.length < protons && (nPts.length >= neutrons || (i * protons) % totalNucleons < protons);
        if (wantProton) pPts.push(points[i]);
        else nPts.push(points[i]);
      }
  
      const sphereGeo = new THREE.SphereGeometry(particleR, 14, 12);
  
      // Materials respond to the active teaching highlight mode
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
      pPts.forEach((pt, idx) => {
        dummy.position.set(pt.x, pt.y, pt.z);
        dummy.updateMatrix();
        protonMesh.setMatrixAt(idx, dummy.matrix);
      });
      protonMesh.instanceMatrix.needsUpdate = true;
      nucleusGroup.add(protonMesh);
  
      let neutronMesh = null;
      if (nPts.length > 0) {
        neutronMesh = new THREE.InstancedMesh(sphereGeo, neutronMat, nPts.length);
        nPts.forEach((pt, idx) => {
          dummy.position.set(pt.x, pt.y, pt.z);
          dummy.updateMatrix();
          neutronMesh.setMatrixAt(idx, dummy.matrix);
        });
        neutronMesh.instanceMatrix.needsUpdate = true;
        nucleusGroup.add(neutronMesh);
      }
  
      // Soft glowing halo around nucleus when highlighting Atomic Mass (A)
      let massHalo = null;
      if (mode === 'A') {
        const haloGeo = new THREE.SphereGeometry(nucRadius + particleR * 1.4, 24, 18);
        const haloMat = new THREE.MeshBasicMaterial({
          color: 0x38BDF8,
          transparent: true,
          opacity: 0.18,
          wireframe: false,
          depthWrite: false
        });
        massHalo = new THREE.Mesh(haloGeo, haloMat);
        nucleusGroup.add(massHalo);
      }
  
      // Electron Shells & Orbiting Electrons
      const shellsGroup = new THREE.Group();
      root.add(shellsGroup);
  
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
  
      const ringBaseOpacity = mode === 'shells' ? 0.72 : ((mode === 'Z' || mode === 'A') ? 0.10 : 0.34);
      const animators = [];
  
      shells.forEach((count, sIdx) => {
        if (count <= 0) return;
        const isValence = (sIdx === numShells - 1);
        const orbitR = minOrbit + sIdx * orbitStep;
  
        const planeGroup = new THREE.Group();
        // Slight 3D tilt per shell so it looks unmistakably spatial from every angle
        planeGroup.rotation.x = (sIdx % 2 === 0 ? 1 : -1) * (0.28 + sIdx * 0.11);
        planeGroup.rotation.y = sIdx * 0.45;
  
        const ringGeo = new THREE.TorusGeometry(orbitR, isValence && mode === 'shells' ? 0.014 : 0.008, 8, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: isValence ? 0xFBBF24 : 0x38BDF8,
          transparent: true,
          opacity: isValence && mode === 'shells' ? 0.92 : ringBaseOpacity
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
  
      // Normalize overall radius so heavy elements (7 shells) stay inside the frame
      const maxR = minOrbit + Math.max(0, numShells - 1) * orbitStep + 0.12;
      const normScale = (opts.targetRadius || 0.85) / Math.max(0.7, maxR);
      root.scale.setScalar(normScale);
  
      root.userData = {
        nucleusGroup,
        protonMesh,
        protonMat,
        massHalo,
        animators,
        mode
      };
      return root;
    }
  
    function animateBohrAtom(root, timeMs, dtMs) {
      if (!root || !root.userData) return;
      const ud = root.userData;
      const safeDt = Math.min(dtMs || 16, 50);
      if (ud.nucleusGroup) {
        ud.nucleusGroup.rotation.y += 0.0005 * safeDt;
        ud.nucleusGroup.rotation.x += 0.00025 * safeDt;
      }
      if (ud.animators) {
        for (let i = 0; i < ud.animators.length; i++) {
          ud.animators[i].spinner.rotation.z += ud.animators[i].speed * safeDt;
        }
      }
      const pulse = 0.5 + 0.5 * Math.sin((timeMs || 0) * 0.005);
      if (ud.mode === 'Z' && ud.protonMat) {
        ud.protonMat.emissiveIntensity = 0.45 + pulse * 0.75;
      }
      if (ud.mode === 'A' && ud.massHalo) {
        const s = 1.0 + pulse * 0.08;
        ud.massHalo.scale.set(s, s, s);
      }
    }
  
    // ── 4. Procedural 3D Ball-and-Stick Molecule Builder ──────────────────────
    function buildMoleculeGroup(THREE, formula) {
      const atoms = parseFormulaAtoms(formula);
      const group = new THREE.Group();
      if (!atoms.length) return group;
  
      // Group atoms by frequency to pick the central atom (least numerous, non-H preferred)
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
  
      // Pick chemically sensible 3D ligand directions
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
        // Trigonal pyramidal / planar
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          dirs.push(new THREE.Vector3(Math.cos(a) * 0.46, -0.18, Math.sin(a) * 0.46));
        }
      } else if (ligands.length === 4) {
        // Tetrahedral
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
  
    // ── 5. Register A-Frame Components (Live AR Overlay & Markerless WebXR) ───
    if (typeof AFRAME !== 'undefined') {
      if (!AFRAME.components['bohr-atom']) {
        AFRAME.registerComponent('bohr-atom', {
          schema: {
            symbol:   { type: 'string', default: 'FE' },
            protons:  { type: 'int',    default: -1 },
            neutrons: { type: 'int',    default: -1 },
            mode:     { type: 'string', default: 'all' },
            radius:   { type: 'number', default: 0.82 }
          },
          init: function () { this.atomRoot = null; },
          update: function () {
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
            this.el.removeObject3D('mesh');
            this.atomRoot = null;
          }
        });
      }
  
      if (!AFRAME.components['molecule-3d']) {
        AFRAME.registerComponent('molecule-3d', {
          schema: { formula: { type: 'string', default: 'H2O' } },
          update: function () {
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
            this.el.removeObject3D('mesh');
            this.molGroup = null;
          }
        });
      }
    }
  
    // ── 6. Inject Styles & Floating DOM UI ────────────────────────────────────
    function injectStylesAndDOM() {
      if (document.getElementById('atom3d-styles')) return;
      const style = document.createElement('style');
      style.id = 'atom3d-styles';
      style.textContent = `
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
        .a3d-callout b { color: #38BDF8; }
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
          display: none; gap: 6px; align-items: center; justify-content: center;
          background: rgba(8,17,32,0.88); border: 1px solid rgba(251,191,36,0.35);
          border-radius: 12px; padding: 7px 10px; color: #fff; font-size: 12px;
        }
        .a3d-particle-row.show { display: flex; flex-wrap: wrap; }
        .a3d-pctrl { display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,0.08); border-radius: 8px; padding: 3px 6px; }
        .a3d-pctrl button {
          width: 24px; height: 24px; border-radius: 6px; border: 0;
          background: #0EA5E9; color: #fff; font-weight: 800; font-size: 14px; cursor: pointer;
        }
        .a3d-pctrl.proton button { background: #EF4444; }
        .a3d-pctrl.neutron button { background: #64748B; }
        .a3d-pctrl span { min-width: 44px; text-align: center; font-weight: 700; font-size: 12px; }
  
        /* Detail Page 3D Interactive Atom Lab */
        .dd-atom-box {
          background: radial-gradient(120% 90% at 50% 25%, #122842 0%, #07101D 80%);
          border-radius: var(--r-xl, 22px);
          padding: 14px;
          margin-bottom: 16px;
          border: 1px solid rgba(56,189,248,0.22);
          color: #F8FAFC;
        }
        .dd-atom-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
        .dd-atom-head h3 { font-size: 15px; font-weight: 700; color: #F8FAFC; margin: 0; }
        .dd-atom-badge {
          font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 99px;
          background: rgba(56,189,248,0.2); color: #7DD3FC;
        }
        .dd-atom-canvas-wrap {
          position: relative; width: 100%; height: 270px; border-radius: 14px;
          overflow: hidden; touch-action: none; cursor: grab;
        }
        .dd-atom-canvas-wrap:active { cursor: grabbing; }
        .dd-atom-canvas-wrap canvas { width: 100% !important; height: 100% !important; display: block; }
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
          font-size: 13px; line-height: 1.5; color: #E2E8F0;
        }
        .dd-lab-controls {
          display: flex; gap: 8px; align-items: center; justify-content: space-between;
          flex-wrap: wrap; margin-top: 10px; padding-top: 10px;
          border-top: 1px solid rgba(255,255,255,0.12);
        }
        .dd-lab-reset {
          border: 1px solid rgba(255,255,255,0.2); border-radius: 8px;
          background: transparent; color: #CBD5E1; padding: 6px 10px; font-size: 11.5px; font-weight: 650; cursor: pointer;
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
            <span id="a3d-p-val">26p</span>
            <button type="button" id="a3d-p-inc">+</button>
          </div>
          <div class="a3d-pctrl neutron">
            <button type="button" id="a3d-n-dec">-</button>
            <span id="a3d-n-val">30n</span>
            <button type="button" id="a3d-n-inc">+</button>
          </div>
          <button type="button" class="dd-lab-reset" id="a3d-ar-reset">Reset</button>
        </div>
        <div class="a3d-callout" id="a3d-ar-callout"></div>
      `;
      // Prevent touch drag on the HUD from spinning the AR model behind it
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
  
      // Wire AR HUD events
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
  
    // ── 7. Live AR Atom State & Controls ──────────────────────────────────────
    let arAtomView = 'atom'; // 'atom' | 'real'
    let arAtomMode = 'all';  // 'all' | 'Z' | 'A' | 'shells'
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
      if (typeof arMode !== 'undefined' && arMode === 'markerless') return;
  
      const targetKey = KEY_BY_NUMBER[arCurProtons] || arBaseSym;
      const el = ELEMENTS[targetKey] || ELEMENTS[arBaseSym];
  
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
          '; radius: 0.85'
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
  
      document.getElementById('a3d-p-val').textContent = arCurProtons + 'p';
      document.getElementById('a3d-n-val').textContent = arCurNeutrons + 'n';
      document.getElementById('a3d-ar-reset').textContent = at('resetLab');
      document.getElementById('a3d-ar-callout').textContent = buildCalloutText(arBaseSym, arCurProtons, arCurNeutrons, arAtomMode);
  
      // Keep bottom card synced when user mutates protons/neutrons in AR
      const dispSym = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[targetKey]) || targetKey;
      const symEl = document.getElementById('info-symbol');
      const nameEl = document.getElementById('info-name');
      const numEl = document.getElementById('info-number');
      const massEl = document.getElementById('info-mass');
      if (symEl) symEl.textContent = dispSym;
      if (nameEl && el) nameEl.textContent = getElementName(el) + (arCurProtons + arCurNeutrons !== parseMassNumber(el) ? ' (' + at('isotopeBadge') + ')' : '');
      if (numEl) numEl.textContent = String(arCurProtons);
      if (massEl) massEl.textContent = (arCurProtons + arCurNeutrons) + ' u';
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
  
    // ── 8. Manual Element Picker (OCR Fallback in Scanner) ────────────────────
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
        // Put high-value demo elements first, then all remaining in atomic number order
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
  
    // ── 9. Interactive 3D Atom Lab Inside Discovery Detail Page ───────────────
    let detailViewer = null;
  
    function destroyDetailViewer() {
      if (!detailViewer) return;
      if (detailViewer.rafId) cancelAnimationFrame(detailViewer.rafId);
      if (detailViewer.onResize) window.removeEventListener('resize', detailViewer.onResize);
      if (detailViewer.renderer) {
        try { detailViewer.renderer.dispose(); } catch (e) {}
      }
      detailViewer = null;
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
            <canvas id="dd-atom-canvas"></canvas>
          </div>
          <div class="dd-atom-legend">
            <span><i style="background:#EF4444"></i>${at('protons')}</span>
            <span><i style="background:#94A3B8"></i>${at('neutrons')}</span>
            <span><i style="background:#38BDF8"></i>${at('electrons')}</span>
            <span><i style="background:#FBBF24"></i>Valence</span>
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
      camera.position.set(0, 0.2, 2.75);
  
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
      let targetCamZ = 2.75;
  
      function rebuild() {
        if (atomRoot) pivot.remove(atomRoot);
        const targetKey = KEY_BY_NUMBER[state.protons] || state.baseSym;
        const curEl = ELEMENTS[targetKey] || el;
        const shells = parseShells(curEl);
        atomRoot = buildBohrAtomGroup(THREE, {
          protons: state.protons,
          neutrons: state.neutrons,
          shells: shells,
          mode: state.mode,
          targetRadius: 0.92
        });
        pivot.add(atomRoot);
  
        // Zoom closer to nucleus for Z / A teaching modes
        targetCamZ = (state.mode === 'Z' || state.mode === 'A') ? 2.15 : 2.75;
  
        const dispSym = (typeof SYMBOL_BY_UPPER !== 'undefined' && SYMBOL_BY_UPPER[targetKey]) || targetKey;
        const massNum = state.protons + state.neutrons;
        document.getElementById('dd-lab-badge').textContent = dispSym + ' · Z=' + state.protons + ' · A=' + massNum;
        document.getElementById('dd-p-val').textContent = state.protons + 'p';
        document.getElementById('dd-n-val').textContent = state.neutrons + 'n';
        document.getElementById('dd-atom-callout').textContent = buildCalloutText(state.baseSym, state.protons, state.neutrons, state.mode);
  
        document.querySelectorAll('#dd-atom-modes button').forEach(btn => {
          const m = btn.dataset.mode;
          btn.className = '';
          if (m === state.mode) {
            btn.className = m === 'Z' ? 'z-active' : (m === 'A' ? 'a-active' : (m === 'shells' ? 's-active' : 'active'));
          }
        });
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
  
      // Smooth pointer drag rotation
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
      document.getElementById('dd-lab-reset').onclick = () => {
        state.protons = el.number;
        state.neutrons = Math.max(0, parseMassNumber(el) - el.number);
        state.mode = 'all';
        pivot.rotation.set(0, 0, 0);
        rebuild();
      };
  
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
  
      detailViewer = { renderer, rafId: null, onResize: resize };
      window.addEventListener('resize', resize);
      detailViewer.rafId = requestAnimationFrame(loop);
    }
  
    // ── 10. Non-Destructive Hooks Into Original index (6).html Functions ──────
    function installHooks() {
      injectStylesAndDOM();
  
      // Hook 1: showElement -> display 3D Bohr Atom + interactive teaching HUD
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
  
      // Hook 2: hideElement & dismissScanResult -> clean up HUD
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
  
      // Hook 3: showFusionResult -> hide Atom HUD & use 3D Molecule for missing GLBs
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
  
      // Hook 4: openDiscoveryDetail & closeDiscoveryDetail -> mount interactive 3D Atom Lab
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
  
      // Hook 5: Periodic Table Grid -> allow tapping ANY of the 118 elements (Explore Mode)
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
  
      // Hook 6: startMarkerlessPlacement -> allow placing ANY of the 118 procedural 3D atoms on a desk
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
            '; radius: 0.14'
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
  
      // Hook 7: Language switcher -> keep new labels synced
      if (typeof window.applyLanguage === 'function') {
        const _origApplyLang = window.applyLanguage;
        window.applyLanguage = function () {
          _origApplyLang.apply(this, arguments);
          refreshArHudUI();
          const hint = document.getElementById('pt-hint');
          if (hint) hint.textContent = at('ptHintOpen');
        };
      }
  
      // Refresh grid if already rendered
      if (typeof buildPeriodicGrid === 'function') buildPeriodicGrid();
    }
  
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', installHooks);
    } else {
      installHooks();
    }
  })();