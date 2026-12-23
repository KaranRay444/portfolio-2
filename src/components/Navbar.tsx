import { FiDownload } from "react-icons/fi";
import { profile } from "../data/profile";

export default function Navbar() {
  return <header><nav aria-label="Main">
    <a className="brand" href="#top" aria-label="Karan Rajbhar home">KR<span>.</span></a>
    <a href="#about">About</a>
    <a className="wide" href="#skills">Skills</a>
    <a className="wide" href="#experience">Experience</a>
    <a href="#work">Work</a>
    <a href="#contact">Contact</a>
    <a className="pill" href={profile.resume} download>Resume <FiDownload /></a>
  </nav></header>;
}
