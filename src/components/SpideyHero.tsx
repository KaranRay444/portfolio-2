import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoading } from "../context/useLoading";

gsap.registerPlugin(ScrollTrigger);
const base = import.meta.env.BASE_URL;

/**
 * Real 3D Spidey character (procedurally built in Three.js — stylized
 * bust: web-textured mask head with white eye lenses, red/blue torso,
 * spider emblem) inside the zip's exact animation system:
 * - Scene/camera/renderer/lighting structure from zip Scene.tsx +
 *   lighting.ts (purple rim, turnOnLights over 2s, ACES tone mapping,
 *   pixelRatio cap 1.5, visibility-gated rendering, resize handling).
 * - Head tracking: zip mouseUtils.ts math verbatim on the head group
 *   (normalized mouse, maxRotation PI/6, interpolation 0.1/0.2,
 *   scroll>200 settle (-0.4,-0.3) desktop, touch-end reset).
 * - Intro rise + blink from 2.5s (zip startIntro).
 * - Scroll: zip GsapScroll.ts — Landing xPercent -25 / rotationY 0.7 /
 *   camera dolly, About xPercent -28 / rotationY 0.92 / rotationX 0.12 /
 *   camera zoom-out / rim fade, same matchMedia gate.
 * No resume, no hover reveal. WebGL failure falls back to mask image.
 */

function webTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(512, 380, 80, 512, 512, 760);
  g.addColorStop(0, "#e02330");
  g.addColorStop(0.55, "#c1121f");
  g.addColorStop(1, "#8f0d18");
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 1024);
  x.strokeStyle = "rgba(40,4,10,0.55)";
  x.lineWidth = 5;
  // vertical web strands (curved)
  for (let i = 0; i <= 16; i++) {
    const px = (i / 16) * 1024;
    x.beginPath();
    x.moveTo(px, 0);
    x.quadraticCurveTo(px + (px - 512) * 0.18, 512, px + (px - 512) * 0.3, 1024);
    x.stroke();
  }
  // concentric web arcs
  for (let r = 70; r < 1100; r += 78) {
    x.beginPath();
    x.arc(512, 430, r, 0, Math.PI * 2);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function emblemTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  x.clearRect(0, 0, 512, 512);
  x.fillStyle = "#14101e";
  x.strokeStyle = "#14101e";
  // abdomen + thorax
  x.beginPath(); x.ellipse(256, 300, 42, 95, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(256, 185, 30, 48, 0, 0, Math.PI * 2); x.fill();
  x.lineWidth = 17;
  x.lineCap = "round";
  const legs: [number, number, number, number][] = [
    [235, 160, 130, 60], [277, 160, 382, 60],
    [228, 200, 95, 150], [284, 200, 417, 150],
    [230, 245, 105, 300], [282, 245, 407, 300],
    [238, 300, 150, 445], [274, 300, 362, 445],
  ];
  for (const [x1, y1, x2, y2] of legs) {
    x.beginPath();
    x.moveTo(x1, y1);
    x.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 38, x2, y2);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function eyeLens(side: 1 | -1): THREE.Group {
  // Angular teardrop lens: black border + white lens, like the mask.
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.30);
  shape.quadraticCurveTo(0.30, -0.28, 0.34, 0.02);
  shape.quadraticCurveTo(0.36, 0.34, 0.10, 0.42);
  shape.quadraticCurveTo(-0.16, 0.34, -0.20, 0.05);
  shape.quadraticCurveTo(-0.20, -0.22, 0, -0.30);
  const grp = new THREE.Group();
  const border = new THREE.Mesh(
    new THREE.ShapeGeometry(shape, 24),
    new THREE.MeshStandardMaterial({ color: 0x0d0a14, roughness: 0.35 })
  );
  border.scale.setScalar(1.22);
  const lens = new THREE.Mesh(
    new THREE.ShapeGeometry(shape, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0xf4f7ff, roughness: 0.12, metalness: 0,
      clearcoat: 1, emissive: 0xbdd0f5, emissiveIntensity: 0.35,
    })
  );
  lens.position.z = 0.012;
  grp.add(border, lens);
  grp.scale.x = side;
  return grp;
}

