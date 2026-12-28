// ============================================================
//  EDIT THIS FILE to update all site content
// ============================================================

export const profile = {
  name: "Srinidhi Kulkarni",
  title: "Backend & Distributed Systems Engineer",
  about: [
    "I love understanding how systems scale, and how they really work beneath the abstractions.",
    "I contribute to open source from time to time, and I love reading engineering books."
  ],
  avatar: "assets/avatar-luffy.jpg",
  links: {
    github:   "https://github.com/Srinidhi444",
    linkedin: "https://www.linkedin.com/in/srinidhi-kulkarni-1326a92b8/",
    medium:   "https://medium.com/@kulkarnisrinidhi85",
    twitter:  "https://x.com/Srinidhi_kul"
  }
};

export const skills = [
  { category: "Languages",           items: ["Go", "TypeScript", "C++", "Python", "JavaScript"] },
  { category: "Distributed Systems", items: ["Raft Consensus", "Replication", "Write-Ahead Logs", "Leases & Heartbeats", "Pub/Sub"] },
  { category: "Backend",             items: ["Node.js", "Express.js", "WebSockets", "Microservices", "Prisma"] },
  { category: "Data",                items: ["PostgreSQL", "Redis", "MongoDB"] },
  { category: "Frontend",            items: ["React.js", "Next.js", "Tailwind CSS"] },
  { category: "Tools",               items: ["Docker", "Git", "GitHub", "Postman", "VS Code"] }
];

export const experiences = [
  {
    role: "Frontend Developer Intern",
    company: "Voxket AI",
    period: "Oct 2025 – Apr 2026 · 6 months",
    desc: "Developed and optimised user-facing interfaces for an AI workforce platform using Next.js, React.js, TypeScript, and Tailwind CSS. Built reusable UI components, integrated frontend applications with backend APIs, improved application responsiveness, contributed to AI-powered voice, chat, and workflow automation features, and published an npm package used by SBI Bank's website.",
    tags: ["Next.js", "React.js", "TypeScript", "Tailwind CSS", "npm"]
  }
];

// `emblem` picks the animated 3D model beside the card (see js/carousel.js):
//   "orderbook" | "raft" | "queue" | "bucket"
// `credit` is required for the Creative Commons photos, so keep it with the image.
export const projects = [
  {
    title: "Exchange Platform",
    subtitle: "Real-Time Matching Engine",
    tags: ["TypeScript", "Redis", "WebSockets", "TimescaleDB"],
    desc: "In-memory order books with price-time priority matching, balance locking, snapshot recovery and live depth and trade streams over WebSockets.",
    github: "https://github.com/Srinidhi444/Exchange",
    demo: { enabled: false, url: "" },
    image: "assets/image4.png",
    accent: "#19c98a",
    emblem: "orderbook"
  },
  {
    title: "Distributed KV Store",
    subtitle: "Raft Consensus from Scratch",
    tags: ["Go", "Raft", "WAL", "HTTP"],
    desc: "A replicated key-value store with leader election, log replication, quorum commits, linearizable reads and a checksummed write-ahead log. No external consensus library.",
    github: "https://github.com/Srinidhi444/Distributed-KV-Store",
    demo: { enabled: false, url: "" },
    image: "assets/project-kv-store.jpg",
    credit: { text: "Victor Grigas · CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Wikimedia_Foundation_Servers-8055_22.jpg" },
    accent: "#4aa8ff",
    emblem: "raft"
  },
  {
    title: "Reliable Job Queue",
    subtitle: "Durable Background Processing",
    tags: ["TypeScript", "PostgreSQL", "Prisma", "DLQ"],
    desc: "A PostgreSQL-backed queue with atomic job claiming, leases and heartbeats, exponential-backoff retries, crash recovery and a replayable dead letter queue.",
    github: "https://github.com/Srinidhi444/Reliable-Job-Queue",
    demo: { enabled: false, url: "" },
    image: "assets/project-job-queue.jpg",
    credit: { text: "Nicolas Lannuzel · CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Tanjong_Pagar_container_terminal_from_Asia_Square._(13947299293).jpg" },
    accent: "#ffa14a",
    emblem: "queue"
  },
  {
    title: "Rate Limiter Service",
    subtitle: "Distributed Token Bucket",
    tags: ["TypeScript", "Redis", "Lua", "Express"],
    desc: "A token bucket that runs as one atomic Redis Lua script, so every server instance shares the same limits without locks. Ships as Express middleware on npm.",
    github: "https://github.com/Srinidhi444/Rate-limiter-Service",
    demo: { enabled: true, label: "npm ↗", url: "https://www.npmjs.com/package/@srinidhi-kulkarni/rate-limiter" },
    image: "assets/project-rate-limiter.jpg",
    credit: { text: "Norbert Nagel · CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:A5_with_Frankfurt_airport_on_the_horizon_-_Autobahn_A5_mit_Flughafen_Frankfurt_am_Horizont_-_02.jpg" },
    accent: "#ff5d6c",
    emblem: "bucket"
  }
];

