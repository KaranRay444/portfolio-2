import { FiBarChart2, FiHome, FiPhoneCall, FiArrowUpRight } from "react-icons/fi";

const projects = [
  { title: "Cozio", icon: FiHome, type: "Full-stack · Live", stack: "Node.js · Express · MongoDB · REST APIs",
    summary: "A full-stack stays-listing web app with authentication, listings and reviews — deployed and live.",
    link: "https://cozio.onrender.com", linkLabel: "Visit live site" },
  { title: "LanCall", icon: FiPhoneCall, type: "Local network app", stack: "Node.js · WebRTC-style calling · Windows + Web",
    summary: "Call between devices on the same local network by IP — inline photos, persisted settings and honest delivery status." },
];

export default function Work() {
  return <section id="work" className="block">
    <div className="label">04 / Portfolio</div>
    <h2>Selected <span>work</span></h2>
    <div className="projects">
      <article className="feature">
        <div className="marker"><FiBarChart2 /> Backend · Data</div>
        <h3>Sales Analytics API</h3>
        <p>Upload a sales CSV and get clean analytics back: row-level validation with an import-errors report, then revenue, top-product and customer APIs behind a dashboard UI. Covered by 39 automated tests with CI.</p>
        <strong>Node.js · Express · PostgreSQL schema · Jest / Supertest</strong>
        <div className="play"><a className="pill primary" href="https://github.com/KaranRay444/sales-analytics-api" target="_blank" rel="noreferrer">GitHub repo <FiArrowUpRight /></a></div>
      </article>
      {projects.map(({ title, icon: Icon, type, stack, summary, link, linkLabel }) =>
        <article key={title}>
          <div className="marker"><Icon /> {type}</div>
          <h3>{title}</h3><p>{summary}</p><strong>{stack}</strong>
          {link && <div className="play"><a className="pill" href={link} target="_blank" rel="noreferrer">{linkLabel} <FiArrowUpRight /></a></div>}
        </article>
      )}
    </div>
  </section>;
}
