
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
} from "lucide-react";
import { projects, type Project } from "../data/projects";

type ProjectDetailsProps = {
  project: Project;
};

type DiagramNode = {
  id: string;
  x: number;
  y: number;
  w: number;
  title: string;
  subtitle: string;
};

type DiagramEdge = {
  from: string;
  to: string;
  direction?: "vertical" | "horizontal";
};

const diagrams: Record<
  string,
  { nodes: DiagramNode[]; edges: DiagramEdge[]; height: number }
> = {
  disputeflow: {
    height: 650,
    nodes: [
      {
        id: "records",
        x: 252,
        y: 20,
        w: 216,
        title: "Transaction Records",
        subtitle: "Payer, bank and merchant data",
      },
      {
        id: "backend",
        x: 252,
        y: 130,
        w: 216,
        title: "Spring Boot Backend",
        subtitle: "Core application layer",
      },
      {
        id: "rules",
        x: 55,
        y: 270,
        w: 216,
        title: "Reconciliation & Rules",
        subtitle: "Deterministic validation",
      },
      {
        id: "ai",
        x: 449,
        y: 270,
        w: 216,
        title: "AI Complaint Processing",
        subtitle: "Gemini extraction",
      },
      {
        id: "cases",
        x: 252,
        y: 410,
        w: 216,
        title: "Dispute Case Management",
        subtitle: "Case creation and tracking",
      },
      {
        id: "storage",
        x: 252,
        y: 540,
        w: 216,
        title: "Data Storage",
        subtitle: "PostgreSQL, pgvector and Redis",
      },
    ],
    edges: [
      { from: "records", to: "backend" },
      { from: "backend", to: "rules" },
      { from: "backend", to: "ai" },
      { from: "rules", to: "cases" },
      { from: "ai", to: "cases" },
      { from: "cases", to: "storage" },
    ],
  },

  snaplink: {
    height: 560,
    nodes: [
      {
        id: "input",
        x: 252,
        y: 20,
        w: 216,
        title: "URL Input",
        subtitle: "User submits a long URL",
      },
      {
        id: "frontend",
        x: 252,
        y: 130,
        w: 216,
        title: "React Frontend",
        subtitle: "User interface",
      },
      {
        id: "api",
        x: 252,
        y: 240,
        w: 216,
        title: "FastAPI Backend",
        subtitle: "API and URL processing",
      },
      {
        id: "redis",
        x: 55,
        y: 390,
        w: 216,
        title: "Redis",
        subtitle: "Fast URL lookups",
      },
      {
        id: "postgres",
        x: 449,
        y: 390,
        w: 216,
        title: "PostgreSQL",
        subtitle: "Persistent URL data",
      },
    ],
    edges: [
      { from: "input", to: "frontend" },
      { from: "frontend", to: "api" },
      { from: "api", to: "redis" },
      { from: "api", to: "postgres" },
    ],
  },

  autoflow: {
    height: 660,
    nodes: [
      {
        id: "form",
        x: 252,
        y: 15,
        w: 216,
        title: "Order Form",
        subtitle: "Incoming order details",
      },
      {
        id: "api",
        x: 252,
        y: 125,
        w: 216,
        title: "FastAPI Backend",
        subtitle: "REST API endpoints",
      },
      {
        id: "validation",
        x: 55,
        y: 265,
        w: 216,
        title: "Input Validation",
        subtitle: "Request validation",
      },
      {
        id: "logging",
        x: 449,
        y: 265,
        w: 216,
        title: "Logging & Error Handling",
        subtitle: "Application monitoring",
      },
      {
        id: "rules",
        x: 252,
        y: 405,
        w: 216,
        title: "Business Rules Engine",
        subtitle: "Order classification",
      },
      {
        id: "calculations",
        x: 252,
        y: 515,
        w: 216,
        title: "Order Calculations",
        subtitle: "Workflow processing",
      },
      {
        id: "database",
        x: 252,
        y: 625,
        w: 216,
        title: "SQLite Database",
        subtitle: "Application data",
      },
      {
        id: "analytics",
        x: 55,
        y: 765,
        w: 216,
        title: "Analytics & Metrics",
        subtitle: "Reporting data",
      },
      {
        id: "dashboard",
        x: 449,
        y: 765,
        w: 216,
        title: "Dashboard & CSV Reports",
        subtitle: "Data presentation and export",
      },
    ],
    edges: [
      { from: "form", to: "api" },
      { from: "api", to: "validation" },
      { from: "api", to: "logging" },
      { from: "validation", to: "rules" },
      { from: "rules", to: "calculations" },
      { from: "calculations", to: "database" },
      { from: "database", to: "analytics" },
      { from: "analytics", to: "dashboard", direction: "horizontal" },
    ],
  },

  portfolio: {
    height: 570,
    nodes: [
      {
        id: "visitor",
        x: 252,
        y: 20,
        w: 216,
        title: "Portfolio Visitor",
        subtitle: "User interaction",
      },
      {
        id: "next",
        x: 252,
        y: 130,
        w: 216,
        title: "Next.js Application",
        subtitle: "Frontend and routing",
      },
      {
        id: "pages",
        x: 55,
        y: 270,
        w: 216,
        title: "Portfolio Pages",
        subtitle: "Projects and experiences",
      },
      {
        id: "chat",
        x: 449,
        y: 270,
        w: 216,
        title: "AI Chat Interface",
        subtitle: "Interactive assistant",
      },
      {
        id: "route",
        x: 449,
        y: 410,
        w: 216,
        title: "Next.js API Route",
        subtitle: "Server-side API handling",
      },
      {
        id: "gemini",
        x: 449,
        y: 520,
        w: 216,
        title: "Gemini API",
        subtitle: "AI response generation",
      },
    ],
    edges: [
      { from: "visitor", to: "next" },
      { from: "next", to: "pages" },
      { from: "next", to: "chat" },
      { from: "chat", to: "route" },
      { from: "route", to: "gemini" },
    ],
  },
};

