import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoading } from "../context/useLoading";

gsap.registerPlugin(ScrollTrigger);
const base = import.meta.env.BASE_URL;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * The zip's character animation rig, unchanged in behaviour — only the
 * character is Spidey now:
 * - mouse/touch head-tracking with the zip's exact math (mouseUtils.ts):
 *   normalized mouse, maxRotation PI/6, interpolation 0.1/0.2, scroll>200
 *   settle to (-0.4, -0.3), touch-end reset after 2s.
 * - intro rise + lights/rim turn-on over 2s (lighting.ts), hover reaction
 *   on the face zone (animationUtils hover -> brow raise; here: lift+unmask).
 * - scroll timeline (GsapScroll.ts): Landing xPercent -25 / rotationY 0.7,
 *   About xPercent -28 / rotationY 0.92 / rotationX 0.12 / rim fade.
 * The figure is the Spidey mask with Karan's photo revealed by spotlight.
 */
export default function SpideyHero() {
  const stage = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const mask = useRef<HTMLImageElement>(null);
  const { ready } = useLoading();

  useEffect(() => {
    const t = setTimeout(ready, 700);
    return () => clearTimeout(t);
  }, [ready]);

  useEffect(() => {
    const el = stage.current!, fig = figure.current!, img = mask.current!;

    /* --- spotlight unmask (spidey-portfolio hero) --- */
    const pos = { x: 50, y: 42, r: 17, a: 0.15 };
    const apply = () => {
      const g = `radial-gradient(circle ${pos.r}% at ${pos.x}% ${pos.y}%, rgba(0,0,0,${pos.a}) 0%, rgba(0,0,0,${pos.a}) 55%, black 78%)`;
      img.style.webkitMaskImage = g;
      img.style.maskImage = g;
    };
    apply();
    let idle: gsap.core.Timeline | null = null;
    let idleTimer: ReturnType<typeof setTimeout>;
    const startIdle = () => {
      idle?.kill();
      idle = gsap.timeline({ repeat: -1, yoyo: true, onUpdate: apply })
        .to(pos, { x: 58, y: 34, r: 21, a: 0, duration: 3, ease: "sine.inOut" })
        .to(pos, { x: 42, y: 50, r: 14, a: 0.35, duration: 3.2, ease: "sine.inOut" });
    };
    startIdle();

    /* --- zip character rig: head tracking (mouseUtils.ts values) --- */
    let mouse = { x: 0, y: 0 };
    let interpolation = { x: 0.1, y: 0.2 };
    const head = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 };
      idle?.kill(); clearTimeout(idleTimer); idleTimer = setTimeout(startIdle, 3500);
      const r = el.getBoundingClientRect();
      gsap.to(pos, {
        x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100,
        r: 19, a: 0, duration: 0.45, ease: "power2.out", onUpdate: apply, overwrite: true,
      });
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

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (window.scrollY < 200) {
        const maxRotation = Math.PI / 6;
        head.y = lerp(head.y, mouse.x * maxRotation, interpolation.y);
        const minX = -0.3, maxX = 0.4;
        const targetX = mouse.y > minX
          ? (mouse.y < maxX ? -mouse.y - 0.5 * maxRotation : -maxRotation - 0.5 * maxRotation)
          : -minX - 0.5 * maxRotation;
        head.x = lerp(head.x, targetX, interpolation.x);
      } else if (window.innerWidth > 1024) {
        head.x = lerp(head.x, -0.4, 0.03);
        head.y = lerp(head.y, -0.3, 0.03);
      }
      fig.style.transform = `rotateY(${(head.y * 180) / Math.PI}deg) rotateX(${(-head.x * 180) / Math.PI}deg)`;
    };
    animate();

    /* --- intro + lights (animationUtils startIntro / lighting turnOnLights) --- */
    gsap.fromTo(el, { y: 90, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1.6, ease: "power3.out", delay: 0.15 });
    gsap.to(".character-rim", { y: "55%", opacity: 0.55, delay: 0.2, duration: 2, ease: "power2.inOut" });
    gsap.to(".spidey-float", { y: -12, duration: 2.6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.8 });
    gsap.to(".spidey-web", { rotation: 360, duration: 140, repeat: -1, ease: "none" });

    /* hover face reaction (zip: brow raise) -> lift + bigger unmask */
    const onEnter = () => gsap.to(fig, { scale: 1.035, duration: 0.5, ease: "power2.out" });
    const onLeave = () => gsap.to(fig, { scale: 1, duration: 0.6, ease: "power2.out" });
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);

    /* --- scroll timeline (GsapScroll.ts values) --- */
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1025px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = (trigger: string) => gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger, start: "top top", end: "bottom top", scrub: true },
      });
      tl(".landing-section").to(".spidey-scroll", { xPercent: -25, rotationY: 40 }, 0);
      tl(".about-section")
        .to(".spidey-scroll", { xPercent: -28, rotationY: 53, rotationX: 7, scale: 0.86 }, 0)
        .to(".character-rim", { opacity: 0 }, 0);
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousemove", onMouseMove);
      landing?.removeEventListener("touchmove", onTouchMove);
      landing?.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      idle?.kill(); clearTimeout(idleTimer); mm.revert();
    };
  }, []);

  return (
    <div className="character-container">
      <div className="character-model">
        <div className="character-rim" />
        <img className="spidey-web" src={base + "images/web.webp"} alt="" />
        <div className="spidey-scroll">
          <div className="spidey-stage" ref={stage} role="img" aria-label="Spider-Man — hover to reveal Karan">
            <div className="spidey-figure" ref={figure}>
              <div className="spidey-float">
                <img className="spidey-photo" src={base + "images/karan-photo.jpg"} alt="Karan Rajbhar" />
                <img className="spidey-mask" ref={mask} src={base + "images/spidey-mask.jpg"} alt="" />
              </div>
            </div>
            <span className="spidey-hint">Hover to unmask</span>
          </div>
        </div>
      </div>
    </div>
  );
}
