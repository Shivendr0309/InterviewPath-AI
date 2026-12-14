const ROLE_PROFILES = {
  "Full Stack Developer": {
    category: "Software Engineering",
    skills: [
      ["JavaScript", ["javascript", "js", "ecmascript"], "Core language for browser and server-side development.", "Build a small feature using async/await, closures and error handling."],
      ["React", ["react", "react.js"], "Component-driven frontend development.", "Build a responsive dashboard with reusable components and hooks."],
      ["Node.js", ["node.js", "nodejs", "node"], "JavaScript runtime for backend services.", "Create a Node API with validation, error handling and logging."],
      ["Express.js", ["express", "express.js"], "HTTP routing and middleware for Node.js.", "Implement REST endpoints with middleware and centralized errors."],
      ["REST APIs", ["rest", "rest api", "rest apis", "api development"], "Resource-oriented API design and integration.", "Design CRUD endpoints with status codes, pagination and validation."],
      ["MongoDB", ["mongodb", "mongo"], "Document database modelling and querying.", "Model related data and practise indexes and aggregation."],
      ["SQL", ["sql", "mysql", "postgresql", "postgres"], "Relational querying and data modelling.", "Practise joins, grouping, subqueries and indexes."],
      ["Authentication", ["jwt", "authentication", "authorization", "bcrypt", "oauth"], "Secure identity and access control.", "Implement hashed passwords, JWT sessions and role-based authorization."],
      ["HTML & CSS", ["html", "css", "tailwind", "responsive design"], "Accessible and responsive interface foundations.", "Create an accessible responsive page with semantic HTML and CSS."],
      ["Git", ["git", "github", "version control"], "Collaborative version control workflow.", "Practise feature branches, pull requests and resolving conflicts."],
      ["Data Structures & Algorithms", ["dsa", "data structures", "algorithms", "arrays", "trees", "graphs"], "Problem solving and complexity analysis.", "Solve array, tree and graph problems and explain time-space complexity."],
      ["Testing", ["testing", "jest", "vitest", "unit testing", "integration testing"], "Confidence in application behaviour.", "Write unit and API integration tests for a feature."]
    ]
  },
  "Frontend Developer": {
    category: "Software Engineering",
    skills: [
      ["JavaScript", ["javascript", "js", "ecmascript"], "Browser programming and asynchronous behaviour.", "Practise closures, promises, event loop and DOM events."],
      ["TypeScript", ["typescript", "ts"], "Typed JavaScript for maintainable applications.", "Convert a small React feature to TypeScript with strict types."],
      ["React", ["react", "react.js"], "Component-driven UI development.", "Build a reusable component system using hooks."],
      ["HTML & CSS", ["html", "css", "tailwind", "responsive design"], "Semantic, accessible and responsive interfaces.", "Build a responsive page with semantic markup and keyboard support."],
      ["State Management", ["redux", "context api", "zustand", "state management"], "Predictable application state.", "Manage shared state and asynchronous loading/error states."],
      ["Web Performance", ["web vitals", "performance", "lazy loading", "optimization"], "Fast rendering and efficient assets.", "Measure a page and improve its largest performance bottleneck."],
      ["Accessibility", ["accessibility", "a11y", "aria", "wcag"], "Inclusive interfaces for diverse users.", "Audit keyboard navigation, labels, contrast and semantic structure."],
      ["API Integration", ["rest", "rest api", "axios", "fetch", "api integration"], "Reliable communication with backend services.", "Implement API loading, empty, success and error states."],
      ["Git", ["git", "github", "version control"], "Collaborative source control.", "Use branches, pull requests and conflict resolution."],
      ["Testing", ["testing", "jest", "vitest", "react testing library"], "Reliable component behaviour.", "Test interactions and edge cases in a React component."],
      ["Data Structures & Algorithms", ["dsa", "data structures", "algorithms"], "Technical interview problem solving.", "Solve common array, string and hashmap problems."]
    ]
  },
  "Backend Developer": {
    category: "Software Engineering",
    skills: [
      ["JavaScript / TypeScript", ["javascript", "js", "typescript", "ts"], "Reliable server-side programming.", "Practise asynchronous control flow and typed service boundaries."],
      ["Node.js", ["node.js", "nodejs", "node"], "Runtime fundamentals and event-driven I/O.", "Build a service using streams, async I/O and error handling."],
      ["Express.js", ["express", "express.js"], "Routing, middleware and HTTP lifecycle.", "Create versioned routes with validation and centralized errors."],
      ["REST APIs", ["rest", "rest api", "rest apis", "api development"], "API contracts, status codes and pagination.", "Design documented CRUD endpoints with validation and pagination."],
      ["Databases", ["mongodb", "mongo", "sql", "mysql", "postgresql", "postgres"], "Data modelling, queries and indexing.", "Model data and compare relational and document database trade-offs."],
      ["Authentication & Security", ["jwt", "authentication", "authorization", "bcrypt", "oauth", "owasp"], "Identity, permissions and common web risks.", "Implement role-based access and review OWASP API security risks."],
      ["Caching", ["redis", "caching", "cache"], "Latency and repeated-read optimization.", "Add cache-aside to a read-heavy endpoint and define invalidation."],
      ["System Design", ["system design", "scalability", "load balancing", "microservices"], "Reliable and scalable service architecture.", "Design a rate-limited URL shortener and explain trade-offs."],
      ["Testing", ["testing", "jest", "mocha", "unit testing", "integration testing"], "Regression protection for service behaviour.", "Write unit and integration tests for API and business logic."],
      ["Git", ["git", "github", "version control"], "Collaborative development workflow.", "Practise branching, review and conflict resolution."],
      ["Data Structures & Algorithms", ["dsa", "data structures", "algorithms"], "Problem solving and complexity analysis.", "Solve common hashmap, tree and graph problems."]
    ]
  },
  "Software Engineer": {
    category: "Software Engineering",
    skills: [
      ["Data Structures & Algorithms", ["dsa", "data structures", "algorithms", "arrays", "trees", "graphs"], "Core problem-solving and complexity analysis.", "Solve array, string, tree, graph and dynamic programming problems."],
      ["OOP", ["oop", "object oriented programming", "classes", "inheritance", "polymorphism"], "Object-oriented modelling and design principles.", "Model a small domain using composition and SOLID principles."],
      ["DBMS & SQL", ["dbms", "sql", "mysql", "postgresql", "mongodb", "database"], "Data modelling, transactions and query design.", "Practise joins, normalization, indexes and transaction isolation."],
      ["Operating Systems", ["os", "operating systems", "processes", "threads", "memory management"], "Processes, concurrency and memory fundamentals.", "Revise process/thread scheduling, deadlocks and virtual memory."],
      ["Computer Networks", ["computer networks", "networking", "tcp", "http", "dns", "osi"], "Network protocols and web communication.", "Trace a browser request through DNS, TCP, TLS and HTTP."],
      ["Programming Language", ["c++", "cpp", "java", "python", "javascript", "programming"], "Fluency in at least one programming language.", "Implement common data structures and explain language fundamentals."],
      ["Git", ["git", "github", "version control"], "Collaborative software development.", "Practise branching, pull requests and conflict resolution."],
      ["Testing", ["testing", "unit testing", "integration testing", "tdd"], "Verification and maintainable code.", "Write unit tests and identify boundary cases."],
      ["System Design", ["system design", "scalability", "distributed systems"], "Architecture and trade-off reasoning.", "Design a small scalable service and explain bottlenecks."]
    ]
  },
  "Data Analyst": {
    category: "Data & Analytics",
    skills: [
      ["SQL", ["sql", "mysql", "postgresql", "postgres"], "Extracting and transforming structured data.", "Practise joins, CTEs, window functions and aggregations."],
      ["Python", ["python", "pandas", "numpy"], "Data cleaning and analysis workflows.", "Analyse a dataset using pandas and document assumptions."],
      ["Statistics", ["statistics", "probability", "hypothesis testing", "regression"], "Reasoning about variation and evidence.", "Practise distributions, confidence intervals and hypothesis tests."],
      ["Data Visualization", ["power bi", "tableau", "matplotlib", "visualization", "data visualization"], "Communicating insights clearly.", "Build a dashboard with clear metrics and actionable findings."],
      ["Excel", ["excel", "spreadsheets", "pivot tables"], "Practical data manipulation and reporting.", "Use pivot tables, lookups and data cleaning functions."],
      ["Data Cleaning", ["data cleaning", "etl", "data preprocessing"], "Preparing trustworthy datasets.", "Handle missing values, duplicates and inconsistent formats."]
    ]
  }
};

