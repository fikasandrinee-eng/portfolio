import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Hero3D from '../components/Hero3D';
import DocumentViewer from '../components/DocumentViewer';
import { 
  getProfile, 
  getSkills, 
  getExperience, 
  getProjects, 
  getDocuments, 
  sendMessage, 
  getUserDoc,
  getGallery,
  getUserBySlug,
  logActivity
} from '../firebase/db';
import { 
  FiArrowRight, 
  FiDownload, 
  FiEye, 
  FiMapPin, 
  FiMail, 
  FiPhone, 
  FiChevronRight,
  FiSend,
  FiFileText,
  FiAward,
  FiFolder,
  FiCpu,
  FiCoffee,
  FiTrendingUp
} from 'react-icons/fi';

// Micro-animation component for counts
function AnimatedCounter({ value, suffix = "" }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10);
    if (isNaN(end) || end === 0) {
      setCount(value);
      return;
    }
    
    const increment = Math.ceil(end / 30);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 40);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span className="font-mono text-3xl md:text-4xl font-extrabold text-emerald-400 glow-green-sm">
      {count}{suffix}
    </span>
  );
}

// 1. Software Engineering Fallbacks
const fallbackProfile_software = {
  heroBio: "I build immersive 3D web experiences, robust APIs, and real-time dashboards. Let's design something extraordinary.",
  bio: "Passionate Lead Full Stack Engineer with 5+ years of experience building immersive, interactive 3D web experiences, robust server-side APIs, and scalable databases. Specializing in React, Node.js, and high-performance WebGL animations.",
  title: "Lead Full Stack Engineer & 3D Web Creator",
  location: "New York, USA",
  phone: "+1 (555) 019-2834",
  photoURL: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
  socialLinks: {
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
    instagram: "https://instagram.com"
  }
};

const fallbackSkills_software = [
  { id: 's1', skillName: "HTML", percentage: 100, category: "Frontend", career: "software" },
  { id: 's2', skillName: "CSS", percentage: 100, category: "Frontend", career: "software" },
  { id: 's3', skillName: "JavaScript", percentage: 100, category: "Frontend", career: "software" },
  { id: 's4', skillName: "React.js", percentage: 100, category: "Frontend", career: "software" },
  { id: 's5', skillName: "Tailwind CSS", percentage: 100, category: "Frontend", career: "software" },
  { id: 's6', skillName: "Firebase", percentage: 100, category: "Backend", career: "software" },
  { id: 's7', skillName: "Node.js", percentage: 100, category: "Backend", career: "software" },
  { id: 's8', skillName: "Express.js", percentage: 100, category: "Backend", career: "software" },
  { id: 's9', skillName: "Firestore", percentage: 100, category: "Database", career: "software" },
  { id: 's10', skillName: "MySQL", percentage: 100, category: "Database", career: "software" },
  { id: 's11', skillName: "Git", percentage: 100, category: "Additional", career: "software" },
  { id: 's12', skillName: "GitHub", percentage: 100, category: "Additional", career: "software" },
  { id: 's13', skillName: "UI/UX Design", percentage: 100, category: "Additional", career: "software" },
  { id: 's14', skillName: "API Integration", percentage: 100, category: "Additional", career: "software" }
];

const fallbackExperience_software = [
  {
    id: 'e1',
    company: "MetaVerse Solutions",
    position: "Senior Full Stack Architect",
    description: "Architected and delivered low-latency interactive WebGL dashboards for real-time traffic monitoring. Maintained and scaled cloud services with Firestore and Google Cloud Functions, reducing database response time by 40%.",
    technologies: "React, Node.js, WebGL, Firestore, GCP",
    startDate: "2024-03",
    endDate: "Present",
    career: "software"
  },
  {
    id: 'e2',
    company: "HexaDev Studio",
    position: "Lead Frontend Engineer",
    description: "Managed a group of 5 developers building responsive single-page platforms. Refactored the core application codebase to use Tailwind CSS and customized build tools, boosting page performance by 30%.",
    technologies: "React, Tailwind CSS, Framer Motion, Redux",
    startDate: "2022-06",
    endDate: "2024-02",
    career: "software"
  },
  {
    id: 'e3',
    company: "Upwork & Freelance",
    position: "Full Stack Developer",
    description: "Designed, integrated, and optimized modern web products for worldwide clients. Standardized responsive design principles, custom API routes, and database optimizations.",
    technologies: "React, Node.js, Express, MySQL, Firebase",
    startDate: "2020-01",
    endDate: "2022-05",
    career: "software"
  }
];

const fallbackProjects_software = [
  {
    id: 'p1',
    projectName: "HyperDashboard 3D",
    description: "An immersive 3D administration control center rendering active database events, page views, and node activity. Highly responsive design with complete user access configurations.",
    technologies: "React, React Three Fiber, Tailwind, Firebase",
    githubLink: "https://github.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    category: "Full Stack 3D",
    career: "software"
  },
  {
    id: 'p2',
    projectName: "GlassyAuth Gatekeeper",
    description: "A secure credentials verification landing page featuring interactive glassmorphic hover nodes and smooth page transitions.",
    technologies: "React, Framer Motion, Tailwind CSS, Firestore",
    githubLink: "https://github.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    category: "Security & UI",
    career: "software"
  },
  {
    id: 'p3',
    projectName: "DevFlow Realtime Collaboration Engine",
    description: "A WebSocket-driven code collaboration tool allowing developers to pair-program with live cursor streaming and voice sync.",
    technologies: "Node.js, WebSockets, Redis, React, Monaco Editor",
    githubLink: "https://github.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    category: "Realtime Cloud",
    career: "software"
  },
  {
    id: 'p4',
    projectName: "CloudMetrics Microservices Monitor",
    description: "Distributed telemetry system monitoring container cpu/memory usage and network latency across multi-region Kubernetes clusters.",
    technologies: "Go, Prometheus, Grafana, Docker, Kubernetes",
    githubLink: "https://github.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
    category: "DevOps & Cloud",
    career: "software"
  }
];

const fallbackDocuments_software = [
  {
    id: 'd1',
    title: "Lead Full Stack CV & Resume",
    category: "CV/Resume",
    fileURL: "/media/documents/resume.pdf",
    uploadDate: "2026-06-12",
    career: "software"
  },
  {
    id: 'd2',
    title: "Vite + React Portfolio Guide",
    category: "Project Documentation",
    fileURL: "/media/documents/project_docs.txt",
    uploadDate: "2026-06-12",
    career: "software"
  },
  {
    id: 'd3',
    title: "React Developer Credential",
    category: "Certificates",
    fileURL: "/media/certificates/react_cert.png",
    uploadDate: "2026-06-12",
    career: "software"
  }
];

const fallbackLanguages_software = [
  { id: 'l1', language: "English", level: 5 },
  { id: 'l2', language: "Spanish", level: 4 },
  { id: 'l3', language: "Portuguese", level: 3 }
];

// 2. Food & Beverage Department Fallbacks
const fallbackProfile_food = {
  heroBio: "I specialize in organic gastronomy, menu engineering, and Michelin-grade service standards. Let's create something delicious.",
  bio: "Lead Food & Beverage Director and Executive Chef with 6+ years of experience managing high-volume culinary operations, designing signature cocktail menus, and maintaining Michelin-grade service standards. Specialized in kitchen management, recipe engineering, and luxury guest relations.",
  title: "F&B Operations Director & Gastronomy Consultant",
  location: "Paris, France",
  phone: "+33 6 1234 5678",
  photoURL: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80",
  socialLinks: {
    github: "https://instagram.com",
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
    instagram: "https://instagram.com"
  }
};

