/*
  3D background.
  A wireframe shell with a glowing gem inside, an orbit ring, and some drifting dust.
  The whole thing leans toward the mouse and shifts a little as you scroll.
*/
(function () {
  const canvas = document.getElementById("bg");
  if (!window.THREE || !canvas) return;

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Some older browsers or locked-down machines can't do WebGL.
  // If that happens, just remove the canvas and let the page carry on.
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (err) {
    canvas.remove();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 14;

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const light = new THREE.PointLight(0x22d3ee, 2, 40);
  light.position.set(4, 5, 6);
  scene.add(light);

  // main shape: wireframe shell + solid gem
  const core = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.2, 1),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.25 })
  );
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.6, 0),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.25, metalness: 0.7, flatShading: true })
  );
  core.add(shell, gem);
  scene.add(core);

  // thin orbit ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(5.5, 0.02, 8, 120),
    new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.5 })
  );
  ring.rotation.x = Math.PI / 2.4;
  scene.add(ring);

  // dust particles
  const count = 800;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < positions.length; i++) {
    positions[i] = (Math.random() - 0.5) * 40;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.06, transparent: true, opacity: 0.6 })
  );
  scene.add(dust);

  // mouse position, normalised to roughly -0.5 .. 0.5
  let mouseX = 0;
  let mouseY = 0;
  window.addEventListener("pointermove", function (e) {
    mouseX = e.clientX / window.innerWidth - 0.5;
    mouseY = e.clientY / window.innerHeight - 0.5;
  });

  window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const speed = reduceMotion ? 0.3 : 1;
  const clock = new THREE.Clock();

  function animate() {
    const t = clock.getElapsedTime() * speed;

    core.rotation.y = t * 0.25 + mouseX * 0.8;
    core.rotation.x = Math.sin(t * 0.5) * 0.2 + mouseY * 0.6;
    core.rotation.z = window.scrollY * 0.0008;
    core.position.y = Math.sin(t) * 0.3;

    gem.rotation.z = t * 0.6;
    ring.rotation.z = t * 0.1;
    dust.rotation.y = t * 0.02;

    // ease the camera toward the mouse so it feels heavy, not twitchy
    camera.position.x += (mouseX * 2 - camera.position.x) * 0.04;
    camera.position.y += (-mouseY * 2 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();
})();