function buildSpidey() {
  const web = webTexture();
  const redSuit = new THREE.MeshPhysicalMaterial({
    map: web, roughness: 0.42, clearcoat: 0.65, clearcoatRoughness: 0.35,
  });
  const blueSuit = new THREE.MeshPhysicalMaterial({
    color: 0x1d3fae, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.35,
  });

  const character = new THREE.Group();

  /* torso — lathe profile, chest to waist */
  const pts: THREE.Vector2[] = [];
  const profile: [number, number][] = [
    [0.02, -1.55], [0.52, -1.52], [0.60, -1.25], [0.56, -0.95],
    [0.66, -0.55], [0.78, -0.18], [0.80, 0.12], [0.70, 0.42],
    [0.46, 0.62], [0.24, 0.72], [0.02, 0.74],
  ];
  for (const [px, py] of profile) pts.push(new THREE.Vector2(px, py));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), redSuit);
  torso.scale.set(1.18, 1, 0.78);
  character.add(torso);

  // blue side panels
  for (const s of [1, -1] as const) {
    const side = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), blueSuit);
    side.position.set(s * 0.70, -0.55, -0.18);
    side.scale.set(0.42, 1.15, 0.62);
    character.add(side);
    // shoulder + upper arm (blue), forearm (red)
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.30, 32, 24), blueSuit);
    shoulder.position.set(s * 0.88, 0.38, 0);
    character.add(shoulder);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.55, 8, 20), blueSuit);
    upper.position.set(s * 1.02, -0.05, 0.02);
    upper.rotation.z = s * 0.16;
    character.add(upper);
    const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.5, 8, 20), redSuit);
    fore.position.set(s * 1.12, -0.72, 0.10);
    fore.rotation.z = s * 0.10;
    fore.rotation.x = -0.15;
    character.add(fore);
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.20, 24, 18), redSuit);
    fist.position.set(s * 1.16, -1.18, 0.18);
    fist.scale.set(0.9, 1.1, 0.95);
    character.add(fist);
  }

  // spider emblem on chest (curved patch)
  const emblem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.80, 0.78, 32, 1, true, -0.42, 0.84),
    new THREE.MeshStandardMaterial({
      map: emblemTexture(), transparent: true, roughness: 0.5,
      polygonOffset: true, polygonOffsetFactor: -2,
    })
  );
  emblem.position.set(0, -0.12, 0.02);
  emblem.scale.set(1.18, 1, 0.80);
  character.add(emblem);

  // neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.27, 0.42, 24), redSuit);
  neck.position.y = 0.78;
  character.add(neck);

  /* head group — pivot at neck, zip head-tracking rotates this */
  const head = new THREE.Group();
  head.position.y = 0.92;
  const headGeo = new THREE.SphereGeometry(0.56, 48, 36);
  const pos = headGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    // taper jaw/chin, slightly flatten back
    const t = THREE.MathUtils.clamp((0.1 - py) / 0.66, 0, 1);
    px *= 1 - t * 0.30;
    pz *= 1 - t * 0.16;
    if (pz < 0) pz *= 0.92;
    pos.setXYZ(i, px, py * 1.14, pz);
  }
  headGeo.computeVertexNormals();
  const skull = new THREE.Mesh(headGeo, redSuit);
  skull.position.y = 0.52;
  head.add(skull);

  const eyes: THREE.Group[] = [];
  for (const s of [1, -1] as const) {
    const eye = eyeLens(s);
    eye.position.set(s * 0.21, 0.62, 0.50);
    eye.rotation.set(-0.08, s * 0.40, s * -0.52);
    eye.scale.set(s * 0.62, 0.74, 0.66);
    head.add(eye);
    eyes.push(eye);
  }
  character.add(head);
  return { character, head, eyes };
}

