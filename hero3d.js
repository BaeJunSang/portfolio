// 히어로 3D: 와이어프레임(기획) → 완성 오브젝트.
// main.js가 만든 #hero-stage(이미지 wipe) 위에 캔버스를 얹는다.
// 모듈 로드나 WebGL이 실패하면 이미지 wipe가 그대로 남는다.
// 스윕 위치는 #hero-stage의 CSS 변수 --pos(0–100, 100 = 전부 기획)를 매 프레임 읽는다.
// 드래그·키보드·스크롤·힌트는 main.js의 initWipe가 담당한다.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// 인터랙티브 키트: 부품마다 완성용(solid)과 기획용 와이어프레임(sketch) 지오메트리
const KIT = [
  { // 화면 패널
    solid: new RoundedBoxGeometry(2.4, 1.5, 0.16, 4, 0.08),
    sketch: new THREE.BoxGeometry(2.4, 1.5, 0.16, 6, 4, 1),
    color: "#16161a", pos: [-0.2, 0.25, 0], rot: [0, 0, 0],
  },
  { // 버튼
    solid: new THREE.CylinderGeometry(0.32, 0.32, 0.18, 48),
    sketch: new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16, 1),
    color: "#2f4bff", pos: [-1.55, -0.95, 0.35], rot: [Math.PI / 2, 0, 0],
  },
  { // 구
    solid: new THREE.SphereGeometry(0.45, 48, 32),
    sketch: new THREE.SphereGeometry(0.45, 14, 10),
    color: "#ff6b4a", pos: [1.45, -0.8, 0.45], rot: [0, 0, 0],
  },
  { // 링
    solid: new THREE.TorusGeometry(0.5, 0.12, 32, 96),
    sketch: new THREE.TorusGeometry(0.5, 0.12, 8, 24),
    color: "#d9d4c7", pos: [1.35, 1.1, -0.3], rot: [0.6, 0.4, 0],
  },
];

const stage = document.getElementById("hero-stage");
const canvas = document.createElement("canvas");
const gl = stage && canvas.getContext("webgl2");
if (gl) {
  try { mount(); }
  catch (err) { console.error("hero3d: 3D 초기화 실패, 이미지 wipe 유지", err); }
}

function mount() {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  canvas.setAttribute("aria-hidden", "true");

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0, 6);

  // 완성 쪽(x >= c)과 기획 쪽(x <= c)을 나누는 두 평면. c는 매 프레임 setSweep이 갱신한다
  const finalClip = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  const sketchClip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const lineMat = new THREE.LineBasicMaterial({ color: "#3a3a3a", transparent: true, opacity: 0.7, clippingPlanes: [sketchClip] });

  const kit = new THREE.Group();
  for (const part of KIT) {
    const mat = new THREE.MeshPhysicalMaterial({ color: part.color, roughness: 0.35, clearcoat: 0.6, clippingPlanes: [finalClip] });
    const mesh = new THREE.Mesh(part.solid, mat);
    const lines = new THREE.LineSegments(new THREE.WireframeGeometry(part.sketch), lineMat);
    for (const o of [mesh, lines]) {
      o.position.set(...part.pos);
      o.rotation.set(...part.rot);
      kit.add(o);
    }
  }
  scene.add(kit);

  // --pos(화면 가로 %)를 z=0 평면의 월드 x로 바꿔 스윕 경계를 핸들 위치와 맞춘다
  const setSweep = pos => {
    const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    const c = (pos / 100 * 2 - 1) * halfW;
    // 두 평면 모두 카메라 눈(0,0,d)과 z=0의 선 x=c를 지난다: 어떤 깊이에서도 경계가 핸들과 정렬
    const d = camera.position.z, L = Math.hypot(d, c);
    finalClip.normal.set(d, 0, c).divideScalar(L);    // z=0에서 x > c 쪽(오른쪽)만 보임
    finalClip.constant = -c * d / L;
    sketchClip.normal.set(-d, 0, -c).divideScalar(L); // z=0에서 x < c 쪽(왼쪽)만 보임
    sketchClip.constant = c * d / L;
  };
  const readPos = () => {
    const v = parseFloat(getComputedStyle(stage).getPropertyValue("--pos"));
    return Number.isNaN(v) ? 100 : v;
  };
  const draw = () => {
    setSweep(reduce ? 50 : readPos());
    renderer.render(scene, camera);
  };
  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  stage.prepend(canvas);
  stage.classList.add("wipe--3d");
  if (reduce) return;

  const tilt = { x: 0, y: 0 };
  addEventListener("pointermove", e => {
    tilt.x = e.clientX / innerWidth - 0.5;
    tilt.y = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const clock = new THREE.Clock();
  const frame = () => {
    const t = clock.getElapsedTime();
    kit.rotation.y += (Math.sin(t * 0.4) * 0.35 + tilt.x * 0.6 - kit.rotation.y) * 0.05;
    kit.rotation.x += (tilt.y * 0.3 - kit.rotation.x) * 0.05;
    kit.position.y = Math.sin(t * 0.8) * 0.06;
    draw();
  };
  // 히어로가 보일 때만 렌더 루프를 돌린다
  new IntersectionObserver(entries => renderer.setAnimationLoop(entries.at(-1).isIntersecting ? frame : null)).observe(stage);
}
