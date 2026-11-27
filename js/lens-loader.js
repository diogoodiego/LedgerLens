// Loader da landing: lente em outline (faces na cor --surface-panel, linhas em Dark/400).
// O diafragma alterna media/aberta 2x, abre por completo e a pagina aparece pelo furo da iris.
// Script classico (nao module): o Chrome bloqueia <script type="module"> local em file://; o import() dinamico do CDN funciona.
(() => {
const el = document.getElementById('lensLoader');
let finished = false;
const done = () => {
  if (finished) return;
  finished = true;
  el?.remove();
  document.documentElement.classList.remove('overflow-hidden');
  window.dispatchEvent(new Event('lens-loader:done'));
};

// three.js vem do CDN: se nao chegar em 1,5s, a pagina aparece sem a animacao
const giveUp = setTimeout(done, 1500);

if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) done();
else run().catch((err) => { console.error(err); done(); });

async function run() {
  const [THREE, { LineSegments2 }, { LineSegmentsGeometry }, { LineMaterial }] = await Promise.all([
    import('three'),
    import('three/addons/lines/LineSegments2.js'),
    import('three/addons/lines/LineSegmentsGeometry.js'),
    import('three/addons/lines/LineMaterial.js'),
  ]);
  if (finished) return;
  clearTimeout(giveUp);

  document.documentElement.classList.add('overflow-hidden');
  const css = getComputedStyle(document.documentElement);
  const panel = new THREE.Color(css.getPropertyValue('--surface-panel').trim());
  // linhas Dark/400 no light; no dark o Dark/400 some sobre o painel, entao usa Light/400
  const inkVar = document.documentElement.classList.contains('dark') ? '--color-light-400' : '--color-dark-400';
  const ink = new THREE.Color(`rgb(${css.getPropertyValue(inkVar).trim().split(/\s+/).join(',')})`);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(panel);
  el.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 100);

  const face = new THREE.MeshBasicMaterial({ color: panel, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const lineMat = new LineMaterial({ color: ink, linewidth: 1.5 });
  const segs = []; // segmentos estaticos [x,y,z,x,y,z,...]
  const SEG = 96;
  const circle = (r, z) => {
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2, b = ((i + 1) / SEG) * Math.PI * 2;
      segs.push(r * Math.cos(a), r * Math.sin(a), z, r * Math.cos(b), r * Math.sin(b), z);
    }
  };
  const ribs = (r, z0, z1, n) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      segs.push(r * Math.cos(a), r * Math.sin(a), z0, r * Math.cos(a), r * Math.sin(a), z1);
    }
  };
  // tubos ao longo de z (frente em z=0); a silhueta lateral e recalculada por quadro a partir da camera
  const tubes = [];
  const tube = (r, z0, z1, { hole } = {}) => {
    const len = z0 - z1;
    const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, SEG, 1, true), face);
    side.rotation.x = Math.PI / 2;
    side.position.z = (z0 + z1) / 2;
    scene.add(side);
    const cap = (z, inner) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(inner, r, SEG), face);
      m.position.z = z;
      scene.add(m);
    };
    cap(z0, hole ?? 0);
    cap(z1, 0);
    circle(r, z0);
    circle(r, z1);
    tubes.push({ r, z0, z1 });
  };

  // geometria (unidades: raio do furo frontal = 1)
  const IRIS_Z = -0.34, HOLE = 1;
  tube(1.25, 0, -0.38, { hole: HOLE });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(HOLE, HOLE, -IRIS_Z, SEG, 1, true), face);
  wall.rotation.x = Math.PI / 2;
  wall.position.z = IRIS_Z / 2;
  scene.add(wall);
  circle(HOLE, 0);
  circle(1.252, -0.1); // rosca do filtro
  circle(0.96, -0.04); // borda do elemento frontal
  tube(1.38, -0.42, -1.25); // anel de foco
  ribs(1.384, -0.5, -1.17, 72);
  tube(1.3, -1.25, -1.45); // escala de distancia
  tube(1.22, -1.45, -1.95); // barril
  tube(1.3, -1.95, -2.35); // anel de abertura
  ribs(1.304, -2.02, -2.28, 36);
  tube(1.1, -2.35, -2.55); // baioneta
  tube(0.95, -2.55, -2.65);
  circle(0.72, -1.2); // elementos traseiros, vistos pelo furo
  circle(0.55, -1.7);

  const staticGeo = new LineSegmentsGeometry().setPositions(segs);
  scene.add(new LineSegments2(staticGeo, lineMat));

  const silGeo = new LineSegmentsGeometry();
  const sil = new LineSegments2(silGeo, lineMat);
  scene.add(sil);

  // iris: disco opaco com furo poligonal de N laminas; as arestas se estendem ate a borda (catavento)
  const N = 9, R = HOLE * 0.999;
  const irisMesh = new THREE.Mesh(new THREE.BufferGeometry(), face);
  irisMesh.position.z = IRIS_Z;
  scene.add(irisMesh);
  const irisGeo = new LineSegmentsGeometry();
  const irisLines = new LineSegments2(irisGeo, lineMat);
  scene.add(irisLines);

  const setIris = (r) => {
    const rv = r / Math.cos(Math.PI / N);
    const open = rv >= R;
    irisMesh.visible = irisLines.visible = !open;
    if (open) return;
    const twist = (1 - r) * 1.6;
    const V = Array.from({ length: N }, (_, i) => {
      const a = twist + (i / N) * Math.PI * 2;
      return new THREE.Vector2(rv * Math.cos(a), rv * Math.sin(a));
    });
    const shape = new THREE.Shape().absarc(0, 0, HOLE, 0, Math.PI * 2, false);
    shape.holes.push(new THREE.Path(V));
    irisMesh.geometry.dispose();
    irisMesh.geometry = new THREE.ShapeGeometry(shape, 48);
    const p = [];
    for (let i = 0; i < N; i++) {
      const a = V[i], b = V[(i + 1) % N];
      const d = b.clone().sub(a).normalize();
      // estende a aresta alem do vertice b ate |b + t d| = R
      const bd = b.dot(d), t = -bd + Math.sqrt(bd * bd - b.lengthSq() + R * R);
      const e = b.clone().addScaledVector(d, t);
      p.push(a.x, a.y, IRIS_Z, b.x, b.y, IRIS_Z, b.x, b.y, IRIS_Z, e.x, e.y, IRIS_Z);
    }
    irisGeo.setPositions(p);
  };

  const updateSilhouettes = () => {
    const c = camera.position, rho = Math.hypot(c.x, c.y), al = Math.atan2(c.y, c.x);
    const p = [];
    for (const { r, z0, z1 } of tubes) {
      if (rho <= r) continue; // camera "dentro" do eixo: so os circulos formam o contorno
      const da = Math.acos(r / rho);
      for (const a of [al + da, al - da]) p.push(r * Math.cos(a), r * Math.sin(a), z0, r * Math.cos(a), r * Math.sin(a), z1);
    }
    sil.visible = p.length > 0;
    if (p.length) silGeo.setPositions(p);
  };

  let fit = 1;
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    lineMat.resolution.set(w, h);
    fit = Math.max(1, 1.1 / camera.aspect); // no retrato afasta a camera para a lente caber na largura
  };
  resize();
  addEventListener('resize', resize);

  // linha do tempo (s): fechada -> media -> aberta -> media -> aberta -> totalmente aberta -> revelar
  const CLOSED = 0.08, MID = 0.32, OPEN = 0.72, FULL = 1;
  // um so ciclo media -> aberta (o segundo ficaria tremido a esta velocidade)
  const keys = [[0, CLOSED], [0.35, CLOSED], [0.85, MID], [1.35, OPEN], [1.55, OPEN], [2.1, FULL]];
  const REVEAL_AT = 2.1, END = 2.9;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const aperture = (t) => {
    for (let i = 1; i < keys.length; i++) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      if (t <= t1) return v0 + (v1 - v0) * ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    }
    return FULL;
  };
  const from = new THREE.Vector3(2.8, 1.5, 4.6), to = new THREE.Vector3(0, 0, 5.4);
  const lookFrom = new THREE.Vector3(0, 0, -1.1), lookTo = new THREE.Vector3(0, 0, IRIS_Z);
  const look = new THREE.Vector3(), rim = new THREE.Vector3();

  const t0 = performance.now();
  renderer.setAnimationLoop(() => {
    const t = ((performance.now() - t0) / 1000) * 3; // linha do tempo em 3x: END 2.9 -> ~0,97s
    const k = ease(Math.min(1, t / REVEAL_AT));
    camera.position.lerpVectors(from, to, k).multiplyScalar(fit);
    look.lerpVectors(lookFrom, lookTo, k);
    if (t > REVEAL_AT) {
      // atravessa a lente; o furo da mascara acompanha a borda da iris projetada
      const q = ease(Math.min(1, (t - REVEAL_AT) / (END - REVEAL_AT)));
      camera.position.z = THREE.MathUtils.lerp(to.z * fit, 0.3, q);
      camera.updateMatrixWorld();
      rim.set(HOLE, 0, IRIS_Z).project(camera);
      const hole = Math.max(0, rim.x) * innerWidth / 2;
      el.style.setProperty('--hole', `${hole}px`);
      el.classList.add('lens-reveal');
    }
    camera.lookAt(look);
    setIris(aperture(t));
    updateSilhouettes();
    renderer.render(scene, camera);
    if (t >= END) {
      renderer.setAnimationLoop(null);
      removeEventListener('resize', resize);
      renderer.dispose();
      done();
    }
  });
}
})();