function ArchitectureDiagram({ project }: { project: Project }) {
  const diagram = diagrams[project.slug];

  if (!diagram) {
    return (
      <div className="architecture-diagram">
        <div className="architecture-flow-list">
          {project.architectureFlow.map((step, index) => (
            <div className="architecture-flow-item" key={`${step}-${index}`}>
              <div className="architecture-flow-node">
                <span className="architecture-flow-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="architecture-flow-title">{step}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const nodeHeight = 65;

  const getNode = (id: string) =>
    diagram.nodes.find((node) => node.id === id)!;

  const getEdgePath = (edge: DiagramEdge) => {
    const from = getNode(edge.from);
    const to = getNode(edge.to);

    if (edge.direction === "horizontal") {
      const startX = from.x + from.w;
      const startY = from.y + nodeHeight / 2;
      const endX = to.x;
      const endY = to.y + nodeHeight / 2;

      return `M ${startX} ${startY} H ${endX}`;
    }

    const fromCenterX = from.x + from.w / 2;
    const toCenterX = to.x + to.w / 2;

    // Direct vertical connection for centered nodes.
    if (Math.abs(fromCenterX - toCenterX) < 1) {
      return `M ${fromCenterX} ${from.y + nodeHeight} V ${to.y}`;
    }

    // Branch connector: leave the source at its bottom,
    // travel to a clear midpoint, then enter the destination at its top.
    const startX = fromCenterX;
    const startY = from.y + nodeHeight;
    const endX = toCenterX;
    const endY = to.y;
    const midY = startY + (endY - startY) / 2;

    return `M ${startX} ${startY} V ${midY} H ${endX} V ${endY}`;
  };

  return (
    <div className="architecture-diagram">
      <svg
        className="architecture-svg"
        viewBox={`0 0 720 ${diagram.height}`}
        role="img"
        aria-label={`${project.name} system architecture`}
      >
        <defs>
          <marker
            id={`arrow-${project.slug}`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path
              d="M 0 0 L 10 5 L 0 10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </marker>
        </defs>

        {/* Draw all connectors before nodes so they never cross over boxes. */}
        <g className="architecture-edges">
          {diagram.edges.map((edge, index) => (
            <path
              key={`${edge.from}-${edge.to}-${index}`}
              d={getEdgePath(edge)}
              className="architecture-edge"
              markerEnd={`url(#arrow-${project.slug})`}
            />
          ))}
        </g>

        {/* Draw nodes above connector lines. */}
        <g className="architecture-nodes">
          {diagram.nodes.map((node) => (
            <g
              key={node.id}
              className="architecture-svg-node"
              transform={`translate(${node.x}, ${node.y})`}
            >
              <rect
                width={node.w}
                height={nodeHeight}
                rx="5"
              />

              <text
                x={node.w / 2}
                y="27"
                textAnchor="middle"
                className="architecture-svg-title"
              >
                {node.title}
              </text>

              <text
                x={node.w / 2}
                y="47"
                textAnchor="middle"
                className="architecture-svg-subtitle"
              >
                {node.subtitle}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

export default function ProjectDetails({
  project,
}: ProjectDetailsProps) {
  const currentIndex = projects.findIndex(
    (item) => item.slug === project.slug
  );

  const previousProject =
    currentIndex > 0 ? projects[currentIndex - 1] : null;

  const nextProject =
    currentIndex < projects.length - 1
      ? projects[currentIndex + 1]
      : null;

  const technologyGroups = [
    { key: "frontend", label: "Frontend" },
    { key: "backend", label: "Backend" },
    { key: "ai", label: "AI / LLM" },
    { key: "database", label: "Database" },
    { key: "testing", label: "Testing" },
    { key: "devops", label: "DevOps & Tools" },
  ] as const;

  return (
    <main className="project-detail-page">
      <div className="project-detail-container">
        <Link href="/projects" className="project-back-link">
          <ArrowLeft size={15} />
          <span>Back to projects</span>
        </Link>

        <motion.header
          className="project-detail-header"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <p className="project-detail-number">
            PROJECT {project.number}
          </p>

          <h1>{project.name}</h1>

          <p className="project-detail-tagline">
            {project.tagline}
          </p>

          <p className="project-detail-description">
            {project.description}
          </p>

          <div className="project-detail-links">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-link"
              >
                <Code2 size={15} />
                GitHub
                <ArrowUpRight size={14} />
              </a>
            )}

            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-link"
              >
                Live Demo
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </motion.header>

        <section className="project-detail-section">
          <p className="project-section-label">01 / OVERVIEW</p>
          <h2>About the project</h2>

          <p className="project-section-description">
            {project.overview}
          </p>

          <div className="project-problem-solution">
            <div>
              <h3>The problem</h3>
              <p>{project.problem}</p>
            </div>

            <div>
              <h3>The solution</h3>
              <p>{project.solution}</p>
            </div>
          </div>
        </section>

        <section className="project-detail-section">
          <p className="project-section-label">02 / ARCHITECTURE</p>
          <h2>How it works</h2>

          <p className="project-section-description">
            A high-level view of the system workflow and its components.
          </p>

          <ArchitectureDiagram project={project} />
        </section>

        <section className="project-detail-section">
          <p className="project-section-label">03 / TECHNOLOGY</p>
          <h2>Technology stack</h2>

          <div className="project-tech-list">
            {technologyGroups.map((group) => {
              const technologies = project.technologies[group.key];

              if (!technologies?.length) return null;

              return (
                <div className="project-tech-row" key={group.key}>
                  <h3>{group.label}</h3>
                  <p>{technologies.join(" · ")}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="project-detail-section">
          <p className="project-section-label">04 / FEATURES</p>
          <h2>What it does</h2>

          <div className="project-features-list">
            {project.features.map((feature, index) => (
              <div className="project-feature-row" key={feature.title}>
                <span className="project-feature-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="project-detail-section project-explore-section">
          <p className="project-section-label">05 / EXPLORE</p>
          <h2>Explore the project</h2>

          <div className="project-detail-links">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-link"
              >
                <Code2 size={15} />
                View source code
                <ArrowUpRight size={14} />
              </a>
            )}

            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-link"
              >
                View live project
                <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </section>

        <nav className="project-detail-navigation">
          {previousProject ? (
            <Link
              href={`/projects/${previousProject.slug}`}
              className="project-navigation-link"
            >
              <span>Previous project</span>
              <strong>{previousProject.name}</strong>
              <ArrowLeft size={16} />
            </Link>
          ) : (
            <div />
          )}

          {nextProject && (
            <Link
              href={`/projects/${nextProject.slug}`}
              className="project-navigation-link project-navigation-next"
            >
              <span>Next project</span>
              <strong>{nextProject.name}</strong>
              <ArrowRight size={16} />
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
