/** One part of how a project is built, such as a service or a model. */
export type Part = { label: string; note?: string };

export type Project = {
  slug: string;
  title: string;
  /** One line, shown in lists. */
  summary: string;
  description: string;
  /** Path under /public. */
  image: string;
  imageAlt: string;
  /** The part of the image to keep in view when it is cropped, as a CSS object-position. */
  imagePosition?: string;
  /** How it is built, from what goes in to what comes out. The parts of one stage sit side by side. */
  system: Part[][];
  domain: string;
  tags: string[];
  repoUrl: string;
  /** A running version visitors can open, when there is one. */
  liveUrl?: string;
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
    summary: "A market terminal for your own investments, built on free data, with an MCP server that lets Claude use it.",
    description:
      "A Bloomberg-style market terminal that runs on your own PC, built only on free data sources. One menu and one search lead to your holdings, a page for every stock, the markets and the US economy, with charts, trend checks, monthly buy zones, DCF valuation, SEC filings, options and live prices, in three layouts, dark or light. An MCP server gives Claude Code its data as seven read-only tools, and every weekday Claude writes a watchlist brief whose figures, dates and filing quotes are checked against their sources before it is saved. Answers, briefs and filing search are scored by evals with baselines a change must not fall below.",
    image: "/finterminal-stock-page.jpg",
    imageAlt:
      "FinTerminal's page for NVIDIA: a one-year price chart with buy zones, a list of stocks on the left, and its trend, valuation and next report on the right",
    system: [
      [{ label: "Free market data" }, { label: "SEC filings" }],
      [{ label: "Terminal", note: "Next.js on your own PC" }],
      [{ label: "MCP server", note: "7 read-only tools" }],
      [{ label: "Claude Code" }],
      [{ label: "Daily brief", note: "Checked against sources" }, { label: "Evals", note: "Baselines that must hold" }],
    ],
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
      "A web application built to counter the rise in cyber crime linked to social media by identifying and flagging toxic text. Users upload messages, tweets or other text, a fine-tuned BERT model scores it across six toxicity labels, and LIME highlights the words behind each score. The model is retrained through a versioned ML pipeline, and the app ships as a container to Kubernetes on Google Cloud through a GitLab CI/CD pipeline.",
    image: "/cybersafe-ai.jpg",
    imageAlt: "CyberSafe AI scoring a message across six toxicity labels, all non-toxic",
    system: [
      [{ label: "Messages" }, { label: "Tweets" }],
      [{ label: "Web app", note: "Django on Kubernetes" }],
      [{ label: "BERT model", note: "Fine-tuned" }],
      [{ label: "Toxicity scores", note: "Six labels" }, { label: "Highlighted words", note: "LIME" }],
    ],
    domain: "AI & ML Systems",
    tags: ["Django", "PyTorch", "Hugging Face", "BERT", "Docker", "Kubernetes", "GCP", "SQLite", "GitLab CI/CD"],
    repoUrl: "https://github.com/jitishp04/CyberSafeAI",
    liveUrl: "https://cybersafeai.site/",
    featured: true,
  },
  {
    slug: "voice-transcriber",
    title: "AI Voice Transcriber",
    summary: "A LiveKit voice agent that transcribes speech in real time and streams it to any client.",
    description:
      "A real-time transcription service for live calls. A LiveKit voice agent joins the room, transcribes each participant's speech with OpenAI's Realtime API and Whisper, and queues the text for a FastAPI WebSocket hub that broadcasts every transcript to connected clients, such as a dashboard or a logging service. It runs against a local LiveKit server, with a Pytest check for the OpenAI connection.",
    image: "/voice-agent.png",
    imageAlt:
      "LiveKit Agents Playground with the agent connected and the speaker's words transcribed live in the chat panel",
    system: [
      [{ label: "Live call" }],
      [{ label: "Voice agent", note: "LiveKit" }],
      [{ label: "Realtime API", note: "OpenAI" }, { label: "Whisper", note: "OpenAI" }],
      [{ label: "WebSocket hub", note: "FastAPI" }],
      [{ label: "Dashboard" }, { label: "Logging service" }],
    ],
    domain: "AI Agents & Real-Time Audio",
    tags: ["Python", "LiveKit", "OpenAI API", "FastAPI", "WebSocket", "Pytest"],
    repoUrl: "https://github.com/jitishp04/AI-voiceAgentForLiveKit",
  },
  {
    slug: "financial-data-pipeline",
    title: "Financial Data Pipeline",
    summary: "Real-time technical analysis dashboard for US equities.",
    description:
      "A financial data pipeline that computes technical indicators for 10–15 tickers in under 600 ms, served through an interactive Streamlit and Plotly dashboard with RSI, SMA and cross detection for US equities.",
    image: "/finance.jpg",
    imageAlt: "Screenshot of the technical analysis dashboard",
    system: [
      [{ label: "Market prices", note: "Yahoo Finance API" }],
      [{ label: "Pipeline", note: "Pandas and NumPy" }],
      [{ label: "RSI" }, { label: "SMA" }, { label: "Cross detection" }],
      [{ label: "Dashboard", note: "Streamlit and Plotly" }],
    ],
    domain: "Financial Data Science",
    tags: ["Python", "Streamlit", "Plotly", "Pandas", "NumPy", "Yahoo Finance API"],
    repoUrl: "https://github.com/jitishp04/Automated_TA_financial_portfolio_dashboard",
    liveUrl: "https://automatedtafinancialportfoliodashboard-zzadtdundd2kn3nf3nntnq.streamlit.app/",
  },
  {
    slug: "dentigo",
    title: "Dentigo",
    summary: "A distributed system that streamlines booking at dental clinics.",
    description:
      "A microservice-based digital health system with a web interface where patients search for available appointments, see them on an interactive map, and book or cancel appointments. Services communicate over MQTT, with every message encrypted using RSA-OAEP and AES-256-CTR. Built the patient web interface (Vue 3, deployed to Vercel from GitLab CI/CD) and the clinic service (TypeScript, PostgreSQL).",
    image: "/dentigo1.png",
    imageAlt: "Screenshot of the Dentigo patient web interface",
    system: [
      [{ label: "Patient web app", note: "Vue 3" }],
      [{ label: "Encrypted messages", note: "MQTT, RSA-OAEP, AES-256" }],
      [{ label: "Clinic service", note: "TypeScript" }],
      [{ label: "Appointments", note: "PostgreSQL" }],
    ],
    domain: "Distributed Systems",
    tags: ["TypeScript", "Vue.js", "MQTT", "Node.js", "PostgreSQL", "Docker", "GitLab CI/CD", "Vercel", "Tailwind CSS"],
    repoUrl: "https://github.com/jitishp04/DENTIGO",
    featured: true,
  },
  {
    slug: "offline-boarding-system",
    title: "Offline Boarding System",
    summary: "A local-first boarding pass scanner for gate agents that keeps working when the network drops.",
    description:
      "A local-first web app for airline gate agents. Agents scan boarding passes with the device camera and see boarded and not-boarded passengers side by side, and a FastAPI service rejects a second scan of the same pass with a 409 and a full-screen alert. Passenger data lives in a Couchbase Edge Server at the gate and reconciles with the central Couchbase Server through Sync Gateway once connectivity returns. The containerised stack runs locally on Polytope and was built phase by phase with Claude Code from a written spec.",
    image: "/offline-boarding.png",
    imageAlt:
      "Architecture diagram: the React app and FastAPI scan service at the gate, and a Couchbase Edge Server syncing through Sync Gateway to the central Couchbase Server",
    system: [
      [{ label: "Gate web app", note: "Scans with the camera" }],
      [{ label: "Scan service", note: "FastAPI, rejects repeats" }],
      [{ label: "Edge database", note: "Couchbase, at the gate" }],
      [{ label: "Sync Gateway", note: "When the network is back" }],
      [{ label: "Central database", note: "Couchbase Server" }],
    ],
    domain: "Local-First & Edge Systems",
    tags: ["React", "TypeScript", "FastAPI", "Couchbase", "Docker", "Tailwind CSS", "Claude Code"],
    repoUrl: "https://github.com/jitishp04/Offline_Boarding_System",
  },
  {
    slug: "portfolio",
    title: "Portfolio Website",
    summary: "This site: a fast, accessible Next.js portfolio with a humanoid hero driven by a live neural network.",
    description:
      "The site you are reading, designed around one idea: look inside. The home page opens on a photorealistic humanoid robot that opens up under the cursor to show the neural network moving its head, and every project cover opens the same way to show how the project is built. The robot is path-traced in Blender from Python scripts at 75 head poses, and a WebGL shader written from scratch blends those pictures into any pose in between. The network, also written from scratch, trains in the browser and solves the inverse kinematics that turn the head towards the cursor. Pages and themes change through the same lens with React view transitions, and the scroll effects are plain CSS, without an animation library. Everything works on phones, with a keyboard and with reduced motion. Every page is statically generated with Next.js, content lives in typed data files checked by Vitest, and every pull request runs lint, type checks, tests and a build in GitHub Actions before Vercel deploys it.",
    image: "/portfolio-poster.jpg",
    imageAlt:
      "The portfolio's dark home page: a photorealistic humanoid robot with a black visor stands in front of the name Jitish in letters as wide as the page",
    system: [
      [{ label: "Your cursor" }, { label: "Blender renders", note: "75 head poses" }],
      [{ label: "Neural net", note: "371 weights, learns live" }],
      [{ label: "Shader", note: "WebGL, blends the poses" }],
      [{ label: "The robot", note: "Looks back at you" }],
    ],
    domain: "Web & Frontend",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "WebGL", "Vitest", "GitHub Actions", "Vercel", "Claude Code"],
    repoUrl: "https://github.com/jitishp04/portfolio-v1",
  },
  {
    slug: "steering-wheel-algorithm",
    title: "Steering Wheel Algorithm",
    summary: "Real-time steering for a miniature car from camera and sensor data.",
    description:
      "A real-time algorithm in C++ that adjusts a miniature car's steering from cone detection in camera images with OpenCV, sensor data and angular velocity, using OpenDLV for data extraction and processing. It is built and tested in Docker by a GitLab CI/CD pipeline.",
    image: "/car.png",
    imageAlt: "Screenshot of the miniature car's camera feed and data processing",
    system: [
      [{ label: "Camera images" }, { label: "Sensor data" }],
      [{ label: "OpenDLV", note: "Reads both" }],
      [{ label: "Cone detection", note: "OpenCV" }, { label: "Angular velocity" }],
      [{ label: "Steering angle", note: "C++, in real time" }],
    ],
    domain: "Cyber-Physical Systems",
    tags: ["C++", "OpenCV", "OpenDLV", "CMake", "Docker", "GitLab CI/CD"],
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
    system: [
      [{ label: "Web app", note: "Vue.js" }],
      [{ label: "API", note: "Express.js on Node.js" }],
      [{ label: "Places nearby", note: "Google Maps API" }, { label: "Journals, checklists", note: "MongoDB" }],
    ],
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
    imagePosition: "50% 68%",
    system: [
      [{ label: "Home sensors" }],
      [{ label: "Wio Terminal", note: "Shows the readings" }],
      [{ label: "Messages", note: "MQTT" }],
      [{ label: "Android app", note: "Monitors and controls" }],
    ],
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
    image: "/snake-game.jpg",
    imageAlt: "The Snake Game's menu: new game, how to play, leaderboard and exit",
    system: [
      [{ label: "Player", note: "Sets the speed" }],
      [{ label: "Game", note: "Java" }],
      [{ label: "Window", note: "JavaFX" }, { label: "Music" }, { label: "Leaderboard" }],
    ],
    domain: "Desktop App",
    tags: ["Java", "JavaFX", "Maven"],
    repoUrl: "https://github.com/jitishp04/SnakeGame",
  },
] satisfies Project[];

/** Shown after the projects on /projects, as its own group in the index. */
export const coursework = [
  {
    slug: "research",
    title: "Thesis & reports",
    description: "Written research, including my bachelor thesis.",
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
    title: "Labs & assignments",
    description: "Hands-on work in machine learning, statistics, embedded systems and software architecture.",
    links: [
      {
        label: "Machine learning labs: regression to CNNs",
        url: "https://github.com/jitishp04/Software-Engineering-for-AI-Systems",
      },
      { label: "Statistics in R: regression & hypothesis tests", url: "https://github.com/jitishp04/R-Statisitics-Assignments" },
      { label: "Embedded systems: Arduino & C", url: "https://github.com/jitishp04/Embedded-Systems-Arduino-C-" },
      { label: "Software architecture", url: "https://github.com/jitishp04/Software-Architecture-Assignment" },
    ],
  },
] satisfies LinkCollection[];
