export const profile = {
  name: "Kankipati Navya Sri",
  title: "Full Stack Developer (MERN)",
  greeting: "Hello, I'm",
  roles: ["Full Stack Developer", "MERN Developer", "Problem Solver"],
  fellowship: "Aarohan AI Fellowship 2026",
  location: "Visakhapatnam",
  status: "Open to internships and full-time roles",
  portraitUrl: "/profile-photo.png",
  linkedInUrl: "https://www.linkedin.com/in/kankipati-navya-sri-148050434",
  about:
    "Aspiring full-stack developer who builds responsive, user-friendly web apps. Skilled in Python, JavaScript, React, Node.js, Express, and MongoDB. Strengths include problem-solving, teamwork, and adaptability. I enjoy chess and blogging, and speak English and Telugu.",
  strengths: ["Problem-solving", "Teamwork", "Adaptability"],
  interests: ["Chess", "Blogging"],
  languages: ["English", "Telugu"],
};

export const navigation = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Education", href: "#education" },
  { label: "Contact", href: "#contact" },
];

export const skills = [
  { category: "Frontend", items: ["HTML", "CSS", "JavaScript", "React"] },
  { category: "Backend", items: ["Node.js", "Express.js"] },
  { category: "Database", items: ["MongoDB"] },
  { category: "Languages", items: ["Python", "JavaScript"] },
  { category: "Tools", items: ["Git", "GitHub", "VS Code"] },
];

export const projects = [
  {
    title: "TaskForge — Freelance Micro-Task Marketplace",
    dateTime: "2026-11",
    dateLabel: "November 2026",
    role: "GitHub project",
    description:
      "A full-stack marketplace with client and freelancer workflows, milestone-based escrow, skill tests, collaboration, and dispute handling.",
    technologies: ["React", "Node.js", "Express", "MongoDB", "Socket.io"],
    demoUrl: null,
    githubUrl: "https://github.com/srinavyakankipati/FREELANCE-MICROTASK",
  },
  {
    title: "Clausewise — Contract Review Workspace",
    dateTime: "2026-10",
    dateLabel: "October 2026",
    role: "GitHub project",
    description:
      "A contract workflow workspace for secure document uploads, clause and risk analysis, reviewer collaboration, approvals, and audit exports.",
    technologies: ["React", "Tailwind CSS", "Express", "MongoDB"],
    demoUrl: null,
    githubUrl: "https://github.com/srinavyakankipati/MY-PROJECT",
  },
  {
    title: "Birds & Plants",
    dateTime: "2026-09",
    dateLabel: "September 2026",
    role: "GitHub project",
    description:
      "A Node.js backend project for a birds-and-plants themed application, built with Express and MongoDB.",
    technologies: ["Node.js", "Express", "MongoDB"],
    demoUrl: null,
    githubUrl: "https://github.com/srinavyakankipati/build-a-bright-future-for-birds-and-the-plant",
  },
];

export const education = [
  {
    qualification: "10th Class",
    institution: "Government High School",
    location: "Pedavalasa, G.K. Veedhi Mandal",
  },
  {
    qualification: "Intermediate",
    institution: "APTWR Junior College for Girls",
    location: "G.K. Veedhi",
  },
  {
    qualification: "Bachelor of Pharmacy (B.Pharm)",
    institution: "Raghu College of Pharmacy",
    location: "Visakhapatnam",
    detail: "Completed · Affiliated with Andhra University",
  },
];

export const socialLinks = [
  { label: "GitHub", url: "https://github.com/srinavyakankipati" },
  {
    label: "LinkedIn",
    url: profile.linkedInUrl,
  },
  {
    label: "CareerEzi",
    url: "https://www.careerezi.com/u/navyasrikankipati",
  },
];

export const resumeUrl = "/assets/resume.pdf";
export const emailJsConfig = {
  serviceId: "YOUR_EMAILJS_SERVICE_ID",
  templateId: "YOUR_EMAILJS_TEMPLATE_ID",
  publicKey: "YOUR_EMAILJS_PUBLIC_KEY",
};
