import { useState } from "react";
import { profile } from "../data/profile";
import { FiArrowUp } from "react-icons/fi";

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!String(data.name || "").trim() || !/^\S+@\S+\.\S+$/.test(String(data.email || "")) || !String(data.message || "").trim()) {
      setStatus("error");
      return;
    }
    // Optimistic: instant success UI, mail delivered in the background.
    setStatus("sent");
    form.reset();
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      keepalive: true,
      body: JSON.stringify({
        access_key: "b9880124-b1ab-43ae-acb0-51beffa1bcb0",
        from_name: "Portfolio Contact Form",
        name: data.name, email: data.email,
        subject: data.subject || "Portfolio message", message: data.message,
      }),
    }).then(r => r.json()).then(j => { if (!j.success) setStatus("error"); })
      .catch(() => setStatus("error"));
  };

  return <footer id="contact"><div className="block">
    <div className="label">06 / Contact</div>
    <h2>Let’s <span>talk.</span></h2>
    <p>Have a data or backend opening? I’m an immediate joiner — send a message and it lands in my inbox instantly.</p>
    <form className="contact-form" onSubmit={submit}>
      <input name="name" placeholder="Your name" required />
      <input name="email" type="email" placeholder="Your email" required />
      <input name="subject" placeholder="Subject" className="full" />
      <textarea name="message" placeholder="Your message" rows={4} required className="full" />
      <button type="submit" className="pill primary">Send message</button>
    </form>
    {status === "sent" && <p className="form-note">✅ Message sent — I’ll get back to you soon.</p>}
    {status === "error" && <p className="form-note">Something went wrong — mail me directly at {profile.email}</p>}
    <a className="email" href={"mailto:" + profile.email}>{profile.email} ↗</a>
    <div className="links">
      <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
      <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
      <a href={profile.website} target="_blank" rel="noreferrer">Website ↗</a>
      <a href={profile.resume} download>Download resume ↓</a>
    </div>
    <div className="credits">
      <span>© {new Date().getFullYear()} Karan Rajbhar</span>
      <a href="#top">Back to top <FiArrowUp /></a>
    </div>
  </div></footer>;
}
