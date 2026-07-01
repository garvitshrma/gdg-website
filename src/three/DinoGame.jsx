import { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { useTheme } from "../ThemeContext";

export default function DinoGame() {
  const mountRef = useRef(null);
  const stateRef = useRef({ running: false, over: false });
  const apiRef = useRef({ start: null, jump: null });
  const { theme, scene } = useTheme();
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | playing | over

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    // --- Renderer / Scene / Camera ---
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const sceneObj = new THREE.Scene();
    const fogColor = theme === "dark" ? 0x05060a : 0xf5f6fb;
    sceneObj.fog = new THREE.Fog(fogColor, 14, 28);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.set(0, 3.2, 9);
    camera.lookAt(0, 1.2, 0);

    sceneObj.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(4, 8, 6);
    sceneObj.add(dir);

    // --- Ground ---
    const groundMat = new THREE.MeshStandardMaterial({
      color: theme === "dark" ? 0x10131c : 0xe4e7f2,
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(new THREE.BoxGeometry(60, 1, 8), groundMat);
    ground.position.y = -0.5;
    sceneObj.add(ground);

    // Lane stripes for motion feel
    const stripes = [];
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x4285f4, emissive: 0x4285f4, emissiveIntensity: 0.4 });
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.4), stripeMat);
      s.position.set(-15 + i * 3, 0.02, 0);
      sceneObj.add(s);
      stripes.push(s);
    }

    // --- Dino (blocky character in GDG green) ---
    const dino = new THREE.Group();
    const green = new THREE.MeshStandardMaterial({ color: 0x34a853, roughness: 0.4, metalness: 0.1 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1, 0.6), green);
    body.position.y = 0.9;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.55), green);
    head.position.set(0.25, 1.6, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.4), green);
    tail.position.set(-0.6, 1.0, 0);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.1), eyeMat);
    eye.position.set(0.5, 1.7, 0.28);
    const legMat = green;
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.5, 0.22), legMat);
    legL.position.set(0.15, 0.25, 0.18);
    const legR = legL.clone();
    legR.position.z = -0.18;
    dino.add(body, head, tail, eye, legL, legR);
    dino.position.x = -3;
    sceneObj.add(dino);

    // --- Obstacles (cacti) ---
    const cactusMat = new THREE.MeshStandardMaterial({ color: 0xea4335, roughness: 0.5 });
    const obstacles = [];
    function spawnObstacle(x) {
      const h = 0.8 + Math.random() * 1.2;
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, 0.5), cactusMat);
      c.position.set(x, h / 2, 0);
      // occasional double cactus
      if (Math.random() > 0.6) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.3), cactusMat);
        arm.position.set(0.35, h * 0.2, 0);
        c.add(arm);
      }
      sceneObj.add(c);
      obstacles.push(c);
    }

    // --- Game state ---
    let velocityY = 0;
    const gravity = -28;
    const jumpForce = 11;
    let onGround = true;
    let speed = 9;
    let dist = 0;
    let nextSpawn = 8;
    let localScore = 0;
    let raf;
    let last = performance.now();
    let legTime = 0;

    function reset() {
      obstacles.forEach((o) => sceneObj.remove(o));
      obstacles.length = 0;
      dino.position.y = 0;
      velocityY = 0;
      onGround = true;
      speed = 9;
      dist = 0;
      nextSpawn = 8;
      localScore = 0;
      setScore(0);
    }

    function jump() {
      if (onGround && stateRef.current.running) {
        velocityY = jumpForce;
        onGround = false;
      }
    }

    function start() {
      reset();
      stateRef.current.running = true;
      stateRef.current.over = false;
      setStatus("playing");
    }

    function gameOver() {
      stateRef.current.running = false;
      stateRef.current.over = true;
      setStatus("over");
      setBest((b) => Math.max(b, localScore));
    }

    apiRef.current.start = start;
    apiRef.current.jump = jump;

    function tick(now) {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      // stripe motion (always animating for "vibe")
      const moveSpeed = stateRef.current.running ? speed : 3;
      stripes.forEach((s) => {
        s.position.x -= moveSpeed * dt;
        if (s.position.x < -16) s.position.x += 36;
      });

      // idle dino bob
      if (!stateRef.current.running) {
        dino.rotation.z = Math.sin(now / 400) * 0.05;
      }

      if (stateRef.current.running) {
        // dino physics
        velocityY += gravity * dt;
        dino.position.y += velocityY * dt;
        if (dino.position.y <= 0) {
          dino.position.y = 0;
          velocityY = 0;
          onGround = true;
        }
        // run animation (leg shuffle + slight tilt)
        legTime += dt * 12;
        legL.rotation.x = Math.sin(legTime) * 0.6;
        legR.rotation.x = Math.sin(legTime + Math.PI) * 0.6;
        dino.rotation.z = onGround ? 0 : -0.2;

        // speed ramps up
        speed += dt * 0.45;
        dist += speed * dt;

        // scoring
        localScore = Math.floor(dist * 2);
        setScore(localScore);

        // spawn
        nextSpawn -= speed * dt;
        if (nextSpawn <= 0) {
          spawnObstacle(18);
          nextSpawn = 6 + Math.random() * 6;
        }

        // move + collide
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i];
          o.position.x -= speed * dt;
          // AABB-ish collision in x and y
          const dx = Math.abs(o.position.x - dino.position.x);
          const dinoBottom = dino.position.y;
          const obsTop = o.geometry.parameters.height;
          if (dx < 0.7 && dinoBottom < obsTop - 0.2) {
            gameOver();
          }
          if (o.position.x < -8) {
            sceneObj.remove(o);
            obstacles.splice(i, 1);
          }
        }
      }

      renderer.render(sceneObj, camera);
    }
    raf = requestAnimationFrame(tick);

    // --- Controls ---
    const onKey = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        if (!stateRef.current.running) start();
        else jump();
      }
    };
    const onPointer = () => {
      if (!stateRef.current.running) start();
      else jump();
    };
    window.addEventListener("keydown", onKey);
    renderer.domElement.addEventListener("pointerdown", onPointer);

    // --- Resize ---
    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // pull back on narrow screens so the runway stays visible
      camera.position.z = camera.aspect < 1.3 ? 9 * (1.3 / camera.aspect) : 9;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);
    onResize();

    // --- Cleanup ---
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointer);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [theme]);

  const handleStart = useCallback(() => {
    apiRef.current.start && apiRef.current.start();
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full rounded-2xl overflow-hidden" />

      {/* HUD */}
      <div className="absolute top-4 left-4 font-mono text-sm flex gap-4">
        <span className="text-dim">SCORE</span>
        <span style={{ color: scene.accents[0] }}>{String(score).padStart(5, "0")}</span>
        <span className="text-dim">BEST</span>
        <span style={{ color: scene.accents[2] }}>{String(best).padStart(5, "0")}</span>
      </div>

      {/* Overlays */}
      {status !== "playing" && (
        <div className="absolute inset-0 grid place-items-center bg-black/30 backdrop-blur-[2px] rounded-2xl">
          <div className="text-center">
            <h3 className="font-display text-2xl font-bold mb-2">
              {status === "over" ? "Game Over" : "Dino Dash"}
            </h3>
            <p className="text-dim text-sm mb-5">
              {status === "over" ? `You scored ${score}. ` : ""}Press{" "}
              <kbd className="px-2 py-0.5 rounded glass font-mono text-xs">Space</kbd> or tap to{" "}
              {status === "over" ? "retry" : "play"}
            </p>
            <button
              onClick={handleStart}
              className="px-6 py-2.5 rounded-full font-medium text-black shine"
              style={{ background: scene.accents[3] }}
            >
              {status === "over" ? "Play Again" : "Start Game"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
