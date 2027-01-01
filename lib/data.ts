import type {
  Experience,
  JourneyContent,
  NavItem,
  Project,
  Skill,
} from "@/types";

export const navItems: NavItem[] = [
  { id: 1, label: "Home", href: "#hero" },
  { id: 2, label: "About", href: "#about" },
  { id: 3, label: "Experience", href: "#experience" },
  { id: 4, label: "Skills", href: "#skills" },
  { id: 5, label: "Projects", href: "#projects" },
  { id: 6, label: "Contact", href: "#contact" },
];

export const experiences: Experience[] = [
  {
    id: "1",
    company: "Antier Solutions",
    role: "Intern Developer",
    start: "2021",
    end: "2022",
    description:
      "Built responsive web pages using HTML, CSS, and JavaScript. Gained hands-on experience with Git, version control, and working within a professional engineering team.",
    type: "internship",
    current: false,
  },
  {
    id: "2",
    company: "Antier Solutions",
    role: "Assistant Software Developer",
    start: "2022",
    end: "2023",
    description:
      "Developed dynamic web applications using React and Redux. Collaborated with backend developers to integrate RESTful APIs and continuously improved user experience.",
    type: "full-time",
    current: false,
  },
  {
    id: "3",
    company: "Antier Solutions",
    role: "Frontend Developer",
    start: "2023",
    end: "May 2025",
    description:
      "Led frontend development using React, Next.js, and TypeScript. Implemented performance best practices, conducted code reviews, and mentored junior developers on the team.",
    type: "full-time",
    current: false,
  },
  {
    id: "4",
    company: "Freelance",
    role: "Full Stack Developer",
    start: "May 2025",
    end: "Present",
    description:
      "Working independently with clients on React, Next.js, TypeScript, and AI-integrated projects. Building performant, SEO-optimized web applications and leveraging AI APIs to deliver smarter user experiences.",
    type: "freelance",
    current: true,
  },
];

export const projects: Project[] = [
  {
    id: "1",
    title: "Digital Ram Mandir",
    description:
      "A dedicated digital platform for the Ram Mandir featuring interactive maps, prayer schedules, and visitor information. Built for scale and accessibility across millions of devotees.",
    tech: ["React", "Next.js", "Tailwind CSS", "Node.js"],
    liveUrl: "https://www.digitalrammandir.com/",
    repoUrl: null,
    featured: true,
    gradient: "from-orange-950 via-red-950 to-amber-950",
    image: "/journey/img/digitalram.jpg",
  },
  {
    id: "5",
    title: "Postly — AI Post Generator",
    description:
      "An AI social media post generator: describe a topic, pick a tone and get a platform-ready post for Twitter, LinkedIn, Instagram or Facebook in seconds, with accounts and a dashboard for saved posts.",
    tech: ["Next.js", "Tailwind CSS", "AI Integration"],
    liveUrl: "https://social-media-ai-post.vercel.app/",
    repoUrl: null,
    featured: true,
    gradient: "from-emerald-950 via-zinc-950 to-neutral-950",
    image: "/journey/img/postly.jpg",
  },
  {
    id: "6",
    title: "Cozy Café Sort",
    description:
      "A cozy sort puzzle game for mobile: sort the cups, win coins and decorate your café. Built with Phaser and TypeScript, packaged for Android with Capacitor, with rewarded ads, daily challenges and offline play.",
    tech: ["Phaser", "TypeScript", "Vite", "Capacitor"],
    liveUrl: null,
    status: "Coming soon to Google Play",
    statusShort: "Coming soon",
    repoUrl: null,
    featured: true,
    gradient: "from-amber-950 via-orange-950 to-stone-950",
    image: "/journey/img/cozycafe.jpg",
  },
];

export const skills: Skill[] = [
  { id: "1", name: "React", category: "frontend" },
  { id: "2", name: "Next.js", category: "frontend" },
  { id: "3", name: "TypeScript", category: "frontend" },
  { id: "4", name: "JavaScript", category: "frontend" },
  { id: "5", name: "Tailwind CSS", category: "frontend" },
  { id: "6", name: "Redux", category: "frontend" },
  { id: "7", name: "Node.js", category: "backend" },
  { id: "8", name: "GraphQL", category: "backend" },
  { id: "9", name: "MongoDB", category: "backend" },
  { id: "10", name: "Express", category: "backend" },
  { id: "11", name: "HTML5", category: "frontend" },
  { id: "12", name: "CSS3", category: "frontend" },
  { id: "13", name: "OpenAI API", category: "ai" },
  { id: "14", name: "AI Integration", category: "ai" },
  { id: "15", name: "Prompt Engineering", category: "ai" },
  { id: "16", name: "Vercel AI SDK", category: "ai" },
];

export const techStack: string[] = [
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Tailwind CSS",
  "Redux",
  "Node.js",
  "GraphQL",
  "MongoDB",
  "Express",
  "OpenAI API",
  "AI Integration",
  "Prompt Engineering",
  "Vercel AI SDK",
  "Framer Motion",
  "Three.js",
  "Git",
  "Vercel",
  "REST APIs",
  "HTML5",
  "CSS3",
];

export const socialLinks = {
  github: "https://github.com/Abhi2806200",
  linkedin: "https://www.linkedin.com/in/abhishek-agnihotri-b46039165/",
  twitter: "https://twitter.com/Abhishe86339503",
  email: "abhishekagni2806@gmail.com",
  whatsapp: `https://wa.me/918219071272?text=${encodeURIComponent(
    "Hi Abhishek! I came across your portfolio and I'm interested in discussing a freelance project with you. Can we connect?",
  )}`,
};

