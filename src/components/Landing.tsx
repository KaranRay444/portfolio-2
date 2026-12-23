import SocialIcons from "./SocialIcons";
import { FiArrowDown, FiArrowUpRight } from "react-icons/fi";

export default function Landing() {
  return <section className="landing-section">
    <div className="intro">
      <div className="label">Hello, I’m</div>
      <h1>Karan<br/><span>Rajbhar</span></h1>
      <SocialIcons />
    </div>
    <div className="role">
      <div className="label">Data Analyst &</div>
      <h2>Backend <br/>Developer</h2>
      <p>SQL · BigQuery · Node.js</p>
      <a href="#work" className="pill primary">View work <FiArrowUpRight /></a>
    </div>
    <div className="hero-foot"><span>Surat, India</span><a href="#about">Scroll <FiArrowDown /></a></div>
  </section>;
}
