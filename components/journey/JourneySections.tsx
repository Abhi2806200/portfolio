import Image from "next/image";
import { Fragment, type ComponentType } from "react";
import { experiences, journey, projects, resumeUrl, siteConfig, socialLinks } from "@/lib/data";
import type { ContactLink, Experience } from "@/types";
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  ChevronDownIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  WhatsAppIcon,
} from "@/components/journey/icons";
import SectionSheet from "@/components/journey/SectionSheet";

const typeLabel: Record<Experience["type"], string> = {
  "full-time": "Full-time",
  internship: "Internship",
  freelance: "Freelance",
};

const contactIcon: Record<ContactLink["id"], ComponentType> = {
  email: MailIcon,
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  whatsapp: WhatsAppIcon,
};

const jobsNewestFirst = [...experiences].reverse();

const projectsHeading = "Projects";

export default function JourneySections() {
  const { hero, welcome, about, experience, skills, projectsIntro, contact, sheet, ending } = journey;
  const email = contact.links.find((link) => link.id === "email");
  const otherLinks = contact.links.filter((link) => link.id !== "email");

  return (
    <main id="main" tabIndex={-1}>
      <section className="sec hero" id="hero" data-scene="hero" aria-labelledby="h-hero">
        <div className="pin">
          <SectionSheet sectionId="hero" labelledBy="h-hero" heading={siteConfig.name} labels={sheet}>
            <span className="badge">
              <i></i>
              {hero.badge}
            </span>
            <h1 id="h-hero" className="hero-h1" tabIndex={-1}>
              {siteConfig.name}
            </h1>
            <span className="role">{hero.role}</span>
            <p id="bio">{hero.bio}</p>
            <div className="btns">
              <a className="btn pri" href="#projects" data-go="projects">
                {hero.primaryCta}
              </a>
              <a className="btn" href="#contact" data-go="contact">
                {hero.secondaryCta}
              </a>
            </div>
            <div className="hfoot more">
              <dl className="hstat">
                {hero.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="soc">
                <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <GitHubIcon />
                </a>
                <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <LinkedInIcon />
                </a>
              </div>
            </div>
          </SectionSheet>
        </div>
      </section>

      <section className="sec welcome" id="welcome" data-scene="welcome" aria-labelledby="h-welcome">
        <div className="pin">
          <div className="wtxt" id="wtxt">
            <h2 className="wtitle" id="h-welcome">
              {welcome.lines.map((line, index) => (
                <Fragment key={line}>
                  {index > 0 && " "}
                  <span className={index === 0 ? "wa" : "wb"}>
                    {line.split(" ").map((word, wordIndex) => (
                      <Fragment key={word}>
                        {wordIndex > 0 && " "}
                        <span className="wd">{word}</span>
                      </Fragment>
                    ))}
                  </span>
                </Fragment>
              ))}
            </h2>
            <span className="wc">
              <span className="wd">
                {welcome.hint}
                <ChevronDownIcon />
              </span>
            </span>
          </div>
        </div>
      </section>

      <section className="sec tunnel" id="tunnel" data-scene="tunnel" aria-hidden="true">
        <div className="pin"></div>
      </section>

      <section className="sec about" id="about" data-scene="about" aria-labelledby="h-about">
        <div className="pin">
          <SectionSheet sectionId="about" labelledBy="h-about" heading={about.title} labels={sheet} className="abcard">
            <figure className="abph">
              <Image src="/journey/img/me.jpg" alt={siteConfig.name} width={560} height={919} />
              <figcaption>
                <b>{siteConfig.name}</b>
                <span>{about.location}</span>
                <span className="abtags">{about.focus}</span>
              </figcaption>
            </figure>
            <div className="abtx">
              <span className="eyebrow">{about.eyebrow}</span>
              <h2 id="h-about">{about.title}</h2>
              <p className="lead">{about.lead}</p>
              <p className="quote more">“{about.quote}”</p>
              <div className="abcols more">
                <div>
                  {about.paragraphs.slice(0, 2).map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
                <div>
                  {about.paragraphs.slice(2).map((text) => (
                    <p key={text}>{text}</p>
                  ))}
                </div>
              </div>
              <dl className="abst more">
                {about.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <ol className="abtl more" aria-label="Journey">
                {about.timeline.map((item, index) => (
                  <li key={item.year} className={index === about.timeline.length - 1 ? "now" : undefined}>
                    <b>{item.year}</b>
                    <span>{item.role}</span>
                  </li>
                ))}
              </ol>
            </div>
          </SectionSheet>
        </div>
      </section>

      <section className="sec experience" id="experience" data-scene="experience" aria-labelledby="h-xp">
        <div className="pin">
          <SectionSheet sectionId="experience" labelledBy="h-xp" heading={experience.title} labels={sheet}>
            <span className="eyebrow">{experience.eyebrow}</span>
            <h2 id="h-xp">{experience.title}</h2>
            <p className="xmeta more">{experience.meta}</p>
            <div className="route">
              <div className="rail more" aria-hidden="true">
                <svg className="rcar" id="rcar" viewBox="0 0 20 34">
                  <rect x="2" y="2" width="16" height="30" rx="6" fill="#e9573f" />
                  <rect x="4.5" y="9" width="11" height="6" rx="2" fill="#1b2333" />
                  <rect x="4.5" y="21" width="11" height="5" rx="2" fill="#1b2333" />
                  <rect x="3" y="30" width="4" height="2" rx="1" fill="#fff3cf" />
                  <rect x="13" y="30" width="4" height="2" rx="1" fill="#fff3cf" />
                </svg>
              </div>
              <ol className="jobs" id="jobs">
                {jobsNewestFirst.map((job) => (
                  <li key={job.id}>
                    <time>
                      {job.start} – {job.end}
                    </time>
                    <h3>{job.role}</h3>
                    <span>{job.company}</span>
                    {job.current && (
                      <>
                        {" "}
                        <span className="here">↑ You are here</span>
                      </>
                    )}
                    <span className="jd more">
                      {job.description}
                      <br />
                      {job.current && <span className="tag">Current</span>}
                      <span className="tag">{typeLabel[job.type]}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="began more">{experience.began}</p>
          </SectionSheet>
        </div>
      </section>

      <section className="sec skills" id="skills" data-scene="skills" aria-labelledby="h-sk">
        <div className="pin">
          <SectionSheet sectionId="skills" labelledBy="h-sk" heading={skills.title} labels={sheet}>
            <span className="eyebrow">{skills.eyebrow}</span>
            <h2 id="h-sk">{skills.title}</h2>
            <p className="more">{skills.intro}</p>
            <ul className="groups" id="groups">
              {skills.groups.map((group) => (
                <li key={group.title}>
                  <h3>{group.title}</h3>
                  <small>{group.caption}</small>
                  {group.items.map((item) => (
                    <span key={item} className="tag">
                      {item}
                    </span>
                  ))}
                </li>
              ))}
            </ul>
          </SectionSheet>
        </div>
      </section>

      <section className="sec projects" id="projects" data-scene="projects" aria-labelledby="h-pr">
        <div className="pin">
          <SectionSheet sectionId="projects" labelledBy="h-pr" heading={projectsHeading} labels={sheet}>
            <h2 id="h-pr" className="sr">
              {projectsHeading}
            </h2>
            <div className="phead">
              <b>{projectsIntro.title}</b>
              <span className="more">{projectsIntro.text}</span>
            </div>
            <ul className="plist">
              {projects.map((project, index) => (
                <li key={project.id}>
                  <span className="pn more">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{project.title}</h3>
                  <p className="pd more">{project.description}</p>
                  <ul className="pt more">
                    {project.tech.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                  {project.liveUrl ? (
                    <a
                      className="pl"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View live site: ${project.title}`}
                    >
                      View Live Site
                      <ArrowUpRightIcon />
                    </a>
                  ) : (
                    <span className="pl soon">{project.status}</span>
                  )}
                </li>
              ))}
            </ul>
          </SectionSheet>
        </div>
      </section>

      <section className="sec contact" id="contact" data-scene="contact" aria-labelledby="h-ct">
        <div className="pin">
          <SectionSheet sectionId="contact" labelledBy="h-ct" heading={contact.title} labels={sheet}>
            <span className="eyebrow">{contact.eyebrow}</span>
            <h2 id="h-ct">{contact.title}</h2>
            <p className="more">{contact.text}</p>
            <ul className="ctl">
              {email && (
                <li>
                  <button type="button" id="copyMail" aria-label={`Copy email ${email.caption}`}>
                    <MailIcon />
                    <span>
                      <small>{email.label}</small>
                      <b className="more">{email.caption}</b>
                      <small className="more">Click to copy</small>
                    </span>
                  </button>
                </li>
              )}
              {otherLinks.map((link) => {
                const Icon = contactIcon[link.id];
                return (
                  <li key={link.id}>
                    <a
                      id={link.id === "whatsapp" ? "waLink" : undefined}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Icon />
                      <span>
                        <b>{link.label}</b>
                        <small className="more">{link.caption}</small>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="status" id="status" role="status" aria-live="polite"></p>
            <a className="btn pri" href={resumeUrl} target="_blank" rel="noopener noreferrer">
              {contact.resumeCta}
            </a>
          </SectionSheet>
        </div>
      </section>

      <section className="sec ending" id="ending" data-scene="ending" aria-labelledby="h-end">
        <div className="pin">
          <div className="panel">
            <h2 className="thanks" id="h-end">
              {ending.thanks}
            </h2>
            <div className="foot">
              <p id="foot">{ending.footer}</p>
              <button type="button" id="toTop" aria-label="Scroll to top">
                <ArrowUpIcon />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
