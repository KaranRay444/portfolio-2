import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function initialFX() {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.from(".intro, .role, .hero-foot", { opacity: 0, y: 18, duration: 0.75, stagger: 0.12 });
    gsap.utils.toArray<HTMLElement>("article, .degree, .what-box-in > div").forEach((el) => {
      gsap.from(el, { scrollTrigger: {trigger: el, start: "top 98%", once: true}, y: 24, duration: 0.6 });
    });
  });
  return () => mm.revert();
}
