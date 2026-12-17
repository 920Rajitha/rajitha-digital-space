import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  SkillGroup,
  SocialLink,
} from "@/types/portfolio";

/**
 * Single source of truth for all portfolio copy.
 * Edit this file to update the site — no component changes needed.
 *
 * Facts below come from the brief provided. Fields that the brief did not
 * specify (employment dates, per-role responsibilities, project links) are left
 * empty on purpose rather than invented. Fill them in from the CV.
 */
export const profile = {
  name: "Rajitha Lakshan",
  brand: "RAJITHA LAKSHAN",
  title:
    "Digital Marketing Executive | Social Media Manager | Content Creator | Graphic Designer | Software Engineering Undergraduate",
  heroGreeting: "Hello, I'm Rajitha Lakshan.",
  heroHeadline: "Digital Marketing Executive & Creative Technology Enthusiast.",
  heroDescription:
    "I combine digital marketing, social media management, creative content production, graphic design, and software engineering to build meaningful digital experiences.",
  website: "https://rajitha.blog",
  email: "rajithalakshan.jayasundara@gmail.com",
  phone: "0764281261",
  location: "Sri Lanka",
  cvPath: "/cv/Rajitha_Lakshan_Updated_CV.pdf",
  cvFileName: "Rajitha_Lakshan_Updated_CV.pdf",
  /** Files in public are referenced from the site root. */
  profileImage: "/profile.png",
};

/** Public share links for the two Drive folders (used for "open in Drive" fallbacks). */
export const driveFolders = {
  graphics: "https://drive.google.com/drive/folders/1vwYifMTlwg5Sa9r_r2H_d5XE-dV36fn9?usp=sharing",
  videos: "https://drive.google.com/drive/folders/1I47u0OTPAW70yYY1JH6ZQ8H37vgeBk87?usp=sharing",
};

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "creative", label: "Creative Works" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
] as const;

/** Social links are configurable. Add or remove entries; empty hrefs are not rendered. */
export const socialLinks: SocialLink[] = [
  { label: "Website", href: "https://rajitha.blog", icon: "globe" },
  // Add your real profiles below — they appear automatically once href is set.
  { label: "LinkedIn", href: "", icon: "linkedin" },
  { label: "GitHub", href: "", icon: "github" },
  { label: "Instagram", href: "", icon: "instagram" },
  { label: "Facebook", href: "", icon: "facebook" },
  { label: "YouTube", href: "", icon: "youtube" },
];

export const about = {
  paragraphs: [
    "I'm a Software Engineering undergraduate at The Open University of Sri Lanka who works across marketing, design, and code — a mix that lets me take an idea from strategy to a finished digital product.",
    "My experience spans digital marketing and social media management, including international tourism marketing, Japanese and US market research, and international partnership development. I also produce creative content: graphic design and video, alongside web and mobile development.",
  ],
  highlights: [
    "Software Engineering undergraduate",
    "Digital marketing & social media management",
    "International tourism marketing",
    "Japanese & US market research",
    "International partnership development",
    "Graphic design & video content creation",
    "Web & mobile development",
  ],
};

/**
 * Dates were not included in the text provided, so `period` is left empty.
 * Empty fields are simply not displayed.
 */
export const experience: ExperienceItem[] = [
  {
    role: "Tourism Marketing & Business Development",
    company: "Toddyland Tours",
    type: "Remote",
    period: "",
    highlights: [
      "International tourism marketing",
      "Japanese and US market research",
      "International partnership development",
    ],
  },
  {
    role: "System Assistant & ISO Coordinator",
    company: "Kothmale Tea Factory",
    period: "",
    highlights: [
      "Managed and maintained the company's ERP system to support daily business operations and ensure smooth system functionality.",
      "Trained office staff to use ERP software and provided ongoing technical assistance.",
      "Provided IT support, including hardware and software troubleshooting, system configuration and technical problem-solving.",
      "Maintained computer systems, network infrastructure and IT equipment to ensure reliable operation.",
      "Administered and monitored CCTV systems and supported the company's overall IT infrastructure.",
      "Prepared, maintained and organized ISO 22000:2018 documentation in accordance with company quality management requirements.",
      "Assisted with internal audits, documentation reviews and ISO compliance activities.",
      "Coordinated with relevant departments to support IT operations and quality management processes.",
    ],
  },
  {
    role: "Designer & Typist",
    company: "Kothmale Tech",
    period: "",
    highlights: [
      "Prepared and formatted professional documents, business reports, letters and official records.",
      "Designed and formatted presentations, reports and other business materials.",
      "Created graphic designs and visual materials using Canva according to client requirements.",
      "Handled document typing, editing, proofreading and formatting while maintaining accuracy and consistency.",
      "Assisted clients with document preparation, digital formatting and basic design requirements.",
      "Managed multiple document and design tasks while maintaining quality and meeting deadlines.",
    ],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: "Digital Marketing",
    icon: "megaphone",
    skills: [
      "Digital Marketing",
      "Social Media Management",
      "Content Creation",
      "Campaign Planning",
      "Market Research",
      "Partnership Development",
    ],
  },
  {
    title: "Creative",
    icon: "palette",
    skills: ["Graphic Design", "Canva", "Visual Content Creation", "Video Creation"],
  },
  {
    title: "Development",
    icon: "code",
    skills: [
      "JavaScript",
      "TypeScript",
      "ReactJS",
      "Next.js",
      "Angular",
      "Node.js",
      "Flutter",
      "C#",
      "SQL",
      "MongoDB",
      "Firebase",
    ],
  },
];

export const projects: ProjectItem[] = [
  {
    title: "AI-Powered Resume Screening Application",
    stack: [".NET WPF", "SQL Server"],
    description:
      "A desktop application built with .NET WPF and SQL Server for screening resumes with AI assistance.",
    repoUrl: "",
    liveUrl: "",
  },
  {
    title: "AI Accident Detection Mobile Application",
    stack: ["Flutter", "Firebase", "AI/ML"],
    description:
      "A mobile application built with Flutter and Firebase that applies AI/ML to detect accidents.",
    repoUrl: "",
    liveUrl: "",
  },
];

export const education: EducationItem = {
  degree: "Bachelor of Software Engineering",
  institution: "The Open University of Sri Lanka",
  period: "2022–2027 (Expected)",
};

export const certifications: string[] = [
  "Microsoft AI Skills Fest Badge",
  "MongoDB Skill Badge – Monitoring Tooling",
  "Web Development – University of Moratuwa",
  "Applied Information Technology Certificate – Sri Lanka Telecom Training Center",
];