const fallbackSkills_food = [
  { id: 'f1', skillName: "Culinary Arts & Prep", percentage: 98, category: "Gastronomy & Prep", career: "food" },
  { id: 'f2', skillName: "Menu & Recipe Design", percentage: 95, category: "Gastronomy & Prep", career: "food" },
  { id: 'f3', skillName: "Food Safety (HACCP)", percentage: 99, category: "Gastronomy & Prep", career: "food" },
  { id: 'f4', skillName: "Staff Training & Service", percentage: 92, category: "Gastronomy & Prep", career: "food" },
  
  { id: 'f5', skillName: "Mixology & Beverage Prep", percentage: 96, category: "Mixology & Spirits", career: "food" },
  { id: 'f6', skillName: "Wine & Spirits Pairing", percentage: 90, category: "Mixology & Spirits", career: "food" },
  { id: 'f7', skillName: "Bar Inventory & Costing", percentage: 88, category: "Mixology & Spirits", career: "food" },
  
  { id: 'f8', skillName: "F&B Cost Control", percentage: 92, category: "Kitchen Operations", career: "food" },
  { id: 'f9', skillName: "Vendor Negotiations", percentage: 87, category: "Kitchen Operations", career: "food" },
  { id: 'f10', skillName: "Event Catering Planner", percentage: 94, category: "Kitchen Operations", career: "food" },
  
  { id: 'f11', skillName: "POS Systems Management", percentage: 91, category: "F&B Management", career: "food" },
  { id: 'f12', skillName: "Guest Relations & CRM", percentage: 95, category: "F&B Management", career: "food" },
  { id: 'f13', skillName: "Budgeting & Financials", percentage: 86, category: "F&B Management", career: "food" }
];

const fallbackExperience_food = [
  {
    id: 'fe1',
    company: "Le Petit Bistro & Lounge",
    position: "Food & Beverage Director",
    description: "Oversaw daily operations of a 3-star kitchen and premium cocktail lounge. Reduced food cost overhead by 12% through supplier contract negotiations while maintaining organic certification standards.",
    technologies: "Inventory Costing, Staff Training, Mixology, HACCP",
    startDate: "2024-01",
    endDate: "Present",
    career: "food"
  },
  {
    id: 'fe2',
    company: "Grand Riviera Luxury Hotel",
    position: "Executive Sous Chef",
    description: "Directed a team of 14 kitchen staff for high-end hotel catering. Designed seasonal menus incorporating regional ingredients, resulting in a 20% increase in banquet booking revenue.",
    technologies: "Kitchen Management, Menu Engineering, Guest Relations",
    startDate: "2022-04",
    endDate: "2023-12",
    career: "food"
  },
  {
    id: 'fe3',
    company: "Royal Cruise Lines",
    position: "Senior Mixologist & Sommelier",
    description: "Curated premium wine lists and designed a custom cocktail menu featured across 3 on-board lounges. Conducted educational pairing seminars for VIP guests.",
    technologies: "Mixology, Wine Pairing, Customer CRM, Fine Dining",
    startDate: "2020-03",
    endDate: "2022-03",
    career: "food"
  }
];

const fallbackProjects_food = [
  {
    id: 'fp1',
    projectName: "Signature Craft Cocktail Menu",
    description: "A digital recipe and preparation guidebook showcasing original cocktail infusions, custom bitters ratios, and styling templates for luxury cocktail lounges.",
    technologies: "Mixology, Ingredient Costing, Branding, Presentation",
    githubLink: "https://instagram.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80",
    category: "Mixology",
    career: "food"
  },
  {
    id: 'fp2',
    projectName: "Michelin-Grade Banquet Menu",
    description: "An interactive digital catering proposal showcasing a 5-course seasonal menu with full nutritional reports and custom wine pairing options.",
    technologies: "Menu Design, Culinary Arts, Nutrition, Costing",
    githubLink: "https://instagram.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    category: "Fine Dining",
    career: "food"
  },
  {
    id: 'fp3',
    projectName: "Artisanal French Pastry Showcase",
    description: "A luxury patisserie catalog highlighting sourdough Viennoiserie, French chocolate tempering, and wedding cake design collections.",
    technologies: "French Pastry, Chocolate Artistry, Dessert Design",
    githubLink: "https://instagram.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
    category: "Pastry & Baking",
    career: "food"
  },
  {
    id: 'fp4',
    projectName: "Organic Farm-to-Table Tasting",
    description: "Seasonal multi-course tasting menu sourcing 100% micro-regional organic produce, complete with sommelier wine pairings.",
    technologies: "Organic Sourcing, Sustainable Kitchen, Wine Pairing",
    githubLink: "https://instagram.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
    category: "Farm to Table",
    career: "food"
  },
  {
    id: 'fp5',
    projectName: "Gourmet Seafood Platter Curation",
    description: "Fresh Atlantic oysters, pan-seared sea bass, and citrus reduction emulsion designed for VIP oceanfront banquets.",
    technologies: "Seafood Mastery, Plating Artistry, HACCP Compliance",
    githubLink: "https://instagram.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
    category: "Seafood Fine Dining",
    career: "food"
  },
  {
    id: 'fp6',
    projectName: "Premium Steakhouse Cut Plating",
    description: "Dry-aged Wagyu beef cuts cooked over oakwood charcoals, paired with truffle bone marrow reductions.",
    technologies: "Meat Aging, Flame Grill Tech, Sauce Reduction",
    githubLink: "https://instagram.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
    category: "Steakhouse Gastronomy",
    career: "food"
  }
];

const fallbackDocuments_food = [
  {
    id: 'fd1',
    title: "Master Culinary Arts Resume",
    category: "CV/Resume",
    fileURL: "/media/documents/resume.pdf",
    uploadDate: "2026-06-12",
    career: "food"
  },
  {
    id: 'fd2',
    title: "ServSafe Manager Food Certificate",
    category: "Certificates",
    fileURL: "/media/certificates/react_cert.png",
    uploadDate: "2026-06-12",
    career: "food"
  },
  {
    id: 'fd3',
    title: "Advanced Mixology Sommelier Credentials",
    category: "Certificates",
    fileURL: "/media/certificates/react_cert.png",
    uploadDate: "2026-06-12",
    career: "food"
  }
];

const fallbackLanguages_food = [
  { id: 'lf1', language: "French", level: 5 },
  { id: 'lf2', language: "English", level: 4 },
  { id: 'lf3', language: "Italian", level: 3 }
];

// 3. Accounting Management Fallbacks
const fallbackProfile_accounting = {
  heroBio: "I specialize in corporate taxation, audit compliance, and financial forecast models. Let's build a stable financial future.",
  bio: "Senior Certified Public Accountant (CPA) and Corporate Tax Manager with 6+ years of experience directing finance, audits, and compliance portfolios. Specialized in corporate taxation, GAAP/IFRS standards implementation, cost accounting, and automating payroll workflows.",
  title: "Senior CPA & Financial Planning Consultant",
  location: "Chicago, USA",
  phone: "+1 (312) 555-0143",
  photoURL: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
  socialLinks: {
    github: "https://linkedin.com",
    linkedin: "https://linkedin.com",
    twitter: "https://twitter.com",
    instagram: "https://linkedin.com"
  }
};

