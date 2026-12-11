export const candidateProfile = {
  experienceYears: 3,
  currentRole: "SDE-2 Frontend Engineer",
  currentCompany: "Zee Entertainment",
  location: "India",
  noticePeriodDays: 30,
  targetSalaryINRAnnual: 3200000,
  targetTitles: [
    "Frontend Engineer", "Frontend Developer", "React Engineer",
    "Web Engineer", "Software Engineer - Frontend", "Product Engineer"
  ],
  coreSkills: [
    "JavaScript", "TypeScript", "React", "Next.js", "React Native",
    "SSR", "API integration", "frontend architecture", "performance optimization",
    "Core Web Vitals", "Redux Toolkit"
  ],
  experienceHighlights: [
    "Zee Entertainment: frontend engineering for a large OTT product; page-load and API-call optimization; FIFA 2026 broadcasting experience; reliability and performance work.",
    "MakeMyTrip: React and React Native product engineering for B2B hotel-management workflows and consumer trip-reel features.",
    "Built reusable frontend tooling including an internal login SDK, network interception/logging tooling, WebSocket-based log viewer and reusable UI utilities.",
    "Experience with large-scale user-facing products, SSR, API integration, performance optimization and cross-functional delivery."
  ],
  targetRegions: ["Worldwide", "United States", "Europe", "Germany", "Dubai"],
  targetCompanies: ["Canonical", "Fluxon", "Automattic", "PostHog", "Grafana Labs", "Supabase", "GitLab", "ClickHouse", "Cal.com", "Elastic", "Camunda", "Zapier"],
  employmentTypes: ["Full-time", "Contractor", "Employer of Record"],
  exclude: [
    "Roles that require relocation before starting",
    "Roles that explicitly exclude India",
    "Internships and unpaid roles",
    "Backend-only, DevOps-only and mobile-only roles"
  ]
} as const;
