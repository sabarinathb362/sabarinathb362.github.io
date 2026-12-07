import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import Reveal from "@/components/Reveal";
import { links, experience, education, skills, hackathons, certs, internship } from "./data";
import OrgLogo from "@/components/OrgLogo";
import Backwater from "@/components/BackwaterClient";
import Projects from "@/components/Projects";
import Playground from "@/components/Playground";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Reveal />
      <Nav />

      <header className="hero" id="top">
        <Backwater />
        <div className="coords mono">8.89° N, 76.61° E<br />Kollam, Kerala</div>
        <div className="hero-copy">
          <h1>Sabarinath B</h1>
          <p>
            I study AI and data science at Amrita, Kollam, and build systems that see, read and sense:
            wildlife cameras for forest-edge villages, RAG for resume screening, meters that catch power theft.
          </p>
        </div>
        <div className="hint mono">Pick a landmark to go there<br />Drag to turn the island</div>
      </header>

      <main>
        <section className="block" id="about">
          <div className="label"><h2>About</h2></div>
          <div className="bento">
            <article className="box box-lede" data-reveal>
              <p className="lede">
                I like AI best when it ends up <em>somewhere real</em>, on a pole by a paddy field or inside a lab evaluating LLMs.
              </p>
            </article>
            <article className="box" data-reveal>
              <span className="mono">Focus</span>
              <p className="prose">Computer vision, NLP, AI automation and IoT. My first paper, on cutting human–wildlife conflict with infrared-triggered YOLO and IoT alerts, is in IEEE Xplore.</p>
            </article>
            <article className="box" data-reveal>
              <span className="mono">Off the clock</span>
              <p className="prose">3D modelling in Blender (the island up top is the kind of thing I make for fun), PC games, and table tennis: I played for Kollam district in the sub-junior category.</p>
            </article>
            <article className="box box-stat" data-reveal>
              <b data-count="8.03" data-dec="2">8.03</b><span className="mono">CGPA, B.Tech AI &amp; Data Science</span>
            </article>
            <article className="box box-stat" data-reveal>
              <b>3</b><span className="mono">languages: Malayalam (native), English, Hindi</span>
            </article>
          </div>
        </section>

        <section className="block" id="experience">
          <div className="label"><h2>Internship</h2><span className="mono">{internship.when}</span></div>
          <article className="intern" data-reveal>
            <div className="intern-head">
              <OrgLogo src={internship.logo} alt={`${internship.org} logo`} mono="AL" />
              <div>
                <h3>{internship.role}</h3>
                <p className="mono">{internship.org} · {internship.unit} · {internship.place}</p>
              </div>
              <div className="intern-months"><b data-count={String(internship.months)}>{internship.months}</b><span className="mono">months</span></div>
            </div>
            <p className="prose intern-body">{internship.body}</p>
            <div className="intern-areas">
              {internship.areas.map(([t, d]) => (
                <div key={t} className="area"><span>{t}</span><span className="mono">{d}</span></div>
              ))}
            </div>
          </article>
        </section>

        <Projects />

        <section className="block" id="outreach">
          <div className="label"><h2>Community</h2></div>
          <div className="card-grid">
            {experience.map((e) => (
              <article className="box" key={e.role} data-reveal>
                <span className="mono">{e.when} · {e.org}</span>
                <h3>{e.role}</h3>
                <p className="prose">{e.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="block" id="background">
          <div className="label"><h2>Education</h2></div>
          <div className="card-grid three">
            {education.map((e) => (
              <article className="box" key={e.place} data-reveal>
                <span className="mono">{e.when}</span>
                <h3>{e.place}</h3>
                <p className="prose">{e.what}</p>
                <b className="score">{e.score}</b>
              </article>
            ))}
          </div>

          <div className="card-grid" style={{ marginTop: 24 }}>
            <article className="box" data-reveal>
              <h3>Hackathons and workshops</h3>
              <ul className="list">
                {hackathons.map(([n, o, d]) => <li key={n}><span>{n}<br /><span className="mono">{o}</span></span><span className="mono">{d}</span></li>)}
              </ul>
            </article>
            <div className="stack-col">
              <article className="box" data-reveal>
                <h3>Skills</h3>
                <ul className="list">
                  {skills.map(([k, v]) => <li key={k}><span className="mono">{k}</span><span style={{ color: "var(--ink)" }}>{v}</span></li>)}
                </ul>
              </article>
              <article className="box box-accent" data-reveal>
                <span className="mono">Publication · IEEE SCEECS 2026</span>
                <h3><a className="text-link" style={{ marginTop: 0 }} href={links.paper} target="_blank" rel="noreferrer">A Hybrid Framework for Human–Wildlife Conflict Mitigation Using Infrared-Triggered YOLO and IoT Alerting ↗</a></h3>
              </article>
              <article className="box" data-reveal>
                <h3>Courses</h3>
                <ul className="list">
                  {certs.map(([n, o, d]) => <li key={n}><span>{n}<br /><span className="mono">{o}</span></span><span className="mono">{d}</span></li>)}
                </ul>
              </article>
            </div>
          </div>
        </section>
      </main>

      <section className="block" id="play">
        <div className="label"><h2>Courtyard</h2><span className="mono">Grab something and throw it. Tap empty ground for a gust.</span></div>
        <Playground />
      </section>

      <footer className="contact" id="contact">
        <div className="label"><h2>Contact</h2></div>
        <article className="box contact-card" data-reveal>
          <span className="mono">Open to internships and research collaborations</span>
          <a className="big text-link" href={`mailto:${links.email}`}>{links.email}</a>
          <div className="links">
            <a className="text-link" href={links.resume} target="_blank" rel="noreferrer">Resume (PDF)</a>
            <a className="text-link" href={links.github} target="_blank" rel="noreferrer">GitHub</a>
            <a className="text-link" href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="text-link" href={links.stackoverflow} target="_blank" rel="noreferrer">Stack Overflow</a>
          </div>
        </article>
        <div className="foot mono"><span>Kollam, Kerala</span><span>Island modelled in three.js</span></div>
      </footer>
    </>
  );
}

