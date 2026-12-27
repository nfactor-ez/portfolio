import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function HeroSculpture({ diving = false, onDive }) {
  const hostRef = useRef(null);
  const divingRef = useRef(diving);
  const onDiveRef = useRef(onDive);

  useEffect(() => {
    divingRef.current = diving;
    onDiveRef.current = onDive;
  }, [diving, onDive]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const isDiving = () => host.parentElement?.classList.contains('studio-scene-diving') ?? divingRef.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      host.classList.add('sculpture-fallback');
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.55;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
    camera.position.set(0, 0, 7.7);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, .04);
    scene.environment = environment.texture;
    room.dispose();

    const key = new THREE.DirectionalLight(0xffffff, 4.5);
    key.position.set(-3, 5, 5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x8a9eff, 3.3);
    fill.position.set(4, -1, 4);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 3.6);
    rim.position.set(0, 2, -4);
    scene.add(rim);

    const sculpture = new THREE.Group();
    scene.add(sculpture);
    const materials = {
      blue: new THREE.MeshPhysicalMaterial({ color: 0x1a2ffb, metalness: .34, roughness: .13, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.7 }),
      white: new THREE.MeshPhysicalMaterial({ color: 0xf3f4ff, metalness: .16, roughness: .13, clearcoat: 1, clearcoatRoughness: .07, envMapIntensity: 1.5 }),
      black: new THREE.MeshPhysicalMaterial({ color: 0x101321, metalness: .48, roughness: .17, clearcoat: .9, clearcoatRoughness: .1, envMapIntensity: 1.4 }),
      silver: new THREE.MeshPhysicalMaterial({ color: 0xbec2d3, metalness: .28, roughness: .27, clearcoat: .7, envMapIntensity: 1.3 })
    };

    const meltAmount = { value: 0 };
    const meltTime = { value: 0 };
    const liquidMaterial = source => {
      const material = source.clone();
      material.onBeforeCompile = shader => {
        shader.uniforms.uMelt = meltAmount;
        shader.uniforms.uMeltTime = meltTime;
        shader.vertexShader = `uniform float uMelt;\nuniform float uMeltTime;\n${shader.vertexShader}`;
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
          #include <begin_vertex>
          float gravity = 1.0 - smoothstep(-1.55, 1.45, position.y);
          float ripple = sin(position.x * 9.0 + uMeltTime * 5.0) * sin(position.z * 7.0 - uMeltTime * 3.5);
          transformed.x += uMelt * (ripple * 0.08 + gravity * sin(position.y * 5.0 + uMeltTime * 2.0) * 0.10);
          transformed.y -= uMelt * gravity * (0.38 + ripple * 0.08);
          transformed.z += uMelt * ripple * 0.08;
        `);
      };
      return material;
    };
    materials.blueLiquid = liquidMaterial(materials.blue);
    materials.whiteLiquid = liquidMaterial(materials.white);

    const blueLoop = new THREE.Group();
    const pearlLoop = new THREE.Group();
    sculpture.add(blueLoop, pearlLoop);

    const addLoop = (points, liquid, radius, parent) => {
      const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)), true, 'centripetal');
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, radius, 20, true), liquid);
      parent.add(tube);
      return tube;
    };

    const bluePoints = Array.from({ length: 32 }, (_, index) => {
      const angle = index / 32 * Math.PI * 2;
      const radius = 1.24 + Math.sin(angle * 3 + .7) * .25;
      return [Math.cos(angle) * radius - .12, Math.sin(angle) * 1.12 + Math.sin(angle * 2) * .17, .27 + Math.sin(angle * 2.2) * .55];
    });
    const pearlPoints = Array.from({ length: 32 }, (_, index) => {
      const angle = index / 32 * Math.PI * 2;
      const radius = 1.02 + Math.sin(angle * 4 - .5) * .15;
      return [Math.cos(angle + .55) * radius + .22, Math.sin(angle + .55) * 1.27, -.1 + Math.cos(angle * 2 - .4) * .65];
    });
    addLoop(bluePoints, materials.blueLiquid, .235, blueLoop);
    addLoop(pearlPoints, materials.whiteLiquid, .27, pearlLoop);

    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(.46, 5), materials.black);
    core.position.set(.04, .05, -.12);
    sculpture.add(core);

    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.64, .13, 18, 160), materials.black);
    orbit.rotation.set(.64, .38, -.4);
    orbit.position.set(.06, -.02, -.72);
    sculpture.add(orbit);
    const orbitBlue = new THREE.Mesh(new THREE.TorusGeometry(1.95, .045, 12, 160), materials.blue);
    orbitBlue.rotation.set(1.12, -.28, .25);
    orbitBlue.position.z = -.97;
    sculpture.add(orbitBlue);

    const connectors = new THREE.Group();
    sculpture.add(connectors);
    const bodyParts = [new THREE.SphereGeometry(.185, 20, 14)];
    const socketParts = [];
    for (let axis = 0; axis < 3; axis++) {
      const tube = new THREE.CylinderGeometry(.15, .15, .86, 20);
      if (axis === 0) tube.rotateZ(Math.PI / 2);
      if (axis === 2) tube.rotateX(Math.PI / 2);
      bodyParts.push(tube);
      for (const side of [-1, 1]) {
        const socket = new THREE.CylinderGeometry(.095, .095, .005, 16);
        if (axis === 0) socket.rotateZ(Math.PI / 2);
        if (axis === 2) socket.rotateX(Math.PI / 2);
        socket.translate(axis === 0 ? side * .434 : 0, axis === 1 ? side * .434 : 0, axis === 2 ? side * .434 : 0);
        socketParts.push(socket);
      }
    }
    const connectorBody = mergeGeometries(bodyParts);
    const connectorSockets = mergeGeometries(socketParts);
    [...bodyParts, ...socketParts].forEach(geometry => geometry.dispose());
    const connectorNodes = Array.from({ length: 13 }, (_, index) => {
      const node = new THREE.Group();
      const angle = index * 2.39996;
      const radius = .35 + (index % 4) * .36;
      const base = new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius * .9, ((index * 3) % 7 - 3) * .28);
      node.position.copy(base);
      node.rotation.set(index * .47, index * .61, index * .32);
      const material = index % 3 === 0 ? materials.blue : index % 3 === 1 ? materials.silver : materials.black;
      node.add(new THREE.Mesh(connectorBody, material), new THREE.Mesh(connectorSockets, materials.black));
      connectors.add(node);
      return { node, base, phase: index * .9, fall: 0, velocity: 0, offset: new THREE.Vector3(), drift: new THREE.Vector3(), previous: base.clone(), speed: 0 };
    });
    connectors.scale.setScalar(.001);

    // A single pooled draw call keeps the smoke soft without adding a mesh per wisp.
    const smokeCount = 160;
    const smokePositions = new Float32Array(smokeCount * 3);
    const smokeSizes = new Float32Array(smokeCount);
    const smokeLives = new Float32Array(smokeCount);
    const smokeParticles = Array.from({ length: smokeCount }, () => ({ life: 0, position: new THREE.Vector3(), velocity: new THREE.Vector3(), size: 0 }));
    const smokeGeometry = new THREE.BufferGeometry();
    smokeGeometry.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3).setUsage(THREE.DynamicDrawUsage));
    smokeGeometry.setAttribute('aSize', new THREE.BufferAttribute(smokeSizes, 1).setUsage(THREE.DynamicDrawUsage));
    smokeGeometry.setAttribute('aLife', new THREE.BufferAttribute(smokeLives, 1).setUsage(THREE.DynamicDrawUsage));
    const smokeMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTint: { value: new THREE.Color(0xb7aaff) }, uOpacity: { value: .5 } },
      vertexShader: `attribute float aSize;
        attribute float aLife;
        varying float vLife;
        void main() {
          vLife = aLife;
          vec4 view = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = min(86.0, aSize * 850.0 / max(1.0, -view.z));
        }`,
      fragmentShader: `uniform vec3 uTint;
        uniform float uOpacity;
        varying float vLife;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float radius = length(p);
          vec2 a = p + vec2(0.09, 0.06);
          vec2 b = p - vec2(0.11, 0.07);
          float cloud = (0.68 * exp(-dot(a, a) * 18.0) + 0.55 * exp(-dot(b, b) * 24.0)) * (1.0 - smoothstep(0.35, 0.5, radius));
          gl_FragColor = vec4(uTint, cloud * uOpacity * vLife);
        }`
    });
    const smoke = new THREE.Points(smokeGeometry, smokeMaterial);
    smoke.frustumCulled = false;
    connectors.add(smoke);
    let smokeCursor = 0;
    const smokeWhite = new THREE.Color(0xffffff);
    const emitSmoke = (origin, velocity, seed) => {
      const particle = smokeParticles[smokeCursor];
      smokeCursor = (smokeCursor + 1) % smokeCount;
      particle.position.copy(origin);
      particle.position.z -= .16;
      particle.velocity.set(velocity.x * .18 + Math.sin(seed) * .003, .008 + velocity.y * .12, velocity.z * .12);
      particle.life = 1;
      particle.size = .36 + (Math.sin(seed * 3.7) + 1) * .09;
    };

    [[-2.1, .95, .65, .11], [1.95, -.9, .7, .15], [.1, 1.85, -.1, .08]].forEach(([x, y, z, radius], index) => {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), index === 1 ? materials.blue : materials.black);
      bead.position.set(x, y, z);
      sculpture.add(bead);
    });

    const dropletGeometry = new THREE.SphereGeometry(1, 12, 10);
    const droplets = Array.from({ length: 44 }, (_, index) => {
      const angle = index * 2.39996;
      const tier = index % 5;
      const origin = new THREE.Vector3(Math.cos(angle) * (.65 + tier * .18), Math.sin(angle * 1.4) * 1.03, .38 + Math.cos(angle * .7) * .55);
      const travel = new THREE.Vector3(Math.cos(angle) * (1.05 + tier * .16), Math.sin(angle) * (.55 + tier * .12) - .4, Math.sin(angle * 1.8) * .8);
      const mesh = new THREE.Mesh(dropletGeometry, index % 4 === 0 ? materials.white : index % 5 === 0 ? materials.black : materials.blue);
      mesh.scale.setScalar(0);
      mesh.position.copy(origin);
      sculpture.add(mesh);
      return { mesh, origin, travel, radius: .045 + tier * .019, phase: index * .49 };
    });
    const pulseMaterial = new THREE.MeshBasicMaterial({ color: 0x8c9cff, transparent: true, opacity: 0, depthWrite: false });
    const pulse = new THREE.Mesh(new THREE.TorusGeometry(1.55, .018, 8, 120), pulseMaterial);
    pulse.rotation.set(.32, -.15, .22);
    sculpture.add(pulse);

    sculpture.rotation.set(-.15, -.23, .05);
    let width = 0, height = 0, frame = 0, visible = true, drag = false, lastX = 0, lastY = 0;
    let pointerX = 0, pointerY = 0, pointerInside = false, pointerSpeed = 0, dragX = 0, dragY = 0, scroll = 0, diveProgress = 0, diveX = 0, diveY = 0, downX = 0, downY = 0, pressedBlue = false, pressed = false;
    const raycaster = new THREE.Raycaster();
    const cursorPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const cursorPoint = new THREE.Vector3();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clock = new THREE.Clock();
    let mode = 0;
    let morph = 0;
    let paletteIndex = 0;
    let lastToggle = -10;
    let lastBurst = -1;
    let previousTime = 0;
    let smokeStep = 0;
    let wasDiving = false;
    let divePressed = false;
    let diveDownX = 0;
    let diveDownY = 0;
    const palettes = [
      { blue: new THREE.Color(0x1a2ffb), white: new THREE.Color(0xf3f4ff), silver: new THREE.Color(0xbec2d3) },
      { blue: new THREE.Color(0x9e20ec), white: new THREE.Color(0xffe9fa), silver: new THREE.Color(0xd1b5e6) },
      { blue: new THREE.Color(0x00b6cf), white: new THREE.Color(0xe4fffa), silver: new THREE.Color(0x9bd4d6) }
    ];

    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1 : 1.4));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 700 ? Math.max(8.6, 7.3 / camera.aspect) : 7.7;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const onMove = event => {
      const bounds = host.getBoundingClientRect();
      const previousX = pointerX;
      const previousY = pointerY;
      pointerX = clamp((event.clientX - bounds.left) / bounds.width * 2 - 1, -1, 1);
      pointerY = clamp((event.clientY - bounds.top) / bounds.height * 2 - 1, -1, 1);
      pointerSpeed = clamp(Math.hypot(pointerX - previousX, pointerY - previousY) * 6, 0, 1);
      pointerInside = true;
      raycaster.setFromCamera(new THREE.Vector2(pointerX, -pointerY), camera);
      host.style.cursor = !isDiving() && raycaster.intersectObject(blueLoop, true).length ? 'pointer' : 'grab';
      if (drag) {
        dragY = clamp(dragY + (event.clientX - lastX) * .004, -.55, .55);
        dragX = clamp(dragX + (event.clientY - lastY) * .004, -.55, .55);
        lastX = event.clientX;
        lastY = event.clientY;
      }
    };
    const onLeave = () => { pointerInside = false; pointerSpeed = 0; };
    const onWindowMove = event => {
      if (!isDiving()) return;
      const previousX = pointerX;
      const previousY = pointerY;
      pointerX = clamp(event.clientX / window.innerWidth * 2 - 1, -1, 1);
      pointerY = clamp(event.clientY / window.innerHeight * 2 - 1, -1, 1);
      pointerSpeed = clamp(Math.hypot(pointerX - previousX, pointerY - previousY) * 6, 0, 1);
      pointerInside = true;
    };
    const onDown = event => {
      if (isDiving()) return;
      pressed = true;
      downX = event.clientX; downY = event.clientY;
      const bounds = host.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1), camera);
      pressedBlue = mode === 0 && raycaster.intersectObject(blueLoop, true).length > 0;
      if (event.pointerType === 'touch') return;
      drag = true; lastX = event.clientX; lastY = event.clientY; host.setPointerCapture(event.pointerId);
    };
    const toggleForm = () => {
      const now = clock.getElapsedTime();
      if (now - lastToggle < .55) return;
      lastToggle = now;
      mode = 1 - mode;
      paletteIndex = (paletteIndex + 1) % palettes.length;
      if (mode === 1) connectorNodes.forEach((item, index) => { item.fall = .65 + (index % 5) * .18; item.velocity = 0; });
      if (reduced.matches) {
        morph = mode;
        blueLoop.scale.setScalar(Math.max(.001, 1 - morph));
        pearlLoop.scale.setScalar(Math.max(.001, 1 - morph));
        connectors.scale.setScalar(Math.max(.001, morph * (isDiving() ? .9 : 1.45)));
        core.scale.setScalar(Math.max(.001, 1 - morph));
        orbit.scale.setScalar(Math.max(.001, 1 - morph));
        orbitBlue.scale.setScalar(Math.max(.001, 1 - morph));
        materials.blue.color.copy(palettes[paletteIndex].blue);
        materials.blueLiquid.color.copy(palettes[paletteIndex].blue);
        materials.white.color.copy(palettes[paletteIndex].white);
        materials.whiteLiquid.color.copy(palettes[paletteIndex].white);
        materials.silver.color.copy(palettes[paletteIndex].silver);
        connectorNodes.forEach(item => { item.fall = 0; item.node.position.copy(item.base); });
        renderer.render(scene, camera);
      }
    };
    const onUp = event => {
      drag = false;
      if (!pressed) return;
      pressed = false;
      if (event.type === 'pointercancel') return;
      if (Math.hypot(event.clientX - downX, event.clientY - downY) <= 12 && !isDiving()) {
        if (pressedBlue) onDiveRef.current?.();
        else toggleForm();
      }
      pressedBlue = false;
    };
    const onWindowDown = event => {
      if (!isDiving() || event.target?.closest?.('button,a')) return;
      divePressed = true;
      diveDownX = event.clientX;
      diveDownY = event.clientY;
    };
    const onWindowUp = event => {
      if (!divePressed) return;
      divePressed = false;
      if (!isDiving() || event.target?.closest?.('button,a') || Math.hypot(event.clientX - diveDownX, event.clientY - diveDownY) > 12) return;
      const bounds = host.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1), camera);
      if ([blueLoop, pearlLoop, core, connectors].some(object => raycaster.intersectObject(object, true).length)) toggleForm();
    };
    const onScroll = () => {
      scroll = clamp(window.scrollY / window.innerHeight, 0, 1.2);
      const bounds = host.getBoundingClientRect();
      visible = bounds.bottom > 0 && bounds.top < window.innerHeight;
    };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown);
    host.addEventListener('pointerup', onUp);
    host.addEventListener('pointercancel', onUp);
    window.addEventListener('pointerdown', onWindowDown);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointermove', onWindowMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const divingNow = isDiving();
      if (divingNow && !wasDiving) { mode = 0; lastToggle = -10; }
      wasDiving = divingNow;
      if ((!visible && !divingNow) || document.hidden || reduced.matches) return;
      const t = clock.getElapsedTime();
      const dt = Math.min(2, Math.max(.1, (t - previousTime) * 60));
      previousTime = t;
      const palette = palettes[paletteIndex];
      materials.blue.color.lerp(palette.blue, .045);
      materials.blueLiquid.color.lerp(palette.blue, .045);
      materials.white.color.lerp(palette.white, .045);
      materials.whiteLiquid.color.lerp(palette.white, .045);
      materials.silver.color.lerp(palette.silver, .045);
      morph += ((mode ? 1 : 0) - morph) * .045;
      const split = divingNow ? 0 : Math.sin(morph * Math.PI);
      const loopScale = Math.max(.001, 1 - morph);
      blueLoop.scale.setScalar(loopScale);
      pearlLoop.scale.setScalar(loopScale);
      core.scale.setScalar(loopScale * (1 + split * .12));
      orbit.scale.setScalar(loopScale * (1 + split * .08));
      orbitBlue.scale.setScalar(loopScale * (1 + split * .14));
      connectors.scale.setScalar(Math.max(.001, morph * (divingNow ? .9 : 1.45)));
      sculpture.updateMatrixWorld(true);
      const cursorActive = pointerInside && morph > .45;
      if (cursorActive) {
        raycaster.setFromCamera(new THREE.Vector2(pointerX, -pointerY), camera);
        raycaster.ray.intersectPlane(cursorPlane, cursorPoint);
        connectors.worldToLocal(cursorPoint);
      }
      connectorNodes.forEach((item, index) => {
        const { node, base, phase, offset, drift, previous } = item;
        if (item.fall > 0 || Math.abs(item.velocity) > .002) {
          item.velocity -= .014 * dt;
          item.fall += item.velocity * dt;
          if (item.fall < 0) {
            item.fall = 0;
            item.velocity = Math.abs(item.velocity) < .025 ? 0 : -item.velocity * .32;
          }
        }
        const flowX = Math.sin(t * (divingNow ? .34 : .24) + phase) * (divingNow ? .22 : .16);
        const flowY = Math.sin(t * (divingNow ? .38 : .28) + phase * 1.15) * (divingNow ? .2 : .14);
        const flowZ = Math.cos(t * .21 + phase) * (divingNow ? .15 : .11);
        if (cursorActive) {
          const dx = base.x + flowX + offset.x - cursorPoint.x;
          const dy = base.y + flowY + offset.y - cursorPoint.y;
          const distance = Math.hypot(dx, dy);
          const reach = divingNow ? 1.35 : 1.12;
          if (distance < reach) {
            const force = (1 - distance / reach) ** 2 * (.007 + pointerSpeed * (divingNow ? .18 : .16)) * dt;
            const direction = Math.atan2(dy, dx) + Math.sin(phase * 1.9) * .26;
            drift.x += Math.cos(direction) * force;
            drift.y += Math.sin(direction) * force;
            drift.z += Math.sin(phase * 2.3) * force * .75;
          }
        }
        drift.addScaledVector(offset, -.0065 * dt);
        drift.multiplyScalar(Math.pow(.94, dt));
        drift.clampLength(0, .17);
        offset.addScaledVector(drift, dt);
        offset.clampLength(0, divingNow ? 1.2 : 1.7);
        node.position.set(base.x + flowX + offset.x, base.y + item.fall + flowY + offset.y, base.z + flowZ + offset.z);
        item.speed = node.position.distanceTo(previous) / dt;
        previous.copy(node.position);
        node.rotation.set(phase * .52 + Math.sin(t * .18 + phase) * .12 + offset.y * .15, phase * .68 + Math.sin(t * .22 + phase) * .15 + offset.x * .15, phase * .35 + Math.cos(t * .19 + phase) * .1);
        const moving = item.speed > .0025 && (smokeStep + index) % 3 === 0;
        const ambient = divingNow && (smokeStep + index * 7) % 18 === 0;
        if (morph > .72 && (moving || ambient)) emitSmoke(node.position, drift, t * 7 + phase);
      });
      smokeStep++;
      smokeMaterial.uniforms.uTint.value.copy(materials.blue.color).lerp(smokeWhite, divingNow ? .75 : .35);
      smokeMaterial.uniforms.uOpacity.value = (divingNow ? .72 : .55) * morph;
      smokeParticles.forEach((particle, index) => {
        if (particle.life > 0) {
          particle.life = Math.max(0, particle.life - dt / 85);
          particle.position.addScaledVector(particle.velocity, dt);
          particle.velocity.multiplyScalar(Math.pow(.987, dt));
          smokePositions[index * 3] = particle.position.x;
          smokePositions[index * 3 + 1] = particle.position.y;
          smokePositions[index * 3 + 2] = particle.position.z;
          smokeSizes[index] = particle.size * (1.25 - particle.life * .25);
          smokeLives[index] = particle.life * (1 - particle.life * .35);
        } else {
          smokeLives[index] = 0;
        }
      });
      smokeGeometry.attributes.position.needsUpdate = true;
      smokeGeometry.attributes.aSize.needsUpdate = true;
      smokeGeometry.attributes.aLife.needsUpdate = true;
      connectors.rotation.set(Math.sin(t * .12) * .07, Math.sin(t * .16) * .15, Math.sin(t * .1) * .055);
      connectors.position.x += ((divingNow ? .2 : 0) - connectors.position.x) * .055;
      connectors.position.y = Math.sin(t * .23) * .055;
      pointerSpeed *= Math.pow(.78, dt);
      const burst = Math.round(split * 100) / 100;
      if (burst !== lastBurst) {
        host.parentElement?.style.setProperty('--burst', String(burst));
        lastBurst = burst;
      }
      diveProgress += ((divingNow ? 1 : 0) - diveProgress) * .045;
      diveX += (pointerX - diveX) * .055;
      diveY += (pointerY - diveY) * .055;
      meltAmount.value = split * .45;
      meltTime.value = t;
      blueLoop.position.set(-split * .52 + diveX * diveProgress * .13, split * .08 - diveY * diveProgress * .1, split * .15);
      blueLoop.rotation.set(split * .1, -split * .2, -split * .16);
      pearlLoop.position.set(split * .52 - diveX * diveProgress * .09, -split * .08 + diveY * diveProgress * .08, split * .08);
      pearlLoop.rotation.set(-split * .1, split * .2, split * .16);
      core.rotation.y = t * .06;
      core.position.set(.04 + diveX * diveProgress * .15, .05 - diveY * diveProgress * .13, -.12);
      pulse.scale.setScalar(1 + split * .65);
      pulseMaterial.opacity = split * .3;
      droplets.forEach(({ mesh, origin, travel, radius, phase: offset }) => {
        mesh.position.copy(origin).addScaledVector(travel, split * .55);
        mesh.position.y -= split * split * (.12 + Math.sin(offset) * .06);
        mesh.scale.setScalar(radius * split * .75);
      });
      if (!drag) { dragX *= .975; dragY *= .975; }
      const targetX = -.16 + pointerY * .09 + diveY * diveProgress * .24 + dragX + (divingNow ? 0 : scroll * .12);
      const targetY = -.23 + pointerX * .13 + diveX * diveProgress * .3 + dragY + (divingNow ? Math.sin(t * .18) * .11 : scroll * .28);
      sculpture.rotation.x += (targetX - sculpture.rotation.x) * .05;
      sculpture.rotation.y += (targetY - sculpture.rotation.y) * .05;
      sculpture.rotation.z = Math.sin(t * .25) * .025;
      sculpture.position.x += (diveX * diveProgress * .26 - sculpture.position.x) * .055;
      sculpture.position.y += ((Math.sin(t * .4) * .045 - diveY * diveProgress * .22) - sculpture.position.y) * .055;
      orbit.rotation.x = .64 + diveY * diveProgress * .13;
      orbitBlue.rotation.x = 1.12 - diveY * diveProgress * .11;
      orbit.rotation.z += .0005;
      orbitBlue.rotation.z -= .00035;
      camera.position.z = width < 700 ? Math.max(8.6, 7.3 / camera.aspect) : 7.7;
      camera.rotation.z = diveProgress * Math.sin(t * .22) * .025;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      window.removeEventListener('pointerdown', onWindowDown);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('scroll', onScroll);
      host.parentElement?.style.removeProperty('--burst');
      const geometries = new Set();
      sculpture.traverse(object => { if (object.isMesh) geometries.add(object.geometry); });
      geometries.forEach(geometry => geometry.dispose());
      Object.values(materials).forEach(material => material.dispose());
      pulseMaterial.dispose();
      smokeGeometry.dispose();
      smokeMaterial.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className="hero-sculpture" aria-hidden="true" />;
}