export const siteConfig = {
  name: "Abhishek Agnihotri",
  title: "Abhishek Agnihotri | Full Stack Developer — React & Next.js",
  description: `Abhishek Agnihotri is a Full Stack Developer with ${new Date().getFullYear() - 2021}+ years building fast, modern web apps using React, Next.js, TypeScript & AI integration. Based in India. Available for freelance projects worldwide.`,
  url: "https://abhishek-agnihotri.vercel.app",
  careerStartYear: 2021,
};

export const yearsOfExperience =
  new Date().getFullYear() - siteConfig.careerStartYear;

export const resumeUrl = "/assets/abhishek_resume.pdf";

export const journey: JourneyContent = {
  hellos: [
    "Hello",
    "नमस्ते",
    "Hola",
    "Bonjour",
    "Ciao",
    "こんにちは",
    "안녕하세요",
    "Hallo",
    "Olá",
    "你好",
    "Привет",
    "Merhaba",
    "Hello",
  ],
  loaderHint: "For the best experience turn your sound on",
  hero: {
    badge: "Available for hire",
    role: "Full Stack Developer",
    bio: `I build fast, modern full stack web applications with React, Next.js, Node.js, TypeScript and AI integration. ${yearsOfExperience}+ years of turning complex problems into clean, production-ready products. I also build agentic AI and develop with AI agents (agentic development) using Claude, ChatGPT and Kiro. Currently open to freelance.`,
    primaryCta: "View My Work",
    secondaryCta: "Get In Touch",
    stats: [{ label: "Years Exp.", value: `${yearsOfExperience}+` }],
  },
  welcome: {
    lines: ["Welcome to", "my world"],
    hint: "Scroll to step inside",
  },
  about: {
    eyebrow: "About Me",
    title: "The Story So Far",
    location: "India 🇮🇳 · Open to Freelance",
    focus: "Full Stack · Agentic Development · Clean, Scalable Code",
    lead: "I didn't start with code — I started with curiosity.",
    quote: "You be the problem — I'll be the solution.",
    paragraphs: [
      `That curiosity became a career. ${yearsOfExperience}+ years of building things that work, look right, and feel inevitable once you use them. I care deeply about the details most people scroll past — the micro-animation that makes an interaction feel alive, the architecture decision that saves a team months down the road.`,
      "I've worked across the stack — blockchain platforms at Antier Solutions, algorithmic trading bots, AI-integrated applications, and interactive 3D web experiences. The stack changes. The obsession with craft doesn't.",
      "I also build agentic AI: AI agents and agent workflows, built with Claude, ChatGPT and Kiro. And I develop with AI agents too: agentic development is now part of how I plan, write and ship code.",
      "Today I work independently, taking on freelance projects where performance, design, and intelligence need to meet in one place. If you're building something worth building, I'd like to be part of it.",
    ],
    stats: [
      { label: "Years Experience", value: `${yearsOfExperience}+` },
      { label: "Remote Ready", value: "100%" },
    ],
    timeline: [
      { year: "2021", role: "Intern Developer" },
      { year: "2022", role: "Assistant Software Developer" },
      { year: "2023", role: "Frontend Developer" },
      { year: "2025", role: "Software Developer, Freelance" },
      { year: "2026", role: "Full Stack Developer, Agentic Development" },
    ],
  },
  experience: {
    eyebrow: "Career",
    title: "Experience",
    meta: `${experiences.length} roles on the road since ${siteConfig.careerStartYear}`,
    began: `Journey began · ${siteConfig.careerStartYear}`,
  },
  skills: {
    eyebrow: "Tech Stack",
    title: "Skills",
    intro:
      "Technologies and tools I work with to build modern web applications.",
    groups: [
      {
        title: "Frontend",
        caption: "User interfaces & web experiences",
        items: [
          "React",
          "Next.js",
          "TypeScript",
          "JavaScript",
          "Tailwind CSS",
          "Redux",
          "HTML5",
          "CSS3",
        ],
      },
      {
        title: "Backend",
        caption: "Server-side & databases",
        items: ["Node.js", "GraphQL", "MongoDB", "Express"],
      },
      {
        title: "AI & Tools",
        caption: "Artificial intelligence & automation",
        items: [
          "Agentic AI",
          "Agentic Development",
          "AI Agents",
          "Claude",
          "ChatGPT",
          "Kiro",
          "OpenAI API",
          "AI Integration",
          "Prompt Engineering",
          "Vercel AI SDK",
        ],
      },
    ],
  },
  projectsIntro: {
    title: "Selected Work",
    text: "A selection of things I've built — from production apps to experimental explorations.",
  },
  contact: {
    eyebrow: "Get In Touch",
    title: "Let's Work Together",
    text: "I'm currently open to freelance projects, collaborations, and opportunities. If you have a project in mind or just want to say hi, my inbox is always open.",
    wallTitle: "GET IN TOUCH",
    links: [
      {
        id: "email",
        label: "Email",
        caption: socialLinks.email,
        href: `mailto:${socialLinks.email}`,
      },
      {
        id: "github",
        label: "GitHub",
        caption: "github.com/Abhi2806200",
        href: socialLinks.github,
      },
      {
        id: "linkedin",
        label: "LinkedIn",
        caption: "Connect with me",
        href: socialLinks.linkedin,
      },
      {
        id: "whatsapp",
        label: "WhatsApp",
        caption: "Chat directly",
        href: socialLinks.whatsapp,
      },
    ],
    resumeCta: "Download Resume ↓",
  },
  sheet: {
    more: "More",
    less: "Less",
    about: "about",
  },
  ending: {
    thanks: "Thank you for visiting",
    footer: `${siteConfig.name} · ${new Date().getFullYear()}`,
  },
};