// Star counts are a snapshot from December 2026.
export const ossRepos = {
  p5:        { name: "processing/p5.js",           label: "p5.js",     stars: "24.6k" },
  headlamp:  { name: "kubernetes-sigs/headlamp",   label: "Headlamp",  stars: "7.8k" },
  nanocoder: { name: "Nano-Collective/nanocoder",  label: "Nanocoder", stars: "2.6k" },
  corsair:   { name: "corsairdev/corsair",         label: "Corsair",   stars: "15.5k" }
};

// Ordered by weight: technical depth and scope first, then the project's reach.
// The page shows them in exactly this order. tier: "major" | "notable" | "minor"
export const contributions = [
  { repo: "p5", pr: 9321, tier: "major", kind: "Refactor", title: "Make Geometry extend GeometryPart", add: 1641, del: 585,
    desc: "Reworked the core 3D geometry model so WebGL and WebGPU render fills and strokes from individual geometry parts, with less duplicated logic and single-part behaviour preserved." },
  { repo: "p5", pr: 9288, tier: "major", kind: "Feature", title: "SEGMENTED mode for true flat shading", add: 606, del: 8,
    desc: "Added a public shading mode that duplicates only the vertices shared between triangles, keeping stroke edges and per-vertex attributes intact." },
  { repo: "headlamp", pr: 8235, tier: "major", kind: "Go backend", title: "Revalidate SPA index after logout", add: 145, del: 0,
    desc: "Fixed the Kubernetes web UI serving a stale cached app shell after OAuth2-Proxy logout, with regression tests for base URLs, Brotli assets, HEAD and 304 responses." },
  { repo: "nanocoder", pr: 1812, tier: "major", kind: "Performance", title: "Cache preferences and configuration reads", add: 708, del: 20,
    desc: "Removed repeated synchronous file reads and JSON parsing during streamed responses by adding caches with proper invalidation." },
  { repo: "corsair", pr: 1831, tier: "major", kind: "Feature", title: "Add the Coassemble integration", add: 1829, del: 0,
    desc: "Built a complete provider: authenticated client, four endpoint groups, Zod schemas, rate-limit and auth error handling, and tests." },
  { repo: "p5", pr: 9233, tier: "major", kind: "Fix", title: "Preserve vertex attributes with smooth normals", add: 141, del: 38,
    desc: "Stopped computeNormals(SMOOTH) from merging vertices by position, which had been discarding per-vertex data such as UVs." },
  { repo: "nanocoder", pr: 2288, tier: "notable", kind: "Fix", title: "Preserve string parameters in XML tool calls", add: 283, del: 10,
    desc: "Made the parser use each tool's schema, so string arguments that look like JSON are no longer silently converted." },
  { repo: "nanocoder", pr: 2220, tier: "notable", kind: "Fix", title: "Prevent false-positive tool support detection", add: 158, del: 65,
    desc: "Generic HTTP 400s no longer mark a model as lacking native tool calling and push it onto the XML fallback." },
  { repo: "nanocoder", pr: 1701, tier: "notable", kind: "Fix", title: "Support Windows language server shims", add: 251, del: 24,
    desc: "Fixed discovery and startup of npm-installed .cmd language servers, with new tests running in the Windows CI job." },
  { repo: "nanocoder", pr: 1766, tier: "notable", kind: "Security", title: "Keep runtime files out of git", add: 388, del: 3,
    desc: "Prevents checkpoint conversations, timeline snapshots and daemon files from being committed by accident." },
  { repo: "corsair", pr: 1883, tier: "notable", kind: "Fix", title: "Convert GitHub write bodies to snake_case", add: 139, del: 2,
    desc: "Release and review-comment options that the GitHub API had been ignoring now take effect across POST, PUT and PATCH." },
  { repo: "corsair", pr: 1882, tier: "notable", kind: "Fix", title: "Correct Jira pagination and creation dates", add: 246, del: 6,
    desc: "Moved search to token-based pagination and synced real issue creation dates instead of the current time." },
  { repo: "p5", pr: 9271, tier: "notable", kind: "API design", title: "Introduce KEEP_CONNECTIONS, deprecate FLAT", add: 88, del: 12,
    desc: "Gave a misleading shading constant a clearer name while keeping existing sketches working." },
  { repo: "nanocoder", pr: 1764, tier: "notable", kind: "Fix", title: "Clearer provider connection errors", add: 326, del: 24,
    desc: "Network, DNS and malformed-URL failures now give distinct, actionable messages with credentials stripped from URLs." },
  { repo: "nanocoder", pr: 1843, tier: "notable", kind: "Performance", title: "Lazy-load yaml and cli-table3", add: 168, del: 3,
    desc: "Startup now loads 83 fewer modules (1,504 to 1,421)." },
  { repo: "nanocoder", pr: 1860, tier: "minor", kind: "Performance", title: "Lazy-load the welcome banner libraries", add: 486, del: 97,
    desc: "Deferred 43 modules from the startup import graph, with a lightweight text fallback." },
  { repo: "nanocoder", pr: 1743, tier: "minor", kind: "Fix", title: "Respect the configured cwd in the VS Code extension", add: 217, del: 22,
    desc: "One shared resolver now covers process startup, sessions, settings and file mentions." },
  { repo: "nanocoder", pr: 1793, tier: "minor", kind: "Cleanup", title: "Remove unused logging dependencies", add: 10, del: 104,
    desc: "Dropped three unused runtime dependencies, an estimated 11.2 MB from the production install." },
  { repo: "corsair", pr: 1850, tier: "minor", kind: "Fix", title: "Use Spotify's current-user playlists endpoint", add: 57, del: 3,
    desc: "Listing your own playlists without a user ID now calls the right endpoint." },
  { repo: "p5", pr: 9446, tier: "minor", kind: "Tests", title: "Windows-compatible visual test names", add: 2, del: 2,
    desc: "Renamed screenshot folders whose names are not valid on Windows." },
  { repo: "p5", pr: 9501, tier: "minor", kind: "Docs", title: "Document geometry parts and deprecated properties", add: 60, del: 12, status: "draft",
    desc: "Reference documentation for the new parts API, following up on the geometry refactor." }
];

