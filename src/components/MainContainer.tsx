import { initialFX } from "./utils/initialFX";
import { lazy, PropsWithChildren, Suspense, useEffect, useRef, useState, Component } from "react";
import About from "./About";
import Career, { Education } from "./Career";
import Contact from "./Contact";
import Landing from "./Landing";
import Navbar from "./Navbar";
import WhatIDo from "./WhatIDo";
import Work from "./Work";
import { useLoading } from "../context/useLoading";

const TechStack = lazy(() => import("./TechStack"));

// Reserve the original section height while the physics engine loads.
function DeferredTechStack() {
  const section = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNearby(true);
    }, { rootMargin: "1600px 0px" });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  return <div className="techstack" ref={section}>
    <h2>Tech stack</h2>
    {nearby && <Graphic><Suspense fallback={null}><TechStack section={section} /></Suspense></Graphic>}
  </div>;
}

class Graphic extends Component<PropsWithChildren, {failed: boolean}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function MainContainer({ children }: PropsWithChildren) {
  const [desktop, setDesktop] = useState(false);
  const { isLoading } = useLoading();
  useEffect(() => {
    if (!isLoading) return initialFX();
  }, [isLoading]);
  useEffect(() => {
    const media = matchMedia("(min-width: 1025px) and (prefers-reduced-motion: no-preference)");
    const update = () => setDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <div id="top">
    <Navbar />
    <div className="story">
      <Graphic>{children}</Graphic>
      <Landing />
      <About />
      <WhatIDo />
    </div>
    <Career />
    <Work />
    {desktop && <DeferredTechStack />}
    <Education />
    <Contact />
  </div>;
}


