
export const projects = [
  {
    slug: "disputeflow",
    number: "01",
    name: "DisputeFlow",
    category: "UPI DISPUTE INTELLIGENCE",

    tagline: "DETECT. TRIAGE. RESOLVE.",

    description:
      "A UPI dispute management engine that detects payment mismatches, automates complaint triage and tracks resolution deadlines with AI-assisted analysis.",

    overview:
      "DisputeFlow is a UPI dispute triage and proactive detection engine designed to identify payment inconsistencies, process customer complaints and manage dispute resolution workflows.",

    problem:
      "Payment disputes can involve checking multiple transaction records, understanding customer complaints and tracking resolution deadlines. Manual handling of these steps can make the process slow and difficult to manage.",

    solution:
      "DisputeFlow reconciles payer, bank and merchant records to identify mismatches and create dispute cases. It also accepts complaints in English and Hinglish, extracts relevant information using AI and tracks resolution deadlines. Core business decisions are handled through deterministic Java rules.",

    features: [
      {
        title: "Proactive payment reconciliation",
        description:
          "Compares payer, bank and merchant records to identify transaction mismatches.",
      },
      {
        title: "Rule-based dispute detection",
        description:
          "Uses Java business rules to detect inconsistencies and automatically create dispute cases.",
      },
      {
        title: "Complaint understanding",
        description:
          "Processes customer complaints in English and Hinglish.",
      },
      {
        title: "AI-assisted information extraction",
        description:
          "Uses Gemini to extract transaction amount, time, transaction ID and issue details from complaints.",
      },
      {
        title: "Duplicate complaint detection",
        description:
          "Identifies duplicate complaints and links them to existing cases.",
      },
      {
        title: "Deadline tracking",
        description:
          "Tracks dispute resolution deadlines and supports escalation of overdue cases.",
      },
    ],

    technologies: {
      frontend: ["React", "TypeScript"],
      backend: ["Java 21", "Spring Boot"],
      ai: ["Spring AI", "Gemini API"],
      database: ["PostgreSQL", "pgvector", "Redis"],
      testing: ["JUnit", "Testcontainers", "Locust"],
      devops: ["Docker", "GitHub Actions"],
    },

    architecture: [
      {
        title: "Frontend",
        subtitle: "React + TypeScript",
        description:
          "User interface for submitting complaints and viewing dispute cases.",
        type: "frontend",
      },
      {
        title: "Backend API",
        subtitle: "Java 21 + Spring Boot",
        description:
          "Handles REST APIs, request processing and application orchestration.",
        type: "backend",
      },
      {
        title: "Business Rules Engine",
        subtitle: "Java",
        description:
          "Performs transaction reconciliation, mismatch detection and dispute case creation.",
        type: "logic",
      },
      {
        title: "AI Processing",
        subtitle: "Spring AI + Gemini API",
        description:
          "Extracts structured information from customer complaints.",
        type: "ai",
      },
      {
        title: "Data Layer",
        subtitle: "PostgreSQL + pgvector + Redis",
        description:
          "Supports application persistence, vector storage and caching.",
        type: "database",
      },
    ],

    architectureFlow: [
      "React Frontend",
      "Spring Boot REST API",
      "Business Rules Engine",
      "PostgreSQL / Redis",
    ],

    github: "https://github.com/sriicodes/DisputeFlow",
    demo: "https://frontend-sri-codes.vercel.app/",
  },

  {
    slug: "snaplink",
    number: "02",
    name: "SnapLink",
    category: "URL SHORTENER",

    tagline: "SHORTER LINKS. SIMPLER SHARING.",

    description:
      "A URL shortening platform built with React and FastAPI, using Redis and PostgreSQL for backend functionality.",

    overview:
      "SnapLink is a URL shortening application that provides a simple interface for creating and sharing shorter links, supported by a dedicated backend service.",

    problem:
      "Long URLs can be inconvenient to share, manage and use across different platforms.",

    solution:
      "SnapLink provides a frontend for URL operations and a FastAPI backend supported by Redis and PostgreSQL.",

    features: [
      {
        title: "URL shortening",
        description:
          "Provides an interface for submitting URLs and generating shorter links.",
      },
      {
        title: "REST API backend",
        description:
          "Uses FastAPI to handle application requests and backend operations.",
      },
      {
        title: "Persistent storage",
        description:
          "Uses PostgreSQL for application data storage.",
      },
      {
        title: "Redis integration",
        description:
          "Integrates Redis into the backend architecture.",
      },
      {
        title: "Deployed application",
        description:
          "Frontend is deployed independently from the backend service.",
      },
    ],

    technologies: {
      frontend: ["React"],
      backend: ["Python", "FastAPI"],
      ai: [],
      database: ["PostgreSQL", "Redis"],
      testing: [],
      devops: ["Vercel", "Render"],
    },

    architecture: [
      {
        title: "Frontend",
        subtitle: "React",
        description:
          "Provides the user interface for URL operations.",
        type: "frontend",
      },
      {
        title: "Backend API",
        subtitle: "Python + FastAPI",
        description:
          "Processes URL-related requests and application logic.",
        type: "backend",
      },
      {
        title: "Cache Layer",
        subtitle: "Redis",
        description:
          "Provides caching support for backend operations.",
        type: "database",
      },
      {
        title: "Database",
        subtitle: "PostgreSQL",
        description:
          "Stores persistent application data.",
        type: "database",
      },
    ],

    architectureFlow: [
      "React Frontend",
      "FastAPI Backend",
      "Redis / PostgreSQL",
    ],

    github: "https://github.com/sriicodes/SnapLink",
    demo: "https://snaplink-frontend-eight.vercel.app/",
  },

  {
    slug: "autoflow",
    number: "03",
    name: "AutoFlow",
    category: "BUSINESS WORKFLOW AUTOMATION",

    tagline: "WORKFLOWS. AUTOMATED.",

    description:
      "A backend automation platform built to streamline business workflows through configurable rules, REST APIs, validation and automated testing.",

    overview:
      "AutoFlow is a backend-focused business automation application built with FastAPI. It provides API-driven workflow operations, business rule processing and automated testing.",

    problem:
      "Business processes often involve repetitive validation, order management and approval decisions that can benefit from structured automation.",

    solution:
      "AutoFlow provides REST APIs for workflow operations and applies validation and business rules to process requests. Automated tests verify the core application behaviour.",

    features: [
      {
        title: "REST API endpoints",
        description:
          "Provides 9 REST API endpoints for business workflow operations.",
      },
      {
        title: "Input validation",
        description:
          "Validates incoming requests before processing.",
      },
      {
        title: "Order management",
        description:
          "Supports order-related workflow operations.",
      },
      {
        title: "Approval classification",
        description:
          "Applies business rules to classify workflow approvals.",
      },
      {
        title: "Analytics dashboard",
        description:
          "Provides analytics with CSV export functionality.",
      },
      {
        title: "Automated testing",
        description:
          "Includes 22 automated tests with 100% core-rules coverage.",
      },
    ],

    technologies: {
      frontend: ["Web Interface"],
      backend: ["Python", "FastAPI"],
      ai: [],
      database: ["SQLite"],
      testing: ["pytest", "Playwright"],
      devops: ["Railway"],
    },

    architecture: [
      {
        title: "Web Interface",
        subtitle: "Frontend",
        description:
          "Provides access to business workflow operations.",
        type: "frontend",
      },
      {
        title: "API Layer",
        subtitle: "Python + FastAPI",
        description:
          "Exposes REST endpoints for workflow operations.",
        type: "backend",
      },
      {
        title: "Business Logic",
        subtitle: "Validation + Rules",
        description:
          "Handles request validation, order operations and approval classification.",
        type: "logic",
      },
      {
        title: "Data Layer",
        subtitle: "SQLite",
        description:
          "Stores application data.",
        type: "database",
      },
      {
        title: "Testing",
        subtitle: "pytest + Playwright",
        description:
          "Tests API functionality and application workflows.",
        type: "testing",
      },
    ],

    architectureFlow: [
      "Web Interface",
      "FastAPI REST APIs",
      "Validation + Business Rules",
      "SQLite Database",
    ],

    github: "https://github.com/sriicodes/AutoFlow",
    demo: "https://business-automation-system-production.up.railway.app/",
  },

  {
    slug: "portfolio",
    number: "04",
    name: "Personal Portfolio",
    category: "PERSONAL PROJECT",

    tagline: "A LITTLE SPACE ON THE INTERNET.",

    description:
      "An interactive developer portfolio featuring an AI-powered assistant to explore my work.",

    overview:
      "A personal developer portfolio designed to bring together projects, experience and contact information in one interactive website.",

    problem:
      "A traditional resume provides limited room to demonstrate projects, technical work and personal development.",

    solution:
      "The portfolio presents projects and experience through an interactive website, complemented by an AI-powered assistant that helps visitors explore the work.",

    features: [
      {
        title: "Interactive portfolio",
        description:
          "Presents personal information, projects and experience.",
      },
      {
        title: "AI-powered assistant",
        description:
          "Integrates Gemini API to support conversational exploration of the portfolio.",
      },
      {
        title: "Project showcase",
        description:
          "Displays project descriptions, technologies and external links.",
      },
      {
        title: "Responsive interface",
        description:
          "Uses a component-based interface with Tailwind CSS.",
      },
    ],

    technologies: {
      frontend: ["Next.js", "React", "TypeScript"],
      backend: ["Next.js API Routes"],
      ai: ["Gemini API"],
      database: [],
      testing: [],
      devops: ["Vercel", "Git"],
    },

    architecture: [
      {
        title: "Frontend",
        subtitle: "Next.js + React",
        description:
          "Renders the portfolio pages and interactive components.",
        type: "frontend",
      },
      {
        title: "Styling",
        subtitle: "Tailwind CSS",
        description:
          "Handles the interface styling and responsive layout.",
        type: "frontend",
      },
      {
        title: "API Layer",
        subtitle: "Next.js API Routes",
        description:
          "Handles server-side requests for the AI assistant.",
        type: "backend",
      },
      {
        title: "AI Integration",
        subtitle: "Gemini API",
        description:
          "Powers conversational responses from the portfolio assistant.",
        type: "ai",
      },
    ],

    architectureFlow: [
      "Next.js Portfolio",
      "Next.js API Route",
      "Gemini API",
      "Assistant Response",
    ],

    github: "https://github.com/sriicodes/Portfolio",
    demo: "",
  },
] as const;

export type Project = (typeof projects)[number];
