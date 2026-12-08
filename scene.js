import * as THREE from './vendor/three.module.js';

const stage = document.querySelector('#equipment-model');

if (stage) {
  try {
    mountEquipment(stage);
  } catch (error) {
    console.info('Для этого устройства оставлено фото вытяжки.', error);
  }
}

function mountEquipment(container) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 2, -2, 0.1, 40);
  camera.position.set(3.7, 2.55, 7.4);
  camera.lookAt(0, 0.23, 0);

  const reflection = new THREE.Scene();
  reflection.background = new THREE.Color(0x8c9dab);
  const lightCard = (size, color, position) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    reflection.add(mesh);
  };
  lightCard([8, 3], 0xf8fcff, [1.4, 5, 3]);
  lightCard([6, 2], 0xd9eaff, [-4, 2, 2]);
  lightCard([4, 6], 0xf9fcff, [6, 1, -3]);
  lightCard([15, 15], 0x637b95, [0, -6, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(reflection, 0.045);
  scene.environment = environment.texture;
  scene.environmentIntensity = 1.05;
  pmrem.dispose();
  for (const card of reflection.children) {
    card.geometry.dispose();
    card.material.dispose();
  }

  scene.add(new THREE.HemisphereLight(0xebf6ff, 0x304966, 1.55));
  const key = new THREE.DirectionalLight(0xfcfdff, 2.2);
  key.position.set(-2.2, 4.7, 4.6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc6ff, 1.65);
  rim.position.set(2.5, 1.8, -4);
  scene.add(rim);

  const hood = new THREE.Group();
  hood.rotation.y = -0.22;
  scene.add(hood);

  const materialsByPart = new Map();
  function steel(part, color, roughness = 0.31, metalness = 0.78) {
    const material = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    if (part) {
      if (!materialsByPart.has(part)) materialsByPart.set(part, []);
      materialsByPart.get(part).push({ material, base: new THREE.Color(color) });
    }
    return material;
  }

  function component(geometry, material, position) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    hood.add(mesh);
    return mesh;
  }
  const box = (size, material, position) => component(new THREE.BoxGeometry(...size), material, position);
  const ring = (radius, tube, material, position) =>
    component(new THREE.TorusGeometry(radius, tube, 10, 48), material, position);

  const shellPart = 'Вытяжной зонт';
  const filterPart = 'Жировые фильтры';
  const ductPart = 'Воздуховод';
  const fanPart = 'Вытяжной вентилятор';

  const shell = steel(shellPart, 0xa2b4c6);
  const brightSteel = steel(shellPart, 0xd3dde6, 0.24);
  const edge = steel(shellPart, 0x667e94, 0.39);
  const seam = steel(null, 0x364b62, 0.42, 0.45);
  const rivet = steel(null, 0xd3dce6, 0.28);
  const recess = steel(filterPart, 0x2d455b, 0.56, 0.4);
  const filterSteel = steel(filterPart, 0x9aacbf, 0.38, 0.76);
  const filterEdge = steel(filterPart, 0xc3cfda, 0.4);
  const ductSteel = steel(ductPart, 0xa8becd, 0.31);
  const ductSeam = steel(ductPart, 0xc6d4df, 0.25);
  const fanHousing = steel(fanPart, 0x758fa5, 0.32);
  const fanHub = steel(fanPart, 0xb5c6d5, 0.25);
  const fanInterior = steel(fanPart, 0x21384e, 0.42, 0.35);

  const low = [[-1.94, -0.25, 0.91], [1.94, -0.25, 0.91], [1.94, -0.25, -0.88], [-1.94, -0.25, -0.88]];
  const high = [[-1.72, 0.53, 0.24], [1.72, 0.53, 0.24], [1.72, 0.53, -0.76], [-1.72, 0.53, -0.76]];
  function panel(vertices, material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices.flat(), 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    geometry.computeVertexNormals();
    component(geometry, material, [0, 0, 0]);
  }
  for (let side = 0; side < 4; side += 1) {
    const next = (side + 1) % 4;
    panel([low[side], low[next], high[next], high[side]], side === 0 ? brightSteel : shell);
  }
  panel(high, shell);
  box([3.95, 0.11, 1.85], brightSteel, [0, -0.275, 0.015]);
  box([3.88, 0.045, 1.79], edge, [0, -0.35, 0.015]);
  box([3.79, 0.16, 0.028], edge, [0, -0.421, 0.76]);
  box([3.75, 0.12, 1.48], recess, [0, -0.436, -0.015]);
  box([3.83, 0.014, 0.023], seam, [0, -0.328, 0.944]);

  for (let index = 0; index < 6; index += 1) {
    const x = (index - 2.5) * 0.586;
    box([0.55, 0.035, 1.22], filterEdge, [x, -0.5, -0.025]);
    box([0.5, 0.025, 1.13], recess, [x, -0.524, -0.025]);
    const front = box([0.54, 0.13, 0.035], filterSteel, [x, -0.383, 0.778]);
    front.rotation.x = -0.14;
    for (let louver = 0; louver < 5; louver += 1) {
      const baffle = box([0.465, 0.038, 0.055], filterSteel, [x, -0.535, -0.475 + louver * 0.225]);
      baffle.rotation.x = -0.17;
    }
  }

  for (const x of [-1.74, 1.74]) {
    for (const z of [-0.71, 0.69]) {
      component(new THREE.SphereGeometry(0.026, 10, 6), rivet, [x, -0.213, z]);
    }
  }

  box([1.37, 0.12, 0.92], ductSeam, [-0.29, 0.585, -0.32]);
  box([1.22, 0.51, 0.76], ductSteel, [-0.29, 0.85, -0.32]);
  box([1.26, 0.065, 0.8], ductSeam, [-0.29, 1.09, -0.32]);
  const ductY = 1.17;
  const pipe = component(new THREE.CylinderGeometry(0.285, 0.285, 1.14, 40), ductSteel, [-0.06, ductY, -0.32]);
  pipe.rotation.z = Math.PI / 2;
  for (const x of [-0.54, 0.34]) {
    const coupling = component(new THREE.CylinderGeometry(0.306, 0.306, 0.05, 40), ductSeam, [x, ductY, -0.32]);
    coupling.rotation.z = Math.PI / 2;
  }

  box([0.85, 0.85, 0.63], fanHousing, [0.93, 1.16, -0.32]);
  box([0.91, 0.91, 0.058], fanHub, [0.93, 1.16, 0.012]);
  const aperture = component(new THREE.CylinderGeometry(0.363, 0.363, 0.035, 48), fanInterior, [0.93, 1.16, 0.045]);
  aperture.rotation.x = Math.PI / 2;
  ring(0.366, 0.026, fanHub, [0.93, 1.16, 0.067]);
  const blade = new THREE.Shape();
  blade.moveTo(0.04, 0);
  blade.quadraticCurveTo(0.13, 0.17, 0.27, 0.17);
  blade.quadraticCurveTo(0.35, 0.10, 0.21, 0.045);
  blade.quadraticCurveTo(0.12, -0.01, 0.04, 0);
  for (let bladeIndex = 0; bladeIndex < 7; bladeIndex += 1) {
    const fin = component(new THREE.ShapeGeometry(blade, 9), fanHub, [0.93, 1.16, 0.077]);
    fin.rotation.z = (bladeIndex / 7) * Math.PI * 2;
  }
  const axle = component(new THREE.CylinderGeometry(0.082, 0.082, 0.045, 24), fanHub, [0.93, 1.16, 0.089]);
  axle.rotation.x = Math.PI / 2;
  for (const x of [0.55, 1.31]) {
    for (const y of [0.78, 1.54]) {
      component(new THREE.SphereGeometry(0.019, 8, 5), rivet, [x, y, 0.052]);
    }
  }

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 192;
  shadowCanvas.height = 192;
  const shadowContext = shadowCanvas.getContext('2d');
  if (shadowContext) {
    const gradient = shadowContext.createRadialGradient(96, 96, 2, 96, 96, 96);
    gradient.addColorStop(0, 'rgba(25, 61, 93, .22)');
    gradient.addColorStop(0.53, 'rgba(25, 61, 93, .15)');
    gradient.addColorStop(1, 'rgba(25, 61, 93, 0)');
    shadowContext.fillStyle = gradient;
    shadowContext.fillRect(0, 0, 192, 192);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.35, 2.7), new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false,
    }));
    shadow.position.y = -0.82;
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
  }

  const view = renderer.domElement;
  view.setAttribute('aria-hidden', 'true');
  Object.assign(view.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', touchAction: 'pan-y', cursor: 'grab' });
  container.append(view);

  function render() {
    renderer.render(scene, camera);
  }

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = width / height;
    const frameHeight = Math.max(3.38, 4.9 / ratio);
    camera.left = -frameHeight * ratio / 2;
    camera.right = frameHeight * ratio / 2;
    camera.top = frameHeight / 2;
    camera.bottom = -frameHeight / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
    container.dataset.ready = 'true';
  }

  const controls = Array.from(document.querySelectorAll('input[name="scope"]'));
  const blue = new THREE.Color(0x3686ec);
  function showSelectedParts() {
    const selected = new Set(controls.filter(control => control.checked).map(control => control.value));
    for (const [part, materials] of materialsByPart) {
      for (const { material, base } of materials) {
        material.color.copy(base);
        if (selected.has(part)) material.color.lerp(blue, 0.65);
      }
    }
    render();
  }
  for (const control of controls) control.addEventListener('change', showSelectedParts);
  document.querySelector('#fill-example')?.addEventListener('click', () => requestAnimationFrame(showSelectedParts));
  document.querySelector('#start-over')?.addEventListener('click', () => requestAnimationFrame(showSelectedParts));

  function turn(amount) {
    hood.rotation.y += amount;
    render();
  }
  document.querySelector('#rotate-model-left')?.addEventListener('click', () => turn(-Math.PI / 9));
  document.querySelector('#rotate-model-right')?.addEventListener('click', () => turn(Math.PI / 9));

  let drag;
  view.addEventListener('pointerdown', event => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, rotating: false };
  });
  view.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    if (!drag.rotating && Math.abs(dx) < 6) return;
    if (!drag.rotating && Math.abs(event.clientY - drag.y) > Math.abs(dx)) {
      drag = undefined;
      return;
    }
    if (!drag.rotating) {
      drag.rotating = true;
      view.setPointerCapture(event.pointerId);
      view.style.cursor = 'grabbing';
    }
    drag.x = event.clientX;
    turn(dx * 0.009);
  });
  const stop = event => {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    view.style.cursor = 'grab';
  };
  view.addEventListener('pointerup', stop);
  view.addEventListener('pointercancel', stop);
  view.addEventListener('lostpointercapture', stop);

  view.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    delete container.dataset.ready;
    view.hidden = true;
  });
  view.addEventListener('webglcontextrestored', () => {
    view.hidden = false;
    resize();
  });

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(container);
  else window.addEventListener('resize', resize);
  resize();
}
