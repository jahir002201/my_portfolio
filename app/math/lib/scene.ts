import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TREES, makeStar } from './trees';

const RING = 26;

export function createForest(container: HTMLElement, onPick: (i: number) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b1026');
  scene.fog = new THREE.Fog('#0b1026', 40, 120);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 600);
  camera.position.set(0, 40, 62);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 6;
  controls.maxDistance = 260;
  controls.maxPolarAngle = Math.PI * 0.52;

  scene.add(new THREE.HemisphereLight('#cfe0ff', '#2a2240', 1.6));
  const sun = new THREE.DirectionalLight('#fff2dd', 1.8);
  sun.position.set(10, 25, 18);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(150, 64),
    new THREE.MeshStandardMaterial({ color: '#2b3563', roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.72;
  scene.add(ground);

  // falling snow
  const N = 1500;
  const snowPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    snowPos.set([(Math.random() - 0.5) * 90, Math.random() * 30, (Math.random() - 0.5) * 90], i * 3);
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#fff', size: 0.09, transparent: true, opacity: 0.8 })));

  const slots = TREES.map((tree, i) => {
    const a = (i / TREES.length) * Math.PI * 2;
    const slot = new THREE.Group();
    slot.position.set(Math.sin(a) * RING, 0, Math.cos(a) * RING);
    slot.rotation.y = a; // front faces outwards
    slot.userData.index = i;
    scene.add(slot);
    return slot;
  });

  // build one tree per frame so the page stays responsive
  const updaters: ((time: number) => void)[] = [];
  let built = 0;
  function buildNext() {
    if (built >= TREES.length) return;
    const { build } = TREES[built];
    const { group, update } = build();
    const star = makeStar();
    star.position.y = new THREE.Box3().setFromObject(group).max.y + 0.3; // sit on the treetop
    group.add(star);
    slots[built].add(group);
    if (update) updaters[built] = update;
    built++;
  }

  let focused = -1;
  let flying = true;
  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();

  function focus(i: number) {
    focused = i;
    flying = true;
    const portrait = camera.aspect < 1;
    if (i < 0) {
      const d = Math.max(1, 1.45 / camera.aspect); // pull back until the ring fits
      goalPos.set(0, 40 * d, 62 * d);
      goalTarget.set(0, 0, 4);
    } else {
      const p = slots[i].position;
      const dist = portrait ? Math.min(9 / camera.aspect, 22) : 12;
      const out = p.clone().setY(0).normalize();
      goalPos.copy(p).addScaledVector(out, dist).setY(5.5);
      goalTarget.copy(p).setY(2.1);
    }
  }
  controls.addEventListener('start', () => (flying = false));

  // tap (not drag) to pick a tree
  const ray = new THREE.Raycaster();
  let down: [number, number] | null = null;
  const onDown = (e: PointerEvent) => (down = [e.clientX, e.clientY]);
  const onUp = (e: PointerEvent) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1),
      camera
    );
    // test a cylinder around each tree: easier to hit than thin lines
    const hit = new THREE.Vector3();
    let best = -1;
    let bestDist = Infinity;
    slots.forEach((s, i) => {
      const box = new THREE.Box3().setFromCenterAndSize(s.position.clone().setY(2), new THREE.Vector3(4.5, 5, 4.5));
      if (ray.ray.intersectBox(box, hit) && hit.distanceTo(camera.position) < bestDist) {
        best = i;
        bestDist = hit.distanceTo(camera.position);
      }
    });
    if (best >= 0) onPick(best);
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    focus(focused);
  }
  window.addEventListener('resize', resize);
  resize();
  camera.position.copy(goalPos);

  const clock = new THREE.Clock();
  let time = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    buildNext();
    updaters.forEach((u) => u && u(time));

    for (let i = 0; i < N; i++) {
      snowPos[i * 3 + 1] -= dt * (0.6 + (i % 5) * 0.12);
      if (snowPos[i * 3 + 1] < -0.7) snowPos[i * 3 + 1] = 30;
    }
    snowGeo.attributes.position.needsUpdate = true;

    if (flying) {
      const k = 1 - Math.exp(-dt * 3);
      camera.position.lerp(goalPos, k);
      controls.target.lerp(goalTarget, k);
      if (camera.position.distanceTo(goalPos) < 0.05) flying = false;
    }
    controls.update();
    const view = camera.position.distanceTo(controls.target);
    ;(scene.fog as THREE.Fog).near = view * 0.8;
    (scene.fog as THREE.Fog).far = view + 90;
    renderer.render(scene, camera);
  });

  return {
    focus,
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (m.material as THREE.Material | undefined)?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
