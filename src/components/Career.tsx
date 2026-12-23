import { education } from "../data/profile";

export default function Career() {
  return <section id="experience" className="block">
    <div className="label">03 / Experience</div>
    <div className="job">
      <div><h2>Data <span>Analyst</span></h2>
        <p>Surat, Gujarat</p>
        <strong>Feb 2026 – Present</strong>
      </div>
      <ul>
        <li>Build analytics reports in SQL and Google BigQuery, turning raw operational data into clear, decision-ready numbers.</li>
        <li>Clean and validate incoming data before it reaches reports, so the numbers stay trustworthy.</li>
        <li>Design database schemas and import pipelines with row-level validation and error reporting.</li>
        <li>Ship backend projects with Node.js, Express, MongoDB and REST APIs alongside the day job.</li>
      </ul>
    </div>
  </section>;
}

export function Education() {
  return <section id="education" className="block">
    <div className="label">05 / Background</div>
    <h2>Education</h2>
    {education.map(([year, degree, place]) =>
      <div className="degree" key={year}><strong>{year}</strong><div><h3>{degree}</h3><p>{place}</p></div></div>
    )}
    <p>Languages · Hindi, English</p>
  </section>;
}
