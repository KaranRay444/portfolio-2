import { skills } from "../data/profile";

export default function WhatIDo() {
  return <section id="skills" className="whatIDO">
    <div className="label">02 / Skills</div>
    <h2>My <span>toolkit</span></h2>
    <div className="what-box-in">{skills.map(([title, tools]) =>
      <div key={title}><h3>{title}</h3><p>{tools}</p></div>
    )}</div>
  </section>;
}