const fallbackSkills_accounting = [
  { id: 'a1', skillName: "Financial Reporting", percentage: 100, category: "Financial Reporting", career: "accounting" },
  { id: 'a2', skillName: "General Ledger & Prep", percentage: 100, category: "Financial Reporting", career: "accounting" },
  { id: 'a3', skillName: "GAAP & IFRS Standards", percentage: 100, category: "Financial Reporting", career: "accounting" },

  { id: 'a4', skillName: "Internal Auditing", percentage: 100, category: "Auditing & Compliance", career: "accounting" },
  { id: 'a5', skillName: "Risk Assessment & Controls", percentage: 100, category: "Auditing & Compliance", career: "accounting" },
  { id: 'a6', skillName: "Sarbanes-Oxley (SOX)", percentage: 100, category: "Auditing & Compliance", career: "accounting" },

  { id: 'a7', skillName: "Corporate Taxation", percentage: 100, category: "Tax & Strategy", career: "accounting" },
  { id: 'a8', skillName: "Tax Optimization Plans", percentage: 100, category: "Tax & Strategy", career: "accounting" },
  { id: 'a9', skillName: "M&A Tax Advisory", percentage: 100, category: "Tax & Strategy", career: "accounting" },

  { id: 'a10', skillName: "QuickBooks & SAP ERP", percentage: 100, category: "Systems & Tools", career: "accounting" },
  { id: 'a11', skillName: "Advanced Excel modeling", percentage: 100, category: "Systems & Tools", career: "accounting" },
  { id: 'a12', skillName: "Budget Forecasting Tools", percentage: 100, category: "Systems & Tools", career: "accounting" }
];

const fallbackExperience_accounting = [
  {
    id: 'ae1',
    company: "Apex Financial Advisors",
    position: "Senior Tax Planning Manager",
    description: "Formulated tax strategies for 20+ mid-size corporate clients, resulting in an average tax liability reduction of 15%. Led audit compliance prep work, minimizing regulatory risk.",
    technologies: "Corporate Tax, QuickBooks, IFRS Compliance",
    startDate: "2024-02",
    endDate: "Present",
    career: "accounting"
  },
  {
    id: 'ae2',
    company: "Midwest Accounting Partners",
    position: "Senior Auditor & CPA",
    description: "Conducted financial statement audits, general ledger reconciliations, and internal control reviews. Standardized reporting formats, accelerating final audit delivery by 18%.",
    technologies: "GAAP Compliance, Auditing, Excel Modeling, SAP Finance",
    startDate: "2021-08",
    endDate: "2024-01",
    career: "accounting"
  },
  {
    id: 'ae3',
    company: "Vanguard Retail Corp",
    position: "Corporate Tax Accountant",
    description: "Prepared state and federal corporate tax returns, conducted monthly close, and supported inventory valuation reconciliations. Automated payroll expense mapping.",
    technologies: "State Tax, ERP Systems, Payroll Automation",
    startDate: "2020-02",
    endDate: "2021-07",
    career: "accounting"
  }
];

const fallbackProjects_accounting = [
  {
    id: 'ap1',
    projectName: "Corporate Tax Restructuring Case",
    description: "Designed and executed a full corporate tax structure overhaul for a multi-entity retail firm, yielding $120K annual recurring savings and establishing SOX compliance controls.",
    technologies: "Tax Compliance, Structural Strategy, Corporate Law",
    githubLink: "https://linkedin.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
    category: "Corporate Tax",
    career: "accounting"
  },
  {
    id: 'ap2',
    projectName: "Automated Reconciliation Pipeline",
    description: "Developed custom Excel/VBA financial model pipelines mapping ledger transactions to bank accounts, reducing human error rate by 95% and saving 24 hours of manual labor per month.",
    technologies: "VBA Modeling, SAP Integration, Process Automation",
    githubLink: "https://linkedin.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
    category: "Financial Automation",
    career: "accounting"
  },
  {
    id: 'ap3',
    projectName: "M&A Financial Due Diligence Audit",
    description: "Led comprehensive asset valuation, liability audit, and EBITDA validation for a $14M tech acquisition project, uncovering $650K in unrecorded liabilities.",
    technologies: "M&A Audit, Financial Due Diligence, EBITDA Modeling",
    githubLink: "https://linkedin.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    category: "M&A Advisory",
    career: "accounting"
  },
  {
    id: 'ap4',
    projectName: "Enterprise Risk & SOX Compliance Model",
    description: "Architected internal control policies for Sarbanes-Oxley (SOX 404) compliance across 5 regional offices, passing external audit with zero deficiency findings.",
    technologies: "SOX 404, Internal Controls, Risk Assessment",
    githubLink: "https://linkedin.com",
    liveDemo: "https://example.com",
    photoURL: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
    category: "Audit & Risk",
    career: "accounting"
  }
];

const fallbackDocuments_accounting = [
  {
    id: 'ad1',
    title: "Senior CPA Resume & CV Portfolio",
    category: "CV/Resume",
    fileURL: "/media/documents/resume.pdf",
    uploadDate: "2026-06-12",
    career: "accounting"
  },
  {
    id: 'ad2',
    title: "Certified Public Accountant License",
    category: "Certificates",
    fileURL: "/media/certificates/react_cert.png",
    uploadDate: "2026-06-12",
    career: "accounting"
  },
  {
    id: 'ad3',
    title: "Tax Optimization Guide for LLCs",
    category: "Whitepapers",
    fileURL: "/media/documents/project_docs.txt",
    uploadDate: "2026-06-12",
    career: "accounting"
  }
];

const fallbackLanguages_accounting = [
  { id: 'la1', language: "English", level: 5 },
  { id: 'la2', language: "German", level: 3 },
  { id: 'la3', language: "French", level: 2 }
];

// Timeout wrapper helper
const queryWithTimeout = async (promise, ms, fallbackValue) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Query timeout')), ms))
  ]).catch(err => {
    console.warn("Firestore Query Timeout/Error. Falling back to local data.", err.message || err);
    return fallbackValue;
  });
};

