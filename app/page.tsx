import { getContent } from "@/lib/content.server"
import { publicUrl } from "@/lib/public-url"
import { Signal } from "./Signal"
import { Rollback } from "./Rollback"
import "./index.css"

const github = "https://github.com/knockknock10"
const explore = publicUrl("/explore/")
const changes = [
  [
    "Kestra",
    "OpenEdge support for JDBC",
    "I added queries and polling triggers for Progress OpenEdge, including conversions for its time and timestamp values.",
    "kestra-io/plugin-jdbc",
    "1147",
  ],
  [
    "Jenkins",
    "Quiet mode for coverage reports",
    "I added a switch to suppress routine log messages while keeping errors and quality gate results visible.",
    "jenkinsci/coverage-plugin",
    "891",
  ],
]
const builds = [
  [
    "Aevor",
    "Go, PostgreSQL, FastAPI",
    "How much of a repository does an agent need to fix one issue? Aevor limits the context it reads, proposes a diff and checks the change with the project’s own tools. A person reviews it before publication.",
    "https://github.com/Aevor/platform",
  ],
  [
    "CommitHub",
    "Node.js, MongoDB, Socket.io",
    "I rebuilt the pull request workflow to understand where permissions belong. The server checks roles on each operation, and WebSockets keep reviewers in sync as the branch changes.",
    github + "/CommitHub",
  ],
  [
    "ConvergenceGuard",
    "Microservices, service design",
    "I’m exploring what happens when checkout spans three services. The scaffold separates inventory, orders and payments. The next question is how to coordinate them when one fails.",
    github + "/ConvergenceGuard",
  ],
]
function Mark() {
  return (
    <a href="#top" className="mark" aria-label="Sanjeev Kumar, back to top">
      <svg width="54" height="34" viewBox="0 0 54 34" aria-hidden="true">
        <path
          fill="currentColor"
          d="M26 2H10L1 11v8h15l-6 6H1v7h13l10-10V12H10l3-3h13zm1 0v30h8V21l9 11h10L40 16 54 2H43l-8 9V2z"
        />
      </svg>
    </a>
  )
}
export default function Home() {
  const { contact, socials } = getContent()
  const linkedin = socials?.find((s) => s.platform === "LinkedIn")?.url
  return (
    <div className="folio" id="top">
      <header className="frame">
        <Mark />
        <nav aria-label="Portfolio">
          <a href="#work">Work</a>
          <a href="#research">Research</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="resume" href={publicUrl("/resume.pdf")}>
          Résumé <span>↗</span>
        </a>
      </header>
      <main id="main-content">
        <section className="hero frame">
          <div className="intro">
            <div className="legend">
              <i />
              Software engineer
            </div>
            <h1>
              Sanjeev
              <br />
              Kumar<em>.</em>
            </h1>
            <p>
              I build backend systems and developer tools. I’ve contributed to Apache Camel K,
              Kestra and Jenkins.
            </p>
            <div className="actions">
              <a className="primary" href="#work">
                View work <span>↓</span>
              </a>
              <a className="line" href={github}>
                GitHub ↗
              </a>
            </div>
          </div>
          <Signal />
        </section>
        <section id="work" className="frame chapter">
          <div id="open-source" className="legend">
            <em>01</em> / Open source
          </div>
          <h2>
            Merged upstream<em>.</em>
          </h2>
          <article className="pair feature">
            <div>
              <div className="legend">Apache Camel K &nbsp; / &nbsp; #6997</div>
              <h3>What if a deployment fails halfway through?</h3>
              <p>
                A failed deployment could leave Kubernetes resources behind. I added a snapshot
                before each change so Camel K can undo completed writes in reverse order. If the
                rollback also fails, the operator gets both errors.
              </p>
              <a className="line" href="https://github.com/apache/camel-k/pull/6997">
                Read the pull request ↗
              </a>
            </div>
            <Rollback />
          </article>
          {changes.map(([org, title, body, repo, id]) => (
            <article key={org} className="entry">
              <div className="legend">{org}</div>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
              <a className="line" href={`https://github.com/${repo}/pull/${id}`}>
                PR #{id} ↗
              </a>
            </article>
          ))}
          <a className="more" href={explore + "#open-source"}>
            Browse contributions →
          </a>
        </section>
        <section id="research" className="night">
          <div className="frame chapter">
            <div className="legend">
              <em>02</em> / Research
            </div>
            <h2>
              SemBind<em>.</em>
            </h2>
            <div className="pair">
              <div>
                <h3>
                  Where can you hide a watermark without changing what a speech recognizer hears?
                </h3>
                <p>
                  I compared five ways to place a watermark across 2,620 LibriSpeech recordings. I
                  expected a model’s understanding of speech to help. The simpler spectral method
                  changed fewer Whisper tiny.en transcripts than the combined method at five of six
                  strengths.
                </p>
                <div className="actions">
                  <a className="line" href={publicUrl("/papers/SemBind.pdf")}>
                    First-author manuscript ↗
                  </a>
                  <a className="line" href={github + "/SemBind_Audio"}>
                    Code ↗
                  </a>
                </div>
              </div>
              <div className="wave" aria-hidden="true">
                {Array.from({ length: 112 }, (_, i) => (
                  <b
                    key={i}
                    style={{
                      height:
                        4 +
                        Math.pow(Math.sin(i * 0.078), 2) * (42 + 39 * Math.cos(i * 0.54) ** 2) +
                        9 * Math.sin(i * 1.5) ** 2 +
                        "%",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="projects" className="frame chapter">
          <div className="legend">
            <em>03</em> / Projects
          </div>
          <h2>
            On my workbench<em>.</em>
          </h2>
          {builds.map(([title, stack, body, url]) => (
            <article key={title} className="entry">
              <h3>{title}</h3>
              <div>
                <p>{body}</p>
                <small>{stack}</small>
              </div>
              <a className="line" href={url}>
                Source ↗
              </a>
            </article>
          ))}
          <a className="more" href={explore + "#work"}>
            All projects and demos →
          </a>
        </section>
        <section id="about" className="frame chapter pair bio">
          <img
            loading="lazy"
            width="480"
            height="540"
            src={publicUrl("/images/sanjeev-portrait.webp")}
            alt="Sanjeev Kumar on campus"
          />
          <div>
            <div className="legend">
              <em>04</em> / About me
            </div>
            <h2>
              Hi, I’m Sanjeev<em>.</em>
            </h2>
            <p>
              I study computer science at SRM University AP in Amaravati, India. I like the part of
              engineering where a simple question gets complicated. If a write fails, how do we know
              whether it reached the cluster? That question became a regression test for Camel K.
            </p>
            <p id="experience">
              In summer 2026 I worked on a coding coach at CCC Digital, helping learners reason
              through programming problems.
            </p>
            <div className="directory" id="skills">
              {[
                ["Experience", "experience"],
                ["Skills", "skills"],
                ["Certificates", "certificates"],
                ["Coding profiles", "profiles"],
                ["Photos", "gallery"],
                ["Full portfolio", "top"],
              ].map(([label, id]) => (
                <a key={id} href={explore + "#" + id}>
                  {label} ↗
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="frame chapter">
          <div className="legend">05 / Contact</div>
          <h2>Get in touch.</h2>
          <a className="email" href={"mailto:" + contact.email}>
            {contact.email} ↗
          </a>
          <div className="bottom">
            <Mark />
            <a href={github}>GitHub ↗</a>
            {linkedin && <a href={linkedin}>LinkedIn ↗</a>}
            <a href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
