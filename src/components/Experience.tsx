"use client";

import { motion } from "framer-motion";

const stack = [
  {
    category: "Programming Languages",
    skills: ["Java", "Python", "JavaScript", "TypeScript", "SQL"],
  },
  
  {
    category: "Frontend Development",
    skills: [
      "React.js",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Tailwind CSS",
      "Framer Motion",
    ],
  },
  {
    category: "Backend Development",
    skills: [
      "Java",
      "Spring Boot",
      "Python",
      "FastAPI",
      "REST API",
      "Spring AI",
      "API Integration",
    ],
  },
  {
    category: "Databases and Caching",
    skills: ["MySQL", "PostgreSQL", "Redis", "SQLite", "pgvector"],
  },
  {
    category: "AI and Integration",
    skills: [
      "Gemini API",
      "Spring AI",
      "LLM Integration",
      "RAG",
      "Prompt Engineering",
    ],
  },
  {
    category: "Testing and Performance",
    skills: [
      "JUnit",
      "Testcontainers",
      "pytest",
      "Playwright",
      "Locust",
      "k6",
      "Postman",
    ],
  },
  {
    category: "Tools and Deployment",
    skills: [
      "Git",
      "Docker",
      "GitHub",
      "Docker",
      "Nginx",
      "Upstash",
      "Vercel",
      "Render",
      "Railway",
      "Claude Code",
      "Codex",
    ],
  },
];

const education = [
  {
    marker: "KIIT",
    degree: "B.Tech — Computer Science & Engineering",
    institution: "Kalinga Institute of Industrial Technology (KIIT)",
    period: "2023 — 2027",
    description:
      "Pursuing an undergraduate degree in Computer Science & Engineering, building a foundation in software development, programming, data structures and computer science.",
    tags: ["Bhubaneswar, Odisha", "Undergraduate"],
  },
  {
    marker: "XII",
    degree: "Class XII",
    institution: "Little Flower House",
    period: "2021 — 2022",
    description:
      "Higher Secondary Education with Physics, Chemistry and Mathematics.",
    tags: ["Varanasi, Uttar Pradesh", "CBSE (PCM)"],
  },
  {
    marker: "X",
    degree: "Class X",
    institution: "Little Flower House",
    period: "2019 — 2020",
    description: "Secondary Education.",
    tags: ["Varanasi, Uttar Pradesh", "CBSE"],
  },
];

export default function Experience() {
  return (
    <main className="profile-experience-page">
      {/* Header */}
      <header className="profile-experience-header">
        <h1>Journey so far</h1>

        <p>
          What I've learned, what I work with
          and where my journey in technology began.
        </p>
      </header>

      {/* Stack */}
      <section className="profile-stack-section">
        <div className="profile-section-heading">
          <div className="profile-section-title">
            <span className="profile-status-dot stack-dot" />
            <h2>Stack</h2>
            <span className="profile-section-count">
              {String(stack.length).padStart(2, "0")}
            </span>
          </div>

          <span className="profile-section-note">
            Technologies I work with
          </span>
        </div>

        <div className="profile-stack-grid">
          {stack.map((group, index) => (
            <motion.article
              className="profile-stack-card"
              key={group.category}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.35,
                delay: index * 0.06,
              }}
            >
              <h3>{group.category}</h3>

              <div className="profile-stack-tags">
                {group.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="profile-education-section">
        <div className="profile-section-heading">
          <div className="profile-section-title">
            <span className="profile-status-dot education-dot" />
            <h2>My education</h2>
            <span className="profile-section-count">03</span>
          </div>

          <span className="profile-section-note">
            Academic journey
          </span>
        </div>

        <div className="profile-education-timeline">
          {education.map((item, index) => (
            <motion.article
              className="profile-education-entry"
              key={item.marker}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.4,
                delay: index * 0.1,
              }}
            >
              <div className="profile-education-marker">
                {item.marker}
              </div>

              <div className="profile-education-content">
                <div className="profile-education-top">
                  <div>
                    <h3>{item.degree}</h3>
                    <p className="profile-education-institution">
                      {item.institution}
                    </p>
                  </div>

                  {item.period && (
                    <span className="profile-education-date">
                      {item.period}
                    </span>
                  )}
                </div>

                <p className="profile-education-description">
                  {item.description}
                </p>

                <div className="profile-education-tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="profile-experience-footer">
        LEARNING, BUILDING AND GETTING BETTER EVERY DAY.
      </footer>
    </main>
  );
}
