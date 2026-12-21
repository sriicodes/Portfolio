
"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  ArrowUpRight,
  Code2,
  Clock3,
  Sparkles,
} from "lucide-react";

const featured = [
  {
    number: "01",
    slug: "disputeflow",
    name: "DisputeFlow",
    category: "UPI DISPUTE INTELLIGENCE",
    description:
      "A UPI dispute management engine that detects payment mismatches, automates complaint triage and tracks resolution deadlines with AI-assisted analysis.",
    technologies: [
      "Java 21",
      "Spring Boot",
      "Spring AI",
      "React",
      "PostgreSQL",
      "Redis",
      "Gemini API",
    ],
    preview: "disputeflow",
    github: "https://github.com/sriicodes/DisputeFlow",
    demo: "https://frontend-sri-codes.vercel.app/",
  },
  {
    number: "02",
    slug: "snaplink",
    name: "SnapLink",
    category: "URL SHORTENER",
    description:
      "A URL shortening platform built with React and FastAPI, using Redis and PostgreSQL for backend functionality.",
    technologies: ["React", "FastAPI", "Redis", "PostgreSQL"],
    preview: "Snaplink",
    github: "https://github.com/sriicodes/SnapLink",
    demo: "https://snaplink-frontend-eight.vercel.app/",
  },
  {
    number: "03",
    slug: "autoflow",
    name: "AutoFlow",
    category: "BUSINESS WORKFLOW AUTOMATION",
    description:
      "A backend automation platform built to streamline business workflows through configurable rules, REST APIs, validation and automated testing.",
    technologies: ["Python", "FastAPI", "Playwright", "pytest"],
    preview: "autoflow",
    github: "https://github.com/sriicodes/AutoFlow",
    demo: "https://business-automation-system-production.up.railway.app/",
  },
  {
    number: "04",
    slug: "portfolio",
    name: "Personal Portfolio",
    category: "PERSONAL PROJECT",
    description:
      "My own corner of the internet. An interactive developer portfolio featuring an AI-powered assistant to explore my work.",
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Gemini API"],
    preview: "portfolio",
    github: "https://github.com/sriicodes/Portfolio",
    demo: "",
  },
];

const ongoing = [
  {
    number: "05",
    name: "AgentCloud",
    description:
      "A GitHub-integrated codebase analysis and repository management platform with intelligent developer workflows.",
    technologies: ["Streamlit", "FastAPI", "Redis", "PostgreSQL"],
  },
];

function Preview({ type }: { type: string }) {
  return (
    <div className={`project-preview ${type}`}>
      <div className="preview-top">
        <span>SS. / PROJECTS</span>
        <span>2026</span>
      </div>

      {type === "Snaplink" && (
        <div className="preview-main">
          <span className="preview-symbol">↗</span>
          <h3>Snaplink.</h3>
          <p>SHORTER LINKS. SIMPLER SHARING.</p>
          <div className="preview-url">
            your-link.com <ArrowUpRight size={13} />
          </div>
        </div>
      )}

      {type === "portfolio" && (
        <div className="preview-main">
          <span className="preview-symbol">
            <Sparkles size={28} />
          </span>
          <h3>Srishti.exe</h3>
          <p>A LITTLE SPACE ON THE INTERNET.</p>
          <div className="preview-portfolio">
            Developer Portfolio · AI Assistant
          </div>
        </div>
      )}

      {type === "autoflow" && (
        <div className="preview-main">
          <span className="preview-symbol">↻</span>
          <h3>AutoFlow</h3>
          <p>WORKFLOWS. AUTOMATED.</p>
          <div className="preview-portfolio">
            Business Workflow Automation
          </div>
        </div>
      )}

      {type === "disputeflow" && (
        <div className="preview-main">
          <span className="preview-symbol">↗</span>
          <h3>DisputeFlow</h3>
          <p>DETECT. TRIAGE. RESOLVE.</p>
          <div className="preview-portfolio">
            UPI Dispute Intelligence
          </div>
        </div>
      )}
    </div>
  );
}

function FeaturedCard({
  project,
}: {
  project: (typeof featured)[number];
}) {
  const router = useRouter();

  const openProject = () => {
    router.push(`/projects/${project.slug}`);
  };

  return (
    <motion.article
      className="side-project-card clickable-project-card"
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -5 }}
      onClick={openProject}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openProject();
        }
      }}
      role="link"
      tabIndex={0}
      aria-label={`View ${project.name} project details`}
    >
      <Preview type={project.preview} />

      <div
        className="side-project-info"
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        <div className="project-card-heading">
          <span className="project-number">
            {project.number} / {project.category}
          </span>
          <span className="project-live-dot" />
        </div>

        <h3>{project.name}</h3>

        <p className="project-description">
          {project.description}
        </p>

        <div className="project-tech-tags">
          {project.technologies.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>

        <div
          className="project-card-links"
          style={{
            marginTop: "auto",
            paddingTop: "20px",
          }}
        >
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            <Code2 size={14} />
            GitHub
            <ArrowUpRight size={12} />
          </a>

          {project.demo ? (
            <a
              href={project.demo}
              target="_blank"
              rel="noopener noreferrer"
              className="demo-link"
              onClick={(event) => event.stopPropagation()}
            >
              Live Demo
              <ExternalLink size={13} />
            </a>
          ) : (
            <span className="current-project">
              YOU'RE HERE
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function SideProjects() {
  return (
    <main className="side-projects-page">
      <motion.header
        className="side-projects-header"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1>Side projects</h1>

        <p>
          A collection of things I've built, ideas I've explored
          and applications I've brought to life.
        </p>
      </motion.header>

      <section className="projects-group">
        <div className="projects-group-heading">
          <div className="projects-group-title">
            <span className="status-dot featured-dot" />
            <h2>Featured</h2>
            <span className="projects-total">04</span>
          </div>

          <span className="projects-group-note">
            Built and deployed
          </span>
        </div>

        <div
          className="side-projects-grid"
          style={{
            alignItems: "stretch",
          }}
        >
          {featured.map((project) => (
            <FeaturedCard
              key={project.number}
              project={project}
            />
          ))}
        </div>
      </section>

      <section className="projects-group ongoing-group">
        <div className="projects-group-heading">
          <div className="projects-group-title">
            <span className="status-dot ongoing-dot" />
            <h2>Upcoming</h2>
            <span className="projects-total">01</span>
          </div>

          <span className="projects-group-note">
            Work in progress
          </span>
        </div>

        <div className="ongoing-projects-grid">
          {ongoing.map((project) => (
            <motion.article
              key={project.number}
              className="ongoing-project-card"
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
            >
              <div className="ongoing-card-top">
                <span>{project.number} / PROJECT</span>
                <Clock3 size={15} />
              </div>

              <h3>{project.name}</h3>

              <p>{project.description}</p>

              <div className="project-tech-tags">
                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>

              <div className="ongoing-label">
                <span className="status-dot ongoing-dot" />
                IN PROGRESS
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <footer className="projects-bottom">
        MORE IDEAS. MORE EXPERIMENTS. ALWAYS BUILDING.
      </footer>
    </main>
  );
}
