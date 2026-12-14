export type Project = {
  slug: string;
  title: string;
  /** One line, shown in lists. */
  summary: string;
  description: string;
  /** Path under /public. */
  image: string;
  imageAlt: string;
  /** Portrait images are shown whole instead of cropped. */
  imageFit?: "cover" | "contain";
  domain: string;
  tags: string[];
  repoUrl: string;
  featured?: boolean;
};

export type LinkCollection = {
  slug: string;
  title: string;
  description: string;
  links: { label: string; url: string }[];
};

export const projects = [
  {
    slug: "finterminal",
    title: "FinTerminal",
    summary: "A market terminal on free data, with an MCP server that lets Claude research it.",
    description:
      "A Bloomberg-style market terminal built only on free data sources: 24 functions from one command bar for US stocks and ETFs, world indices, FX, crypto, commodities, SEC fundamentals and filings, and US macro and rates. An MCP server gives Claude Code its data as read-only tools, and every weekday Claude writes a watchlist brief whose figures, dates and filing quotes are checked against their sources before it is saved. Answers, briefs and filing search are scored by evals with baselines a change must not fall below.",
    image: "/finterminal.jpg",
    imageAlt:
      "FinTerminal's four panels: a thesis-check chart for NVIDIA, index valuations, Apple's financial statements and live crypto prices",
    domain: "Financial Data & AI Agents",
    tags: ["Next.js", "TypeScript", "MCP", "Claude Code", "Tailwind CSS", "TanStack Query", "Vitest", "GitHub Actions"],
    repoUrl: "https://github.com/jitishp04/FinTerminal",
    featured: true,
  },
  {
    slug: "cybersafe-ai",
    title: "CyberSafe AI",
    summary: "An AI-powered web application for identifying and flagging toxic content.",
    description:
      "A web application built to counter the rise in cyber crime linked to social media by identifying and flagging toxic text. Users upload messages, tweets or other text, and a fine-tuned BERT model scores it for toxicity.",
    image: "/cyberSafeAi.png",
    imageAlt: "Screenshot of the CyberSafe AI web app",
    domain: "AI & ML Systems",
    tags: ["Django", "BERT", "Docker", "Kubernetes", "GCP", "SQLite", "GitLab CI/CD"],
    repoUrl: "https://github.com/jitishp04/CyberSafeAI",
    featured: true,
  },
  {
    slug: "financial-data-pipeline",
    title: "Financial Data Pipeline",
    summary: "Real-time technical analysis dashboard for US equities.",
    description:
      "A financial data pipeline that computes technical indicators for 10–15 tickers in under 600 ms, served through an interactive Streamlit and Plotly dashboard with RSI, SMA and cross detection for US equities.",
    image: "/finance.jpg",
    imageAlt: "Screenshot of the technical analysis dashboard",
    domain: "Financial Data Science",
    tags: ["Python", "Streamlit", "Plotly", "Pandas", "NumPy", "Yahoo Finance API"],
    repoUrl: "https://github.com/jitishp04/Automated_TA_financial_portfolio_dashboard",
  },
  {
    slug: "dentigo",
    title: "Dentigo",
    summary: "A distributed system that streamlines booking at dental clinics.",
    description:
      "A microservice-based digital health system with a web interface where patients search for available appointments, see them on an interactive map, and book or cancel appointments. Services communicate over MQTT.",
    image: "/dentigo1.png",
    imageAlt: "Screenshot of the Dentigo patient web interface",
    domain: "Distributed Systems",
    tags: ["MQTT", "Node.js", "Docker", "PostgreSQL", "GitLab CI/CD", "Vue.js", "Tailwind CSS"],
    repoUrl: "https://github.com/jitishp04/DENTIGO",
    featured: true,
  },
  {
    slug: "steering-wheel-algorithm",
    title: "Steering Wheel Algorithm",
    summary: "Real-time steering for a miniature car from camera and sensor data.",
    description:
      "A real-time algorithm in C++ that adjusts a miniature car's steering from cone detection in camera images, sensor data and angular velocity, using OpenDLV for data extraction and processing.",
    image: "/car.png",
    imageAlt: "Screenshot of the miniature car's camera feed and data processing",
    domain: "Cyber-Physical Systems",
    tags: ["C++", "OpenDLV", "CMake", "Docker"],
    repoUrl: "https://github.com/jitishp04/steering-wheel-algorithm",
  },
  {
    slug: "travel-buddy",
    title: "Travel Buddy",
    summary: "A full-stack travel planner for discovering places and keeping journals.",
    description:
      "A full-stack travel web app for finding places to visit nearby with the Google Maps API, and keeping travel journals and checklists.",
    image: "/travel-buddy.png",
    imageAlt: "Screenshot of the Travel Buddy landing page",
    domain: "Full-Stack Web",
    tags: ["Vue.js", "Express.js", "Node.js", "MongoDB", "Google Maps API", "Postman"],
    repoUrl: "https://github.com/jitishp04/Travel-Buddy",
  },
  {
    slug: "home4u",
    title: "Home4U",
    summary: "A smart-home system on the Wio Terminal, controlled from an Android app.",
    description:
      "A smart-home system for monitoring home security from a distance and controlling devices at home. Sensor data is collected and displayed on a Wio Terminal, connected to an Android app.",
    image: "/WioTerminalSetupImage.jpg",
    imageAlt: "Photo of the Wio Terminal and sensors wired up for Home4U",
    imageFit: "contain",
    domain: "IoT & Android",
    tags: ["Arduino", "Android Studio", "MQTT", "Node.js", "Docker", "Gradle", "SQLite", "Figma"],
    repoUrl: "https://github.com/jitishp04/Home4U",
  },
  {
    slug: "snake-game",
    title: "Snake Game",
    summary: "The classic snake game rebuilt in JavaFX with music and a leaderboard.",
    description:
      "A desktop snake game with a GUI, music and a leaderboard. Players from beginner to expert can set the snake's speed.",
    image: "/snake1.png",
    imageAlt: "Screenshot of the Snake Game",
    domain: "Desktop App",
    tags: ["Java", "JavaFX", "Maven"],
    repoUrl: "https://github.com/jitishp04/SnakeGame",
  },
] satisfies Project[];

export const archive = [
  {
    slug: "research",
    title: "Reports & research",
    description: "Thesis and written research from my degree.",
    links: [
      {
        label: "Bachelor thesis",
        url: "https://github.com/jitishp04/Research-Papers/blob/main/Final%20Thesis(merged).docx%20(1).pdf",
      },
      {
        label: "Change management report",
        url: "https://github.com/jitishp04/Research-Papers/blob/main/ChangeManagement.pdf",
      },
      {
        label: "Software development methodologies",
        url: "https://github.com/jitishp04/Research-Papers/blob/main/SoftwareDevelopmentMethodologies.pdf",
      },
    ],
  },
  {
    slug: "labs",
    title: "Labs & coursework",
    description: "Coding labs and assignments.",
    links: [
      { label: "Software engineering for AI systems", url: "https://github.com/jitishp04/Software-Engineering-for-AI-Systems" },
      { label: "Embedded systems: Arduino & C", url: "https://github.com/jitishp04/Embedded-Systems-Arduino-C-" },
      { label: "Software architecture", url: "https://github.com/jitishp04/Software-Architecture-Assignment" },
    ],
  },
] satisfies LinkCollection[];