export default function SpideyHero() {
  const canvasDiv = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  const { ready } = useLoading();

  useEffect(() => {
    if (!canvasDiv.current) return;
    const container = canvasDiv.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFallback(true);
      ready();
      return;
    }
    const rect = container.getBoundingClientRect();
    const scene = new THREE.Scene();
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
    renderer.setSize(rect.width, rect.height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(30, rect.width / rect.height, 0.1, 100);
    camera.position.set(0, 0.55, 8.8);
    camera.lookAt(0, 0.25, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0;

    /* zip lighting.ts: purple directional + point, turn on over 2s */
    const dirLight = new THREE.DirectionalLight(0xc7a9ff, 0);
    dirLight.position.set(-2.4, 1.6, -3);
    scene.add(dirLight);
    const pointLight = new THREE.PointLight(0xc2a4ff, 0, 60, 1.6);
    pointLight.position.set(3, 3.2, 4);
    scene.add(pointLight);
    const keyLight = new THREE.DirectionalLight(0xffffff, 0);
    keyLight.position.set(2.5, 3, 5);
    scene.add(keyLight);
    scene.add(new THREE.AmbientLight(0x8a7bb8, 1.1));
    const hemi = new THREE.HemisphereLight(0xd8ccff, 0x2a1430, 0.9);
    scene.add(hemi);

    const { character, head, eyes } = buildSpidey();
    character.position.y = -0.55;
    scene.add(character);

    /* zip intro: rise + lights 2s, blink from 2.5s */
    character.position.y = -1.9;
    character.rotation.y = -0.55;
    gsap.to(character.position, { y: -0.55, duration: 1.8, ease: "power3.out" });
    gsap.to(character.rotation, { y: 0, duration: 1.8, ease: "power3.out" });
    gsap.to(scene, { environmentIntensity: 0.9, duration: 2, ease: "power2.inOut" });
    gsap.to(dirLight, { intensity: 3.2, duration: 2, ease: "power2.inOut" });
    gsap.to(pointLight, { intensity: 26, duration: 2, ease: "power2.inOut" });
    gsap.to(keyLight, { intensity: 2.6, duration: 2, ease: "power2.inOut" });
    gsap.to(".character-rim", { y: "55%", opacity: 0.55, delay: 0.2, duration: 2, ease: "power2.inOut" });
    const blink = gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 2.5 })
      .to(eyes.map((e) => e.scale), { y: 0.08, duration: 0.08, ease: "power1.in" })
      .to(eyes.map((e) => e.scale), { y: 0.74, duration: 0.16, ease: "power1.out" });

    /* zip GsapScroll.ts timelines */
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1025px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = (trigger: string) => gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger, start: "top top", end: "bottom top", scrub: true },
      });
      tl(".landing-section")
        .to(".character-model", { xPercent: -25 }, 0)
        .to(character.rotation, { y: 0.7 }, 0)
        .to(camera.position, { z: 8.1 }, 0);
      tl(".about-section")
        .to(".character-model", { xPercent: -28 }, 0)
        .to(camera.position, { z: 11.5, y: 0.1 }, 0)
        .to(character.rotation, { y: 0.92, x: 0.12 }, 0)
        .to(".character-rim", { opacity: 0 }, 0);
    });

    /* zip mouseUtils.ts head tracking, verbatim math */
    let mouse = { x: 0, y: 0 };
    let interpolation = { x: 0.1, y: 0.2 };
    const onMouseMove = (e: MouseEvent) => {
      mouse = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 };
    };
    const onTouchMove = (e: TouchEvent) => {
      mouse = { x: (e.touches[0].clientX / window.innerWidth) * 2 - 1, y: -(e.touches[0].clientY / window.innerHeight) * 2 + 1 };
    };
    const onTouchEnd = () => {
      setTimeout(() => {
        mouse = { x: 0, y: 0 }; interpolation = { x: 0.03, y: 0.03 };
        setTimeout(() => { interpolation = { x: 0.1, y: 0.2 }; }, 1000);
      }, 2000);
    };
    document.addEventListener("mousemove", onMouseMove);
    const landing = document.querySelector<HTMLElement>(".landing-section");
    landing?.addEventListener("touchmove", onTouchMove, { passive: true });
    landing?.addEventListener("touchend", onTouchEnd);

    const clock = new THREE.Clock();
    let frame = 0;
    let visible = false;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (window.scrollY < 200) {
        const maxRotation = Math.PI / 6;
        head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, mouse.x * maxRotation, interpolation.y);
        const minX = -0.3, maxX = 0.4;
        const targetX = mouse.y > minX
          ? (mouse.y < maxX ? -mouse.y - 0.5 * maxRotation : -maxRotation - 0.5 * maxRotation)
          : -minX - 0.5 * maxRotation;
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, targetX, interpolation.x);
      } else if (window.innerWidth > 1024) {
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, -0.4, 0.03);
        head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, -0.3, 0.03);
      }
      // idle breathing
      if (t > 2) character.position.y = -0.55 + Math.sin(t * 1.6) * 0.025;
      renderer.render(scene, camera);
    };
    const updateRendering = () => {
      if (visible && !document.hidden) {
        if (!frame) animate();
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateRendering();
    }, { rootMargin: "64px 0px" });
    observer.observe(container);
    document.addEventListener("visibilitychange", updateRendering);

    const resize = () => {
      const r = container.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", resize);
    ready();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateRendering);
      cancelAnimationFrame(frame);
      blink.kill();
      mm.revert();
      gsap.killTweensOf([scene, dirLight, pointLight, keyLight, character.position, character.rotation]);
      document.removeEventListener("mousemove", onMouseMove);
      landing?.removeEventListener("touchmove", onTouchMove);
      landing?.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("resize", resize);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [ready]);

  return (
    <div className="character-container">
      <div className="character-model" ref={canvasDiv} role="img" aria-label="3D Spider-Man character">
        <div className="character-rim" />
        {fallback && (
          <div className="spidey-stage">
            <img className="spidey-mask" src={base + "images/spidey-mask.jpg"} alt="" />
          </div>
        )}
      </div>
    </div>
  );
}
