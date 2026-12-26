export function Home() {
  return (
    <section tabIndex={-1} className="hero" aria-label="Introduction">
      <div className="intro">
        <div className="label">
          <i></i>Full-stack web developer
        </div>
        <h1>
          Tejas
          <br />
          <span>Chaudhari.</span>
        </h1>
        <p>
          Full Stack Developer passionate about building scalable web applications and solving
          real-world problems. Experienced in developing end-to-end products using React.js,
          TypeScript, Node.js, Express.js and MongoDB.
        </p>
        <div className="availability">Open to SDE / Full Stack Opportunities</div>
        <div className="actions">
          <a className="primary" href="#work">
            View projects ↓
          </a>
          <a className="textlink" href="resume.pdf" download="C2K23156_TejasChaudhari_Resume.pdf">
            Download Resume ↓
          </a>
        </div>
        <div className="social">
          <a href="https://github.com/myaccounton">GitHub ↗</a>
          <a href="https://linkedin.com/in/tejas-chaudhari-09630b349">LinkedIn ↗</a>
          <a href="#contact">Get in touch ↗</a>
        </div>
      </div>
      <figure>
        <canvas id="form" aria-hidden="true"></canvas>
      </figure>
    </section>
  )
}

export function Experience() {
  return (
    <section tabIndex={-1} aria-label="Experience and education" id="about">
      <canvas className="land" aria-hidden="true" />
      <div>
        <div className="label">04 / Solar Range</div>
        <h2>
          Experience &amp;
          <br /> education
        </h2>
      </div>
      <div className="bio">
        <div className="event">
          <time>June – September 2026</time>
          <h3>Udaan Scholars</h3>
          <strong>Full Stack Web Developer Intern · Remote</strong>
          <ul>
            <li>Built a content management system for colleges, courses and scholarships.</li>
            <li>Developed admissions and counselling dashboards with search and filtering.</li>
            <li>
              Integrated Cloudinary for media uploads and Meta Pixel and Conversions API for
              tracking.
            </li>
            <li>Added dynamic metadata and structured data for search engines.</li>
          </ul>
          <p className="intern-stack">
            React.js | TypeScript | Node.js | Express.js | MongoDB | Cloudinary
          </p>
        </div>
        <div className="event">
          <time>2023 – 2027</time>
          <h3>Pune Institute of Computer Technology</h3>
          <p>BE in Computer Engineering · CGPA 8.3/10</p>
        </div>
      </div>
    </section>
  )
}

export function Resume() {
  return (
    <section tabIndex={-1} id="resume" aria-labelledby="resume-title">
      <canvas className="land" aria-hidden="true" />
      <div className="resume-info">
        <div className="label">05 / Lunar Archive</div>
        <h2 id="resume-title">Resume</h2>
        <p>Tejas Chaudhari · PDF · 1 page</p>
        <ul className="highlights" aria-label="Resume highlights">
          <li>Full Stack Web Developer Intern at Udaan Scholars · June–September 2026</li>
          <li>B.E. in Computer Engineering at PICT · 2023–2027</li>
          <li>React.js, TypeScript, Node.js and MongoDB</li>
          <li>Full-stack projects including Vidly and ExamEdge</li>
        </ul>
        <div className="actions" id="resume-links">
          <a
            className="primary"
            href="resume.pdf"
            target="_blank"
            rel="noopener"
            aria-label="Open PDF in a new tab"
          >
            Open PDF ↗
          </a>
          <a className="textlink" href="resume.pdf" download="C2K23156_TejasChaudhari_Resume.pdf">
            Download PDF ↓
          </a>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  return (
    <section tabIndex={-1} id="contact" aria-label="Contact">
      <canvas className="land" aria-hidden="true" />
      <div className="label">06 / Signal Bay</div>
      <h2>
        Get in touch<span>.</span>
      </h2>

      <a className="textlink" href="mailto:tejasgchaudhari@gmail.com">
        tejasgchaudhari@gmail.com <span aria-hidden="true">↗</span>
      </a>
      <a className="textlink" href="https://github.com/myaccounton">
        GitHub ↗
      </a>
      <a className="textlink" href="https://linkedin.com/in/tejas-chaudhari-09630b349">
        LinkedIn ↗
      </a>
    </section>
  )
}
