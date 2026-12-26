import * as THREE from 'three';
import type { Entry, Frame } from './types';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

function clear(group: THREE.Group) {
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    (m.material as THREE.Material | undefined)?.dispose();
  });
  group.removeFromParent();
}

export function createStage(container: HTMLElement, onReadout: (text: string) => void, list: Entry[]) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0b1026');
  scene.add(new THREE.HemisphereLight('#dfe8ff', '#2a2240', 2));
  const sun = new THREE.DirectionalLight('#fff2dd', 1.5);
  sun.position.set(4, 8, 6);
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;

  let group: THREE.Group | undefined;
  let frame: Frame | undefined;
  let value = 0;
  let time = 0;

  function home() {
    const d = 11 * Math.max(1, 0.95 / camera.aspect);
    camera.position.set(0.25, 0.28, 0.92).normalize().multiplyScalar(d);
    controls.target.set(0, 0, 0);
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    home();
  }
  window.addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  let shown = '';
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    if (frame) {
      const text = frame(time, value, dt);
      if (text !== shown) onReadout((shown = text));
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    show(i: number) {
      if (group) clear(group);
      group = new THREE.Group();
      scene.add(group);
      value = list[i].slider.value;
      frame = list[i].build(group);
      time = 0;
      home();
    },
    set: (v: number) => {
      value = v;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      if (group) clear(group);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