const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9+#. ]/g, " ").replace(/\s+/g, " ").trim();
const unique = (values) => [...new Set((values || []).filter(Boolean).map((value) => String(value).trim()))];

export const getSupportedSkillGapRoles = () => Object.entries(ROLE_PROFILES).map(([name, profile]) => ({ name, category: profile.category }));

export function buildSkillGapReport({ targetRole, resume, codingTopics = [], interviewWeakAreas = [], companyTasks = [] }) {
  const profile = ROLE_PROFILES[targetRole];
  if (!profile) throw new Error("Unsupported target role.");
  // Only positive evidence can establish coverage. Weak interview areas and
  // planned company-preparation tasks are gap signals, not proof of proficiency.
  const evidence = unique([
    ...(resume?.skillsFound || []),
    ...(resume?.skills?.matched || []),
    ...(codingTopics || [])
  ]);
  const evidenceText = ` ${normalize(evidence.join(" "))} `;
  const missingKeywords = unique([...(resume?.missingKeywords || []), ...(resume?.skills?.missing || [])]);
  const weakAreas = unique(interviewWeakAreas);
  const skills = profile.skills.map(([name, aliases, whyItMatters, action]) => {
    const found = aliases.some((alias) => evidenceText.includes(` ${normalize(alias)} `));
    const matchesSignal = (signal) => aliases.some((alias) => {
      const normalizedSignal = normalize(signal);
      const normalizedAlias = normalize(alias);
      if (!normalizedSignal) return false;
      return normalizedSignal === normalizedAlias || normalizedSignal.includes(` ${normalizedAlias} `) || normalizedAlias.includes(` ${normalizedSignal} `);
    });
    const mentionedAsGap = missingKeywords.some((gap) => matchesSignal(gap));
    const flaggedWeak = weakAreas.some((area) => matchesSignal(area));
    const status = found ? "evidenced" : mentionedAsGap || flaggedWeak ? "resume_gap" : "not_evidenced";
    return { name, status, whyItMatters, action, aliases, flaggedWeak };
  });
  const evidenced = skills.filter((skill) => skill.status === "evidenced").length;
  const score = Math.round((evidenced / skills.length) * 100);
  const priority = { resume_gap: 0, not_evidenced: 1, evidenced: 2 };
  const learningPath = skills.filter((skill) => skill.status !== "evidenced").sort((a, b) => priority[a.status] - priority[b.status]).map((skill, index) => ({
    order: index + 1, skill: skill.name, priority: skill.status === "resume_gap" ? "High" : index < 3 ? "High" : "Medium",
    reason: skill.flaggedWeak ? "Previously identified as a weak area in your mock interview feedback." : skill.status === "resume_gap" ? "Flagged by your latest resume analysis." : "This skill is not evidenced in the data currently available.",
    action: skill.action
  }));
  return {
    targetRole, category: profile.category, score, evidencedCount: evidenced, totalSkills: skills.length,
    skills: skills.map(({ aliases, flaggedWeak, ...skill }) => skill), learningPath,
    evidenceSources: { resume: Boolean(resume), codingTopics: unique(codingTopics).length, interviewWeakAreas: unique(interviewWeakAreas).length, companyTasks: unique(companyTasks).length },
    disclaimer: "This is an evidence-coverage estimate from your saved InterviewPath activity, not a validated measure of your actual ability. Not evidenced does not mean you do not have the skill."
  };
}