export const blogs = [
  {
    title: "Database Internals (Part 3): Transactions, Buffer Management and Recovery",
    desc: "How databases handle transactions, manage buffers and recover from crashes.",
    date: "2026-12",
    url: "https://medium.com/@kulkarnisrinidhi85/database-internals-part-3-how-databases-handle-transactions-buffer-management-and-recovery-24994256dc14"
  },
  {
    title: "Database Internals (Part 2): Pages, Cells and B-Tree Internals",
    desc: "How databases store data on disk.",
    date: "2026-12",
    url: "https://medium.com/@kulkarnisrinidhi85/database-internals-part-2-how-databases-store-data-on-disk-pages-cells-and-b-tree-internals-ad4335e01602"
  },
  {
    title: "Database Internals (Part 1): Storage Engines and B-Trees",
    desc: "How databases store and retrieve data.",
    date: "2026-11",
    url: "https://medium.com/@kulkarnisrinidhi85/how-databases-store-and-retrieve-data-understanding-storage-engines-and-b-trees-c4fc98af3675"
  },
  {
    title: "Building a Distributed Key-Value Store with Raft Consensus",
    desc: "Elections, log replication, commitment, recovery, linearizable reads and failure scenarios.",
    date: "2026-10",
    url: "https://medium.com/@kulkarnisrinidhi85/building-a-distributed-key-value-store-with-raft-consensus-9e0292bd43b5"
  },
  {
    title: "What Actually Goes Wrong Without Transactions",
    desc: "The problems transactions solve, and how databases fix them.",
    date: "2026-09",
    url: "https://medium.com/@kulkarnisrinidhi85/what-actually-goes-wrong-without-transactions-and-how-databases-fix-it-4ef5413ac805"
  },
  {
    title: "Partitioning Explained",
    desc: "How distributed systems split data without falling over.",
    date: "2026-09",
    url: "https://medium.com/@kulkarnisrinidhi85/partitioning-explained-how-distributed-systems-split-data-without-falling-over-aab09b2bf9a4"
  },
  {
    title: "Replication in Distributed Systems",
    desc: "From single-leader to leaderless replication.",
    date: "2026-09",
    url: "https://medium.com/@kulkarnisrinidhi85/replication-in-distributed-systems-from-single-leader-to-leaderless-replication-023d9364f4d1"
  },
  {
    title: "Bloom Filters Explained",
    desc: "How they work, why they're fast, and where they fit in real systems.",
    date: "2026-08",
    url: "https://medium.com/@kulkarnisrinidhi85/bloom-filters-explained-how-they-work-why-theyre-fast-and-where-they-fit-in-real-systems-51526144f70d"
  },
  {
    title: "Building a Reliable Background Job Queue with PostgreSQL",
    desc: "The engineering behind a durable background job queue.",
    date: "2026-08",
    url: "https://medium.com/@kulkarnisrinidhi85/building-a-reliable-background-job-queue-with-postgresql-understanding-the-engineering-behind-it-c488dccdfb62"
  },
  {
    title: "Building a Low-Latency Exchange from Scratch",
    desc: "Deep dive into order books, live matching flow, trade broadcasts, and backend architecture decisions.",
    date: "2026-06",
    url: "https://medium.com/@kulkarnisrinidhi85/building-a-low-latency-exchange-architecture-orderbook-and-real-time-trading-flow-dc46398d4fc5"
  }
];

// status: "completed" | "reading"
export const books = [
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    status: "completed",
    cover: "assets/book-ddia.jpg"
  },
  {
    title: "Database Internals",
    author: "Alex Petrov",
    status: "reading",
    cover: "assets/book-dbi.jpg"
  }
];
