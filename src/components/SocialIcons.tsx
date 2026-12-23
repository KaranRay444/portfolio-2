import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { FiMail } from "react-icons/fi";
import { profile } from "../data/profile";

export default function SocialIcons() {
  return <div className="social">
    <a aria-label="GitHub" href={profile.github}><FaGithub /></a>
    <a aria-label="LinkedIn" href={profile.linkedin}><FaLinkedinIn /></a>
    <a aria-label="Email Karan" href={"mailto:" + profile.email}><FiMail /></a>
  </div>;
}