export default function Home() {
  const { currentUser } = useAuth();
  const { careerMode } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // States for gateway vs portfolio mode
  const [gatewayMode, setGatewayMode] = useState(false);
  const [demoRole, setDemoRole] = useState(careerMode || 'software_engineering');

  // Dynamic User identification
  const paramUserId = searchParams.get('u');
  const isDemoParam = searchParams.get('demo') === 'true';
  const pathParts = window.location.pathname.split('/');
  const pathSlug = pathParts[1] === 'portfolio' ? pathParts[2] : null;

  // Data States
  const [publicUser, setPublicUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [projects, setProjects] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('software_engineering');

  // Form States
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Modal Viewer State
  const [activeViewerDoc, setActiveViewerDoc] = useState(null);
  const [activeProfileModalPhoto, setActiveProfileModalPhoto] = useState(null);

  // Fetch & Filter based on Career Mode
  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      try {
        let activeUserId = paramUserId;
        let uData = null;

        // 1. Resolve slug path if accessing via /portfolio/:slug
        if (pathSlug && pathSlug !== 'demo') {
          let matchedUser = await getUserBySlug(pathSlug);
          if (!matchedUser) {
            if (pathSlug === 'alex-rivera') {
              matchedUser = { uid: 'demo-software-engineer', fullName: 'Alex Rivera', role: 'software_engineering', slug: 'alex-rivera', photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80' };
            } else if (pathSlug === 'chef-pierre') {
              matchedUser = { uid: 'demo-food-beverage', fullName: 'Chef Pierre', role: 'food_beverage', slug: 'chef-pierre', photoURL: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80' };
            } else if (pathSlug === 'sarah-jenkins') {
              matchedUser = { uid: 'demo-accounting-management', fullName: 'Sarah Jenkins', role: 'accounting_management', slug: 'sarah-jenkins', photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80' };
            }
          }

          if (matchedUser) {
            activeUserId = matchedUser.uid;
            uData = matchedUser;
          } else {
            // User not found
            setLoading(false);
            setProfile({ bio: 'Portfolio not found or awaiting initialization.' });
            return;
          }
        }

        // Check if we should show the Gateway Page
        const showGateway = !activeUserId && (!pathSlug || pathSlug === 'demo') && !isDemoParam;
        setGatewayMode(showGateway);

        if (showGateway) {
          setLoading(false);
          return;
        }

        // Now we are in Portfolio Mode
        if (activeUserId) {
          if (!uData) {
            uData = await queryWithTimeout(getUserDoc(activeUserId), 8000, null);
          }
          
          if (!uData) {
            setLoading(false);
            setProfile({ bio: 'Portfolio not found or awaiting initialization.' });
            return;
          }

          const activeRole = uData?.role || 'software_engineering';
          setUserRole(activeRole);
          setPublicUser(uData);
          
          if (pathSlug) {
            localStorage.setItem('lastViewedPortfolio', `slug:${pathSlug}`);
          } else if (activeUserId) {
            localStorage.setItem('lastViewedPortfolio', `uid:${activeUserId}`);
          }
          
          if (!activeRole) {
            // Found user but no role set yet
            setProfile({
                fullName: uData?.fullName || uData?.name || '',
                title: 'Awaiting Industry Setup',
                bio: 'This portfolio has not been configured with an industry role yet.',
                location: '',
                phone: '',
                socialLinks: {}
            });
            setLoading(false);
            return;
          }

          // Fetch the rest based on industry role
          const [pData, sData, eData, prData, dData] = await Promise.all([
            queryWithTimeout(getProfile(activeUserId), 8000, null),
            queryWithTimeout(getSkills(activeUserId, activeRole), 8000, []),
            queryWithTimeout(getExperience(activeUserId, activeRole), 8000, []),
            queryWithTimeout(activeRole === 'food_beverage' ? getGallery(activeUserId) : getProjects(activeUserId, activeRole), 8000, []),
            queryWithTimeout(getDocuments(activeUserId), 8000, [])
          ]);

          const isDemoAccount = activeUserId === 'demo-software-engineer' || 
                              activeUserId === 'demo-food-beverage' || 
                              activeUserId === 'demo-accounting-management' ||
                              pathSlug === 'alex-rivera' || 
                              pathSlug === 'chef-pierre' || 
                              pathSlug === 'sarah-jenkins' ||
                              isDemoParam;

          if (isDemoAccount) {
            // DEMO ACCOUNT MODE: Populate rich working demo data with high-res images
            const fbProf = activeRole === 'software_engineering' ? fallbackProfile_software : activeRole === 'accounting_management' ? fallbackProfile_accounting : fallbackProfile_food;
            const fbSkills = activeRole === 'software_engineering' ? fallbackSkills_software : activeRole === 'accounting_management' ? fallbackSkills_accounting : fallbackSkills_food;
            const fbExp = activeRole === 'software_engineering' ? fallbackExperience_software : activeRole === 'accounting_management' ? fallbackExperience_accounting : fallbackExperience_food;
            const fbProj = activeRole === 'software_engineering' ? fallbackProjects_software : activeRole === 'accounting_management' ? fallbackProjects_accounting : fallbackProjects_food;
            const fbDoc = activeRole === 'software_engineering' ? fallbackDocuments_software : activeRole === 'accounting_management' ? fallbackDocuments_accounting : fallbackDocuments_food;
            const fbLang = activeRole === 'software_engineering' ? fallbackLanguages_software : activeRole === 'accounting_management' ? fallbackLanguages_accounting : fallbackLanguages_food;

            const demoPhotoURL = uData?.photoURL || pData?.photoURL || fbProf.photoURL;

            setProfile(pData ? { ...fbProf, ...pData, photoURL: demoPhotoURL } : { ...fbProf, photoURL: demoPhotoURL });
            setSkills(sData && sData.length > 0 ? sData : fbSkills);
            setExperience((eData && eData.length > 0 ? eData : fbExp).sort((a,b) => (b.startDate || '').localeCompare(a.startDate || '')));
            // For demo accounts, ensure rich gallery/project items with working photos are displayed
            setProjects(fbProj);
            setDocuments(dData && dData.length > 0 ? dData : fbDoc);
            setLanguages(pData?.languages && pData.languages.length > 0 ? pData.languages : fbLang);
          } else {
            // REAL USER ACCOUNT MODE: Strictly display user's own data entered in Firestore
            const photoURL = pData?.photoURL || uData?.photoURL || '/media/profile/profile.png';
            setProfile(pData ? { ...pData, photoURL } : {
              title: activeRole === 'software_engineering' ? 'Full Stack Engineer' : activeRole === 'accounting_management' ? 'Financial & Accounting Specialist' : 'Food & Beverage Professional',
              heroBio: '',
              bio: '',
              location: '',
              phone: '',
              socialLinks: {},
              photoURL
            });
            setSkills(sData || []);
            setExperience((eData || []).sort((a,b) => (b.startDate || '').localeCompare(a.startDate || '')));
            setProjects(prData || []);
            setDocuments(dData || []);
            setLanguages(pData?.languages || []);
          }
        } else {
          // Absolute Demo mode
          const activeRole = demoRole;
          setUserRole(activeRole);

          const activeProfile = activeRole === 'software_engineering' 
            ? fallbackProfile_software 
            : activeRole === 'accounting_management' 
            ? fallbackProfile_accounting 
            : fallbackProfile_food;

          const activeSkills = activeRole === 'software_engineering' 
            ? fallbackSkills_software 
            : activeRole === 'accounting_management' 
            ? fallbackSkills_accounting 
            : fallbackSkills_food;

          const activeExperience = activeRole === 'software_engineering' 
            ? fallbackExperience_software 
            : activeRole === 'accounting_management' 
            ? fallbackExperience_accounting 
            : fallbackExperience_food;

          const activeProjects = activeRole === 'software_engineering' 
            ? fallbackProjects_software 
            : activeRole === 'accounting_management' 
            ? fallbackProjects_accounting 
            : fallbackProjects_food;

          const activeDocuments = activeRole === 'software_engineering' 
            ? fallbackDocuments_software 
            : activeRole === 'accounting_management' 
            ? fallbackDocuments_accounting 
            : fallbackDocuments_food;

          const activeLanguages = activeRole === 'software_engineering'
            ? fallbackLanguages_software
            : activeRole === 'accounting_management'
            ? fallbackLanguages_accounting
            : fallbackLanguages_food;

          setProfile(activeProfile);
          setSkills(activeSkills);
          setExperience(activeExperience.sort((a,b) => b.startDate.localeCompare(a.startDate)));
          setProjects(activeProjects);
          setDocuments(activeDocuments);
          setLanguages(activeLanguages);
          setPublicUser({ fullName: activeRole === 'software_engineering' ? 'Alex Rivera' : activeRole === 'accounting_management' ? 'Sarah Jenkins' : 'Chef Pierre' });
        }
      } catch (err) {
        console.error("Error loading portfolio data: ", err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, [demoRole, paramUserId, pathSlug, isDemoParam, currentUser]);

  // Auto-scroll to URL section hash when portfolio finishes loading
  useEffect(() => {
    if (!loading && !gatewayMode) {
      const hash = window.location.hash;
      if (hash) {
        const sectionId = hash.replace('#', '');
        const el = document.getElementById(sectionId);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth' });
          }, 150);
        }
      }
    }
  }, [loading, gatewayMode]);

  // Auto-dismiss Toast
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, show: false }));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  // Download CV Logic (Finds first document tagged under 'CV/Resume')
  const handleDownloadCV = () => {
    const cvDoc = documents.find(doc => doc.category === 'CV/Resume');
    if (cvDoc?.fileURL) {
      const link = document.createElement('a');
      link.href = cvDoc.fileURL;
      link.download = cvDoc.title || 'Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      setToast({
        show: true,
        message: 'No CV/Resume upload found. Download default placeholder.',
        type: 'warning'
      });
      // Fallback
      window.open('/media/documents/resume.pdf');
    }
  };

  // Submit Contact Form
  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);
    try {
      const targetOwnerId = publicUser?.uid || paramUserId || 'demo-software-engineer';
      await sendMessage({
        userId: targetOwnerId,
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        message: contactMessage
      });
      await logActivity(`Received a new message from ${contactName} (${contactEmail}) - Subject: "${contactSubject}"`, targetOwnerId);
      setToast({
        show: true,
        message: 'Your message has been dispatched successfully!',
        type: 'success'
      });
      // Reset
      setContactName('');
      setContactEmail('');
      setContactSubject('');
      setContactMessage('');
    } catch (e) {
      console.error(e);
      setToast({
        show: true,
        message: 'Error delivering message. Please try again.',
        type: 'error'
      });
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleSelectDemo = (role) => {
    if (role === 'software_engineering') {
      navigate('/portfolio/alex-rivera');
    } else if (role === 'food_beverage') {
      navigate('/portfolio/chef-pierre');
    } else if (role === 'accounting_management') {
      navigate('/portfolio/sarah-jenkins');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-zinc-500 font-mono text-xs mt-6 tracking-widest uppercase">INITIALIZING portfolio environment...</span>
      </div>
    );
  }

  if (gatewayMode) {
    return (
      <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-100 font-sans relative">
        {/* Background glow visual elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none"></div>

        <Navbar />

        {/* Hero Section */}
        <header className="py-24 px-6 relative z-10 flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono text-xs font-semibold glow-green-sm animate-fade-in">
            <FiCpu className="animate-spin text-emerald-400" style={{ animationDuration: '6s' }} />
            <span>MULTI-TENANT ARCHITECTURE</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
            Immersive Professional <br />
            <span className="bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent glow-green-sm font-mono">Portfolio Gateway</span>
          </h1>

          <p className="text-zinc-400 text-base md:text-lg max-w-2xl leading-relaxed">
            Discover a state-of-the-art interactive workspace hosting custom portfolio systems across Software Engineering, Gastronomy, and Corporate Finance.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => {
                const el = document.getElementById('previews');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer glow-green-sm"
            >
              EXPLORE DEMO PREVIEWS
            </button>
            <button
              onClick={() => navigate('/loading?action=register')}
              className="px-6 py-3.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 text-zinc-300 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer"
            >
              CREATE PORTFOLIO
            </button>
          </div>
        </header>

        {/* Features / Highlights Grid */}
        <section className="py-16 px-6 max-w-5xl mx-auto w-full z-10 relative">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="glass p-6 rounded-2xl border border-zinc-800/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <FiCpu size={20} />
              </div>
              <h3 className="font-bold text-sm text-zinc-200">3D Interactive Hero</h3>
              <p className="text-xs text-zinc-500 leading-normal">Dynamic WebGL orbits that adapt to system career tracks.</p>
            </div>

            <div className="glass p-6 rounded-2xl border border-zinc-800/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <FiFileText size={20} />
              </div>
              <h3 className="font-bold text-sm text-zinc-200">Secure Vault</h3>
              <p className="text-xs text-zinc-500 leading-normal">Integrated credential document viewer for certificates & CVs.</p>
            </div>

            <div className="glass p-6 rounded-2xl border border-zinc-800/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <FiAward size={20} />
              </div>
              <h3 className="font-bold text-sm text-zinc-200">Activity Audits</h3>
              <p className="text-xs text-zinc-500 leading-normal">Live system activity logs tracking all portal modifications.</p>
            </div>

            <div className="glass p-6 rounded-2xl border border-zinc-800/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <FiTrendingUp size={20} />
              </div>
              <h3 className="font-bold text-sm text-zinc-200">Multi-Tenant Isolation</h3>
              <p className="text-xs text-zinc-500 leading-normal">Strict Firestore isolation giving each user a custom URL slug.</p>
            </div>
          </div>
        </section>

        {/* Demo Previews Section */}
        <section id="previews" className="py-20 px-6 max-w-5xl mx-auto w-full z-10 relative space-y-12">
          <div className="text-center space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">// select a demonstration</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">Explore Interactive Portfolios</h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* SE Card */}
            <div className="glass rounded-2xl border border-zinc-800/60 flex flex-col justify-between hover:scale-[1.02] hover:border-emerald-500/35 transition-all duration-300">
              <div className="p-6 md:p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400">
                    <FiCpu size={24} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">DEV</span>
                </div>
                <div className="space-y-2 text-left">
                  <h3 className="text-xl font-bold text-zinc-100">Alex Rivera</h3>
                  <h4 className="text-xs font-semibold font-mono text-zinc-500">Lead Full Stack Engineer & 3D Web Creator</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed pt-2">
                    Builds immersive, interactive 3D web structures, custom control panel dashboards, and high-performance server APIs.
                  </p>
                </div>
              </div>
              <div className="p-6 md:p-8 pt-0 border-t border-zinc-850 dark:border-zinc-850 flex flex-col space-y-3 text-left">
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">React.js</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">Node.js</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">Three.js</span>
                </div>
                <button
                  onClick={() => handleSelectDemo('software_engineering')}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer glow-green-sm flex items-center justify-center gap-1.5 animate-pulse-glow"
                >
                  <span>LAUNCH DEV DEMO</span>
                  <FiChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* F&B Card */}
            <div className="glass rounded-2xl border border-zinc-800/60 flex flex-col justify-between hover:scale-[1.02] hover:border-emerald-500/35 transition-all duration-300">
              <div className="p-6 md:p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400">
                    <FiCoffee size={24} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">GASTRONOMY</span>
                </div>
                <div className="space-y-2 text-left">
                  <h3 className="text-xl font-bold text-zinc-100">Chef Pierre</h3>
                  <h4 className="text-xs font-semibold font-mono text-zinc-500">F&B Operations Director & Executive Chef</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed pt-2">
                    Coordinates organic farm-to-table culinary operations, engineers Michelin-grade menus, and curates signature mixology recipes.
                  </p>
                </div>
              </div>
              <div className="p-6 md:p-8 pt-0 border-t border-zinc-850 dark:border-zinc-850 flex flex-col space-y-3 text-left">
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">Menu Design</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">Mixology</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">HACCP Safety</span>
                </div>
                <button
                  onClick={() => handleSelectDemo('food_beverage')}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer glow-green-sm flex items-center justify-center gap-1.5 animate-pulse-glow"
                >
                  <span>LAUNCH FOOD DEMO</span>
                  <FiChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Accounting Card */}
            <div className="glass rounded-2xl border border-zinc-800/60 flex flex-col justify-between hover:scale-[1.02] hover:border-emerald-500/35 transition-all duration-300">
              <div className="p-6 md:p-8 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400">
                    <FiTrendingUp size={24} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">FINANCE</span>
                </div>
                <div className="space-y-2 text-left">
                  <h3 className="text-xl font-bold text-zinc-100">Sarah Jenkins</h3>
                  <h4 className="text-xs font-semibold font-mono text-zinc-500">Senior CPA & Corporate Tax Auditor</h4>
                  <p className="text-zinc-400 text-xs leading-relaxed pt-2">
                    Designs tax optimization plans, manages GAAP/IFRS audit compliances, and models corporate financial restructure forecasts.
                  </p>
                </div>
              </div>
              <div className="p-6 md:p-8 pt-0 border-t border-zinc-850 dark:border-zinc-850 flex flex-col space-y-3 text-left">
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">GAAP / IFRS</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">Corporate Tax</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-500">SOX Audit</span>
                </div>
                <button
                  onClick={() => handleSelectDemo('accounting_management')}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer glow-green-sm flex items-center justify-center gap-1.5 animate-pulse-glow"
                >
                  <span>LAUNCH FINANCE DEMO</span>
                  <FiChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-16 px-6 max-w-4xl mx-auto w-full z-10 relative text-center">
          <div className="glass p-8 md:p-12 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 space-y-6">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white">Join the Portfolio Platform</h2>
            <p className="text-zinc-400 text-sm max-w-xl mx-auto leading-relaxed">
              Register your personalized industrial space, seed your custom profile metadata, credentials, and projects, and share your unique URL slug with the world.
            </p>
            <button
              onClick={() => navigate('/loading?action=register')}
              className="px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer glow-green-sm"
            >
              CREATE PORTFOLIO
            </button>
          </div>
        </section>

        <Footer />
      </div>
    );
  }

  // Filter skills by category
  const getSkillsByCategory = (cat) => skills.filter(s => s.category === cat);

  return (
    <div className="flex flex-col min-h-screen relative">
      
      {/* Toast Notification */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl border font-mono text-xs tracking-wider flex items-center gap-3 shadow-2xl animate-fade-in ${
          toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 glow-green-sm' :
          toast.type === 'warning' ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' :
          'bg-red-500/10 border-red-500/40 text-red-400'
        }`}>
          <div className={`w-2.5 h-2.5 rounded-full ${
            toast.type === 'success' ? 'bg-emerald-400' :
            toast.type === 'warning' ? 'bg-amber-400' :
            'bg-red-400'
          }`}></div>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation */}
      <Navbar />

      {/* 1. Hero Section */}
      <section id="home" className="min-h-screen w-full relative flex items-center justify-center px-6 py-20 overflow-hidden">
        {/* 3D Canvas */}
        <Hero3D />

        <div className="max-w-5xl mx-auto w-full flex flex-col lg:flex-row items-center justify-between gap-12 z-10">
          
          {/* Left Text */}
          <div className="flex-1 text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs font-semibold glow-green-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>AVAILABLE FOR OPPORTUNITIES</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight light:text-zinc-950">
              Hi, I'm <span className="bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent glow-green-sm font-mono">{publicUser?.fullName || publicUser?.name || ''}</span>
            </h1>

            <h2 className="text-xl md:text-2xl font-bold font-mono text-zinc-300 light:text-zinc-700">
              {profile?.title}
            </h2>

            <p className="text-zinc-400 text-sm md:text-base max-w-lg leading-relaxed light:text-zinc-600">
              {profile?.heroBio || (!paramUserId ? (userRole === 'software_engineering' 
                ? "I specialize in craft-grade full-stack solutions, custom 3D web interfaces, and high-performance, real-time database backends. Let's design something extraordinary."
                : userRole === 'accounting_management'
                ? "I specialize in tax advisory, audit compliance, financial forecasting, and corporate restructure planning. Let's build a stable financial future."
                : "I specialize in craft-grade culinary operations, signature menu designs, high-end guest experiences, and cost optimization. Let's create something delicious.") : "")}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
              <button 
                onClick={() => {
                  const el = document.getElementById('contact');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider flex items-center gap-2 transition-all cursor-pointer glow-green-sm"
              >
                <span>CONTACT ME</span>
                <FiArrowRight size={14} />
              </button>

            </div>
          </div>

          {/* Right Profile Picture */}
          <div 
            onClick={() => setActiveProfileModalPhoto(profile?.photoURL || publicUser?.photoURL || '/media/profile/profile.png')}
            className="w-64 h-64 md:w-80 md:h-80 rounded-full relative p-2 bg-gradient-to-b from-emerald-500/30 to-transparent flex items-center justify-center glow-green shadow-2xl cursor-pointer group"
            title="Click to expand profile image"
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-zinc-900/95 relative border-2 border-zinc-800/80 group-hover:border-emerald-500/50 transition-all">
              <img 
                src={profile?.photoURL || publicUser?.photoURL || '/media/profile/profile.png'} 
                alt={`${publicUser?.fullName || publicUser?.name || 'User'} Headshot`} 
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                onError={(e) => { e.target.src = '/media/profile/profile.png'; }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Section */}
      <section id="about" className="py-24 px-6 bg-zinc-950 border-t border-zinc-900/60 dark:bg-zinc-950 light:bg-zinc-100 light:border-zinc-200">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center mb-16 space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">// bio & accomplishments</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white light:text-zinc-950">About My Career</h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
            {/* Biography Details */}
            <div className="lg:col-span-3 space-y-6 text-zinc-400 light:text-zinc-700">
              <div className="space-y-2">
                <h3 className="text-lg font-bold font-mono text-zinc-200 light:text-zinc-900">Career Objectives</h3>
                <p className="text-sm leading-relaxed text-left">
                  {profile?.careerObjectives || (!paramUserId ? (userRole === 'software_engineering'
                    ? "My career objective is to design and develop highly interactive, performant 3D web applications and cloud architectures that solve complex business needs."
                    : userRole === 'accounting_management'
                    ? "My career objective is to guide corporate entities through tax complexities, audit compliance, and implement cost-saving accounting strategies."
                    : "My career objective is to lead world-class culinary operations, design innovative farm-to-table dining experiences, and implement highest safety standards.") : "Awaiting career objectives configuration.")}
                </p>
              </div>

              <div className="space-y-2 pt-4 border-t border-zinc-900/40 light:border-zinc-200/60">
                <h3 className="text-lg font-bold font-mono text-zinc-200 light:text-zinc-900">Biography Details</h3>
                <p className="text-sm leading-relaxed text-left">
                  {profile?.bio || (!paramUserId ? (userRole === 'software_engineering'
                    ? "Passionate Lead Full Stack Engineer with 5+ years of experience building immersive, interactive 3D web experiences, robust server-side APIs, and scalable databases. Specializing in React, Node.js, and high-performance WebGL animations."
                    : userRole === 'accounting_management'
                    ? "Senior Certified Public Accountant (CPA) and Corporate Tax Manager with 6+ years of experience directing finance, audits, and compliance portfolios. Specialized in corporate taxation, GAAP/IFRS standards implementation, cost accounting, and automating payroll workflows."
                    : "Lead Food & Beverage Director and Executive Chef with 6+ years of experience managing high-volume culinary operations, designing signature cocktail menus, and maintaining Michelin-grade service standards. Specialized in kitchen management, recipe engineering, and luxury guest relations.") : "Biography details awaiting initialization.")}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-xs font-mono">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-zinc-900 border border-zinc-850 light:bg-white light:border-zinc-200">
                  <FiMapPin className="text-emerald-400" />
                  <span>{profile?.location || 'New York, USA'}</span>
                </div>
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-zinc-900 border border-zinc-850 light:bg-white light:border-zinc-200">
                  <FiPhone className="text-emerald-400" />
                  <span>{profile?.phone || '+1 (555) 019-2834'}</span>
                </div>
              </div>
            </div>

            {/* Achievements Stats Counters Grid */}
            <div className="lg:col-span-2 grid grid-cols-2 gap-4">
              <div className="glass p-6 rounded-2xl border border-zinc-800/60 text-center flex flex-col justify-center items-center gap-1.5 light:border-zinc-200">
                <AnimatedCounter value={projects.length} suffix={projects.length > 0 ? "+" : ""} />
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-1">
                  {publicUser?.role === 'food_beverage' ? 'Gallery Assets' : 'Projects Completed'}
                </span>
              </div>
              <div className="glass p-6 rounded-2xl border border-zinc-800/60 text-center flex flex-col justify-center items-center gap-1.5 light:border-zinc-200">
                <AnimatedCounter value={experience.length > 0 ? (new Date().getFullYear() - parseInt(experience[experience.length-1].startDate)) || 1 : 0} suffix="+" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-1">Years Experience</span>
              </div>
              <div className="glass p-6 rounded-2xl border border-zinc-800/60 text-center flex flex-col justify-center items-center gap-1.5 light:border-zinc-200">
                <AnimatedCounter value={skills.length} suffix="" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-1">Specialized Skills</span>
              </div>
              <div className="glass p-6 rounded-2xl border border-zinc-800/60 text-center flex flex-col justify-center items-center gap-1.5 light:border-zinc-200">
                <AnimatedCounter value={documents.filter(d => d.category === 'Certificates').length} suffix="" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider mt-1">Certificates Earned</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Skills Section */}
      <section id="skills" className="py-24 px-6 bg-zinc-950 border-t border-zinc-900/60 dark:bg-zinc-950 light:bg-zinc-100 light:border-zinc-200">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center mb-16 space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">// technologies & stack</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white light:text-zinc-950">Technical Expertise</h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {(userRole === 'food_beverage' 
              ? ['Gastronomy & Prep', 'Mixology & Spirits', 'Service Excellence', 'Kitchen Operations', 'F&B Management']
              : userRole === 'accounting_management'
              ? ['Financial Reporting', 'Auditing & Compliance', 'Tax & Strategy', 'Systems & Tools']
              : ['Frontend', 'Backend', 'Database', 'Additional']
            ).map(category => (
              <div 
                key={category} 
                className="glass p-6 md:p-8 rounded-2xl border border-zinc-800/60 space-y-6 hover:border-emerald-500/20 transition-all duration-300 light:border-zinc-200"
              >
                <h3 className="font-mono font-bold text-sm tracking-widest text-emerald-400 flex items-center gap-2">
                  <FiChevronRight className="stroke-[3]" />
                  <span>{category.toUpperCase()} {(userRole === 'food_beverage' || userRole === 'accounting_management') ? '' : 'DEVELOPMENT'}</span>
                </h3>

                <div className="space-y-4">
                  {getSkillsByCategory(category).map(skill => (
                    <div key={skill.id} className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono text-zinc-300 light:text-zinc-700">
                        <span>{skill.skillName}</span>
                        <span className="text-emerald-400 font-semibold">{skill.percentage}%</span>
                      </div>
                      {/* Skill Progress Bar */}
                      <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden light:bg-zinc-200">
                        <div 
                          className="h-full bg-emerald-500 rounded-full glow-green-sm transition-all duration-1000"
                          style={{ width: `${skill.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {getSkillsByCategory(category).length === 0 && (
                    <p className="text-zinc-600 font-mono text-xs">No skills seeded in this category yet.</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Languages Display */}
          {languages.length > 0 && (
            <div className="mt-12 pt-12 border-t border-zinc-900/60 w-full animate-fade-in">
              <div className="glass p-6 md:p-8 rounded-2xl border border-zinc-800/60 space-y-6 hover:border-emerald-500/20 transition-all duration-300 light:border-zinc-200 text-left max-w-2xl mx-auto">
                <h3 className="font-mono font-bold text-sm tracking-widest text-emerald-400 flex items-center gap-2 uppercase">
                  <FiChevronRight className="stroke-[3]" />
                  <span>Languages Known</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  {languages.map(lang => (
                    <div key={lang.id} className="flex items-center justify-between p-4 rounded-xl bg-zinc-950/40 border border-zinc-900/60 light:bg-white light:border-zinc-200">
                      <span className="font-mono text-xs font-bold text-zinc-300 light:text-zinc-700">{lang.language}</span>
                      <div className="flex gap-1 items-center">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={`text-base ${i < lang.level ? "text-emerald-400" : "text-zinc-850 light:text-zinc-300"}`}>★</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Experience Section */}
      <section id="experience" className="py-24 px-6 bg-zinc-950 border-t border-zinc-900/60 dark:bg-zinc-950 light:bg-zinc-100 light:border-zinc-200">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center mb-16 space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">// professional history</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white light:text-zinc-950">Experience Timeline</h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="relative pl-6 sm:pl-10 border-l timeline-line border-zinc-800 ml-4 space-y-12">
            {experience.map(exp => (
              <div key={exp.id} className="relative group">
                {/* Timeline node */}
                <div className="absolute -left-[31px] sm:-left-[47px] top-1.5 w-4 h-4 rounded-full bg-zinc-950 border-2 border-emerald-500 flex items-center justify-center glow-green-sm group-hover:scale-125 transition-transform duration-200">
                  <div className="w-1 h-1 rounded-full bg-emerald-400"></div>
                </div>

                <div className="glass p-6 md:p-8 rounded-2xl border border-zinc-800/60 space-y-4 hover:border-emerald-500/20 transition-all duration-300 light:border-zinc-200 text-left">
                  
                  {/* Header info */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <h3 className="font-extrabold text-lg text-zinc-100 light:text-zinc-900 group-hover:text-emerald-400 transition-colors">
                        {exp.position}
                      </h3>
                      <h4 className="font-bold text-sm text-zinc-400 font-mono light:text-zinc-600">
                        {exp.company}
                      </h4>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-400 font-mono text-[10px] tracking-wider select-none glow-green-sm light:bg-white light:border-zinc-200">
                      {exp.startDate} - {exp.endDate}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="text-zinc-400 text-sm leading-relaxed light:text-zinc-650">
                    {exp.description}
                  </p>

                  {/* Technology Tags */}
                  {exp.technologies && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {exp.technologies.split(',').map((tech, idx) => (
                        <span 
                          key={idx} 
                          className="px-2.5 py-0.5 rounded-md bg-zinc-950/80 border border-zinc-850/50 text-zinc-400 font-mono text-[10px] tracking-wider light:bg-white light:border-zinc-250"
                        >
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {experience.length === 0 && (
              <p className="text-zinc-500 font-mono text-sm text-center py-6">Timeline records are empty.</p>
            )}
          </div>
        </div>
      </section>

      {/* 5. Projects/Gallery Section */}
      <section id="projects" className="py-24 px-6 bg-zinc-950 border-t border-zinc-900/60 dark:bg-zinc-950 light:bg-zinc-100 light:border-zinc-200">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center mb-16 space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">
              {userRole === 'software_engineering' ? '// built solutions' : userRole === 'accounting_management' ? '// financial portfolios' : '// visual gallery'}
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white light:text-zinc-950">
               {userRole === 'software_engineering' ? 'Featured Projects' : userRole === 'accounting_management' ? 'Financial Cases' : 'Culinary Gallery'}
            </h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {projects.map(proj => (
              <div 
                key={proj.id}
                className="group relative rounded-2xl overflow-hidden glass border border-zinc-800/60 transition-all duration-500 hover:border-emerald-500/40 light:border-zinc-200"
              >
                {/* Image Container */}
                <div 
                  onClick={() => setActiveProfileModalPhoto(proj.photoURL || ((userRole === 'software_engineering' || userRole === 'accounting_management') ? '/media/projects/dashboard.png' : '/media/gallery/food_placeholder.png'))}
                  className="aspect-video relative overflow-hidden cursor-pointer group/img"
                  title="Click to view full image"
                >
                  <img 
                    src={proj.photoURL || ((userRole === 'software_engineering' || userRole === 'accounting_management') ? '/media/projects/dashboard.png' : '/media/gallery/food_placeholder.png')} 
                    alt={proj.projectName} 
                    className="w-full h-full object-cover border-b border-zinc-850 light:border-zinc-200 group-hover/img:scale-105 transition-transform duration-500"
                    onError={(e) => { 
                      e.target.src = (userRole === 'software_engineering' || userRole === 'accounting_management') ? '/media/projects/dashboard.png' : '/media/gallery/food_placeholder.png'; 
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent opacity-80 group-hover/img:opacity-50 transition-opacity"></div>
                  
                  {/* Badge */}
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-emerald-500 text-zinc-950 font-mono text-[10px] font-bold tracking-widest uppercase shadow-md">
                    {proj.category || (userRole === 'software_engineering' ? 'Development' : userRole === 'accounting_management' ? 'Tax/Audit' : 'Signature')}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 space-y-4">
                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors light:text-zinc-900">
                    {proj.projectName}
                  </h3>
                  <p className="text-zinc-400 text-sm line-clamp-3 leading-relaxed light:text-zinc-600">
                    {proj.description}
                  </p>
                  
                  {proj.technologies && (
                    <div className="flex flex-wrap gap-2 pt-2">
                       {proj.technologies.split(',').map((tech, idx) => (
                         <span key={idx} className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-850 text-zinc-500 font-mono text-[9px] tracking-wider uppercase">
                            {tech.trim()}
                         </span>
                       ))}
                    </div>
                  )}

                  <div className="flex items-center gap-4 pt-4">
                    {userRole === 'food_beverage' ? (
                      <button 
                        type="button"
                        onClick={() => setActiveProfileModalPhoto(proj.photoURL)}
                        className="flex items-center gap-2 text-emerald-400 font-mono text-[10px] tracking-widest hover:underline cursor-pointer"
                      >
                        <FiEye size={14} />
                        <span>EXPAND IMAGE</span>
                      </button>
                    ) : (
                      <>
                        {proj.liveDemo && (
                          <a href={proj.liveDemo} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-emerald-400 font-mono text-[10px] tracking-widest hover:underline">
                            <FiEye size={14} />
                            <span>{userRole === 'accounting_management' ? 'VIEW REPORT' : 'LIVE PREVIEW'}</span>
                          </a>
                        )}
                        {proj.githubLink && (
                          <a href={proj.githubLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-zinc-500 font-mono text-[10px] tracking-widest hover:text-white">
                            <FiFolder size={14} />
                            <span>{userRole === 'accounting_management' ? 'RESOURCE' : 'SOURCE CODE'}</span>
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {projects.length === 0 && (
             <div className="py-20 text-center">
               <p className="text-zinc-600 font-mono text-sm tracking-widest grayscale">-- NO COLLECTION SEEDED --</p>
             </div>
          )}
        </div>
      </section>

      {/* 5. Documents Section */}
      <section id="documents" className="py-24 px-6 bg-zinc-950 border-t border-zinc-900/60 dark:bg-zinc-950 light:bg-zinc-100 light:border-zinc-200">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center mb-16 space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">// verification credentials</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white light:text-zinc-950">Documents & Certificates</h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {documents.map(doc => (
              <div 
                key={doc.id}
                className="glass p-6 rounded-2xl border border-zinc-800/60 flex flex-col justify-between h-56 hover:border-emerald-500/20 transition-all duration-300 light:border-zinc-200 text-left"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    {doc.category === 'CV/Resume' ? <FiFileText className="text-emerald-400" size={18} /> :
                     doc.category === 'Certificates' ? <FiAward className="text-emerald-400" size={18} /> :
                     <FiFolder className="text-emerald-400" size={18} />}
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">{doc.category}</span>
                  </div>
                  
                  <h3 className="font-bold text-sm text-zinc-100 truncate dark:text-zinc-100 light:text-zinc-900">
                    {doc.title}
                  </h3>
                  <p className="text-zinc-500 text-[10px] font-mono">Uploaded: {doc.uploadDate || '2026-06-12'}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-zinc-850 dark:border-zinc-850 light:border-zinc-200">
                  {/* View Button */}
                  <button
                    onClick={() => setActiveViewerDoc(doc)}
                    className="py-2.5 rounded-lg bg-zinc-900 border border-zinc-850 hover:text-emerald-400 hover:border-emerald-500/30 text-zinc-400 font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer light:bg-white light:border-zinc-200"
                  >
                    <FiEye size={14} />
                    <span>VIEW</span>
                  </button>
                  
                  {/* Download Button */}
                  <a
                    href={doc.fileURL}
                    download
                    className="py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-1.5 glow-green-sm"
                  >
                    <FiDownload size={14} />
                    <span>DOWNLOAD</span>
                  </a>
                </div>
              </div>
            ))}
            {documents.length === 0 && (
              <div className="col-span-3 text-center text-zinc-500 font-mono text-sm py-6">No credentials documents seeded.</div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Contact Section */}
      <section id="contact" className="py-24 px-6 bg-zinc-950 border-t border-zinc-900/60 dark:bg-zinc-950 light:bg-zinc-100 light:border-zinc-200">
        <div className="max-w-5xl mx-auto">
          
          <div className="text-center mb-16 space-y-3">
            <span className="font-mono text-emerald-400 text-xs tracking-widest uppercase">// drop a line</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white light:text-zinc-950">Get In Touch</h2>
            <div className="w-12 h-1 bg-emerald-500 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="max-w-2xl mx-auto glass p-8 rounded-2xl border border-zinc-800/60 light:border-zinc-200">
            <form onSubmit={handleContactSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Name */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                  />
                </div>
                {/* Email */}
                <div className="space-y-2 text-left">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                  />
                </div>
              </div>

              {/* Subject */}
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Inquiry topic"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>

              {/* Message */}
              <div className="space-y-2 text-left">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Message details</label>
                <textarea
                  required
                  rows="5"
                  placeholder="How can I assist you?"
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none transition-all resize-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>

              {/* Submit Trigger */}
              <button
                type="submit"
                disabled={formSubmitting}
                className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer glow-green-sm"
              >
                {formSubmitting ? (
                  <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <FiSend size={14} />
                    <span>SEND MESSAGE</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* In-page Document Viewer Modal */}
      {activeViewerDoc && (
        <DocumentViewer 
          document={activeViewerDoc} 
          onClose={() => setActiveViewerDoc(null)} 
        />
      )}

      {/* In-page Profile Image Modal */}
      {activeProfileModalPhoto && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in cursor-pointer"
          onClick={() => setActiveProfileModalPhoto(null)}
        >
          <div 
            className="relative max-w-xl max-h-[85vh] p-2 bg-zinc-900 border border-zinc-700/50 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveProfileModalPhoto(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-zinc-950/80 border border-zinc-700 text-zinc-300 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              title="Close image"
            >
              ✕
            </button>
            <img 
              src={activeProfileModalPhoto} 
              alt="Profile Full View" 
              className="w-full h-full max-h-[80vh] object-contain rounded-2xl"
              onError={(e) => { e.target.src = '/media/profile/profile.png'; }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
