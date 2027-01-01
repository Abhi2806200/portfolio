export interface Project {
  id: string;
  title: string;
  description: string;
  tech: string[];
  liveUrl: string | null;
  status?: string;
  statusShort?: string;
  repoUrl: string | null;
  featured: boolean;
  gradient: string;
  image?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  start: string;
  end: string;
  description: string;
  type: "full-time" | "internship" | "freelance";
  current: boolean;
}

export interface Skill {
  id: string;
  name: string;
  category: "frontend" | "backend" | "ai" | "tools";
}

export interface NavItem {
  id: number;
  label: string;
  href: string;
}

export interface SocialLink {
  id: number;
  label: string;
  href: string;
}

export interface Stat {
  label: string;
  value: string;
}

export interface SkillGroup {
  title: string;
  caption: string;
  items: string[];
}

export interface TimelineItem {
  year: string;
  role: string;
}

export interface ContactLink {
  id: "email" | "github" | "linkedin" | "whatsapp";
  label: string;
  caption: string;
  href: string;
}

export interface JourneyContent {
  hellos: string[];
  loaderHint: string;
  hero: {
    badge: string;
    role: string;
    bio: string;
    primaryCta: string;
    secondaryCta: string;
    stats: Stat[];
  };
  welcome: {
    lines: [string, string];
    hint: string;
  };
  about: {
    eyebrow: string;
    title: string;
    location: string;
    focus: string;
    lead: string;
    quote: string;
    paragraphs: string[];
    stats: Stat[];
    timeline: TimelineItem[];
  };
  experience: {
    eyebrow: string;
    title: string;
    meta: string;
    began: string;
  };
  skills: {
    eyebrow: string;
    title: string;
    intro: string;
    groups: SkillGroup[];
  };
  projectsIntro: {
    title: string;
    text: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    text: string;
    wallTitle: string;
    links: ContactLink[];
    resumeCta: string;
  };
  sheet: {
    more: string;
    less: string;
    about: string;
  };
  ending: {
    thanks: string;
    footer: string;
  };
}
