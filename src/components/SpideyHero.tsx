import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLoading } from "../context/useLoading";

gsap.registerPlugin(ScrollTrigger);
const base = import.meta.env.BASE_URL;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Zip character animation rig, exactly as the original — only the
 * character is replaced by Spidey. No hover reveal.
 * - Head tracking: zip mouseUtils.ts math verbatim (normalized mouse,
 *   maxRotation PI/6, interpolation 0.1/0.2, scroll>200 settle to
 *   (-0.4,-0.3) on desktop, touch-end reset after 2s).
 * - Intro: rise-in + rim light turn-on over 2s (zip introAnimation /
 *   lighting turnOnLights), blink starts at 2.5s (zip startIntro).
 * - Scroll: zip GsapScroll.ts values — Landing xPercent -25 /
 *   rotationY 0.7, About xPercent -28 / rotationY 0.92 / rotationX
 *   0.12 / camera zoom-out / rim fade, same matchMedia gate.
 */
export default function SpideyHero() {
  const figure = useRef<HTMLDivElement>(null);
  const { ready } = useLoading();

  useEffect(() => {
    const t = setTimeout(ready, 700);
    return () => clearTimeout(t);
  }, [ready]);

  useEffect(() => {
    const fig = figure.current!;

    /* --- zip head tracking (mouseUtils.ts) --- */
    let mouse = { x: 0, y: 0 };
    let interpolation = { x: 0.1, y: 0.2 };
    const head = { x: 0, y: 0 };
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

    /* --- zip intro + lights + blink --- */
    gsap.fromTo(".spidey-stage", { y: 90, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1.6, ease: "power3.out", delay: 0.15 });
    gsap.to(".character-rim", { y: "55%", opacity: 0.55, delay: 0.2, duration: 2, ease: "power2.inOut" });
    const blink = gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 2.5 })
      .to(".spidey-mask", { scaleY: 0.985, duration: 0.09, ease: "power1.in" })
      .to(".spidey-mask", { scaleY: 1, duration: 0.14, ease: "power1.out" });

    /* --- zip scroll timeline (GsapScroll.ts) --- */
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1025px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = (trigger: string) => gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger, start: "top top", end: "bottom top", scrub: true },
      });
      tl(".landing-section")
        .to(".character-model", { xPercent: -25 }, 0)
        .to(".spidey-scroll", { rotationY: 40 }, 0);
      tl(".about-section")
        .to(".character-model", { xPercent: -28 }, 0)
        .to(".spidey-scroll", { rotationY: 53, rotationX: 7, scale: 0.72 }, 0)
        .to(".character-rim", { opacity: 0 }, 0);
    });

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousemove", onMouseMove);
      landing?.removeEventListener("touchmove", onTouchMove);
      landing?.removeEventListener("touchend", onTouchEnd);
      blink.kill(); mm.revert();
    };
  }, []);

  return (
    <div className="character-container">
      <div className="character-model">
        <div className="character-rim" />
        <div className="spidey-scroll">
          <div className="spidey-stage" role="img" aria-label="Spider-Man">
            <div className="spidey-figure" ref={figure}>
              <img className="spidey-mask" src={base + "images/spidey-mask.jpg"} alt="" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
