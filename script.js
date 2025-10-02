console.clear();

/* ===================== SETUP ===================== */
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
camera.position.z = 500;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio > 1 ? 2 : 1);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controlsWebGL = new THREE.OrbitControls(camera, renderer.domElement);

/* ===================== PARTICLES (HEART) ===================== */
const tl = gsap.timeline({ repeat: -1, yoyo: true });
const path = document.querySelector("path");
const length = path.getTotalLength();
const vertices = [];

for (let i = 0; i < length; i += 0.1) {
  const point = path.getPointAtLength(i);
  const vector = new THREE.Vector3(point.x, -point.y, 0);
  vector.x += (Math.random() - 0.5) * 30;
  vector.y += (Math.random() - 0.5) * 30;
  vector.z += (Math.random() - 0.5) * 70;
  vertices.push(vector);

  tl.from(vector, {
    x: 600 / 2,
    y: -552 / 2,
    z: 0,
    ease: "power2.inOut",
    duration: gsap.utils.random(2, 5)
  }, i * 0.002);
}

/* ===================== GRADIENT COLORS ===================== */
const colors = [];
const color1 = new THREE.Color(0xff0b55); // rose pink
const color2 = new THREE.Color(0xf3bad6); // pastel pink
const color3 = new THREE.Color(0xf564a9); // vivid pink

for (let i = 0; i < vertices.length; i++) {
  const c = new THREE.Color();
  c.lerpColors(color1, color2, Math.random());
  colors.push(c.r, c.g, c.b);
}

const geometry = new THREE.BufferGeometry().setFromPoints(vertices);
geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

const material = new THREE.PointsMaterial({
  vertexColors: true,
  blending: THREE.AdditiveBlending,
  size: 3,
  transparent: true,
  opacity: 0.9
});

const particles = new THREE.Points(geometry, material);
particles.position.x -= 600 / 2;
particles.position.y += 552 / 2;
scene.add(particles);

/* ===================== ROTATION ===================== */
gsap.fromTo(scene.rotation, { y: -0.2 }, {
  y: 0.2,
  repeat: -1,
  yoyo: true,
  ease: "power2.inOut",
  duration: 3
});

/* ===================== MUSIC ===================== */
const music = document.getElementById("bg-music");
const musicBtn = document.getElementById("music-btn");

let started = false;
function startMusic() {
  if (!started) {
    music.muted = false; 
    
    setTimeout(() => {
      music.currentTime = 48; // 48 секундтан бастап ойнайды
      music.play().catch(err => console.log("Автоплей толық блокталды ❌", err));
      console.log("Музыка 15-секундтан қосылды 🔊");
    }, ); // 3 секунд күтіп бастайды
    
    started = true;
  }
}
document.body.addEventListener("click", startMusic, { once: true });

musicBtn.addEventListener("click", () => {
  if (music.paused) {
    music.play();
  } else {
    music.pause();
  }
});

/* ===================== EFFECTS ===================== */
const originalScale = new THREE.Vector3(1, 1, 1);

function glowEffect() {
  const intensity = 0.5 + Math.sin(Date.now() * 0.005) * 0.5;
  material.opacity = 0.7 + intensity * 0.3;
}

function animateGradient() {
  const time = Date.now() * 0.0005;
  const newColors = [];
  for (let i = 0; i < vertices.length; i++) {
    const c = new THREE.Color();
    c.lerpColors(color1, color2, (Math.sin(time + i * 0.1) + 1) / 2);
    c.lerp(color3, (Math.cos(time + i * 0.2) + 1) / 4);
    newColors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(newColors, 3));
}

/* ===================== MINI HEARTS (particles fly) ===================== */
function spawnMiniHearts(x, y) {
  for (let i = 0; i < 20; i++) {
    const div = document.createElement("div");
    div.innerHTML = "❤️";
    div.style.position = "absolute";
    div.style.left = x + "px";
    div.style.top = y + "px";
    div.style.fontSize = Math.random() * 20 + 10 + "px";
    div.style.opacity = 1;
    document.body.appendChild(div);

    gsap.to(div, {
      y: -200 - Math.random() * 200,
      x: (Math.random() - 0.5) * 200,
      opacity: 0,
      duration: 2,
      onComplete: () => div.remove()
    });
  }
}
document.addEventListener("click", (e) => {
  spawnMiniHearts(e.clientX, e.clientY);
});

/* ===================== RENDER ===================== */
function render() {
  requestAnimationFrame(render);

  // Pulse
  const scale = 1 + Math.sin(Date.now() * 0.003) * 0.05;
  particles.scale.set(originalScale.x * scale, originalScale.y * scale, originalScale.z * scale);

  glowEffect();
  animateGradient();

  geometry.setFromPoints(vertices);
  renderer.render(scene, camera);
}
render();

/* ===================== RESIZE ===================== */
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
