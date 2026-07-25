import { 
  db 
} from './config';
export { db };
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  orderBy, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';

// ==========================================
// 1. Profile Queries
// ==========================================
export async function getProfile(userId) {
  if (!userId) return null;
  try {
    const docRef = doc(db, 'profile', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error fetching profile: ", error);
    throw error;
  }
}

export async function updateProfile(userId, data) {
  if (!userId) throw new Error("userId is required");
  try {
    const docRef = doc(db, 'profile', userId);
    await setDoc(docRef, { ...data, userId }, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating profile: ", error);
    throw error;
  }
}

// ==========================================
// 2. Skills Queries
// ==========================================
export async function getSkills(userId, role) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'skills');
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (role) {
      return list.filter(item => item.role === role);
    }
    return list;
  } catch (error) {
    console.error("Error fetching skills: ", error);
    throw error;
  }
}

export async function addSkill(userId, skill) {
  if (!userId) throw new Error("userId is required");
  try {
    const colRef = collection(db, 'skills');
    const docRef = await addDoc(colRef, { 
      ...skill, 
      userId,
      role: skill.role || 'software_engineering' // Default safety
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding skill: ", error);
    throw error;
  }
}

export async function updateSkill(id, skill) {
  try {
    const docRef = doc(db, 'skills', id);
    await setDoc(docRef, skill, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating skill: ", error);
    throw error;
  }
}

export async function deleteSkill(id) {
  try {
    const docRef = doc(db, 'skills', id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting skill: ", error);
    throw error;
  }
}


// ==========================================
// 2.5. Languages Queries
// ==========================================
export async function getLanguages(userId) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'languages');
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error("Error fetching languages: ", error);
    throw error;
  }
}

export async function addLanguage(userId, lang) {
  if (!userId) throw new Error("userId is required");
  try {
    const colRef = collection(db, 'languages');
    const docRef = await addDoc(colRef, { 
      ...lang, 
      userId
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding language: ", error);
    throw error;
  }
}

export async function updateLanguage(id, lang) {
  try {
    const docRef = doc(db, 'languages', id);
    await setDoc(docRef, lang, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating language: ", error);
    throw error;
  }
}

export async function deleteLanguage(id) {
  try {
    const docRef = doc(db, 'languages', id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting language: ", error);
    throw error;
  }
}

// 3. Experience Queries
// ==========================================
export async function getExperience(userId, role) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'experience');
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (role) {
      return list.filter(item => item.role === role);
    }
    return list;
  } catch (error) {
    console.error("Error fetching experience: ", error);
    throw error;
  }
}

export async function addExperience(userId, experience) {
  if (!userId) throw new Error("userId is required");
  try {
    const colRef = collection(db, 'experience');
    const docRef = await addDoc(colRef, { 
      ...experience, 
      userId,
      role: experience.role || 'software_engineering'
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding experience: ", error);
    throw error;
  }
}

export async function updateExperience(id, exp) {
  try {
    const docRef = doc(db, 'experience', id);
    await setDoc(docRef, exp, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating experience: ", error);
    throw error;
  }
}

export async function deleteExperience(id) {
  try {
    const docRef = doc(db, 'experience', id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting experience: ", error);
    throw error;
  }
}

// ==========================================
// 4. Projects Queries
// ==========================================
export async function getProjects(userId, role = 'software_engineering') {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'projects');
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (role) {
      return list.filter(item => item.role === role);
    }
    return list;
  } catch (error) {
    console.error("Error fetching projects: ", error);
    throw error;
  }
}

export async function getGallery(userId) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'gallery');
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return list.filter(item => item.role === 'food_beverage');
  } catch (error) {
    console.error("Error fetching gallery: ", error);
    throw error;
  }
}

export async function addGalleryItem(userId, item) {
  if (!userId) throw new Error("userId is required");
  try {
    const colRef = collection(db, 'gallery');
    const docRef = await addDoc(colRef, {
      ...item,
      userId,
      role: 'food_beverage'
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding gallery item: ", error);
    throw error;
  }
}

export async function addProject(userId, project) {
  if (!userId) throw new Error("userId is required");
  try {
    const colRef = collection(db, 'projects');
    const docRef = await addDoc(colRef, { 
      ...project, 
      userId,
      role: project.role || 'software_engineering'
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding project: ", error);
    throw error;
  }
}

export async function updateProject(id, proj) {
  try {
    const docRef = doc(db, 'projects', id);
    await setDoc(docRef, proj, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating project: ", error);
    throw error;
  }
}

export async function deleteProject(id) {
  try {
    const docRef = doc(db, 'projects', id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting project: ", error);
    throw error;
  }
}

// ==========================================
// 5. Documents Queries
// ==========================================
export async function getDocuments(userId) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'documents');
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.error("Error fetching documents: ", error);
    throw error;
  }
}

export async function addDocument(userId, docData) {
  if (!userId) throw new Error("userId is required");
  try {
    const colRef = collection(db, 'documents');
    const docRef = await addDoc(colRef, { 
      ...docData, 
      userId,
      role: docData.role || 'software_engineering'
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding document: ", error);
    throw error;
  }
}

export async function updateDocument(id, docData) {
  try {
    const docRef = doc(db, 'documents', id);
    await setDoc(docRef, docData, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating document: ", error);
    throw error;
  }
}

export async function deleteDocument(id) {
  try {
    const docRef = doc(db, 'documents', id);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting document: ", error);
    throw error;
  }
}

// ==========================================
// 6. Contact Messages Queries
// ==========================================
export async function sendMessage(msg) {
  try {
    const colRef = collection(db, 'messages');
    const docRef = await addDoc(colRef, {
      ...msg,
      timestamp: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error sending message: ", error);
    throw error;
  }
}

export async function getMessages(userId) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'messages');
    // Using limit to prevent overloading. Sort in JS to avoid index requirement.
    const q = query(colRef, where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    const msgs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return msgs.sort((a,b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
  } catch (error) {
    console.error("Error fetching messages: ", error);
    throw error;
  }
}

// ==========================================
// 7. Activity Log Queries
// ==========================================
export async function logActivity(action, userId) {
  if (!userId) return;
  try {
    const colRef = collection(db, 'activity_logs');
    await addDoc(colRef, {
      action,
      userId,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("Error logging activity: ", error);
  }
}

export async function getActivityLogs(userId) {
  if (!userId) return [];
  try {
    const colRef = collection(db, 'activity_logs');
    // Limit to top 100 logs to prevent overloading, sort by timestamp
    const q = query(colRef, where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    const logs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    // Sort in JS to ensure timestamp order
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 50);
  } catch (error) {
    console.error("Error fetching activity logs: ", error);
    throw error;
  }
}

// ==========================================
// 8. User Management
// ==========================================
export function generateUserSlug(fullName, uid) {
  const baseSlug = (fullName || 'user')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const shortUid = uid.slice(0, 5).toLowerCase();
  return `${baseSlug}-${shortUid}`;
}

export async function getUserBySlug(slug) {
  if (!slug) return null;
  try {
    const colRef = collection(db, 'users');
    
    // 1. Try matching the exact slug case-sensitively
    let q = query(colRef, where('slug', '==', slug), limit(1));
    let snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data();
    }
    
    // 2. Try matching the lowercase slug
    q = query(colRef, where('slug', '==', slug.toLowerCase()), limit(1));
    snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data();
    }
    
    return null;
  } catch (error) {
    console.error("Error getting user by slug: ", error);
    return null;
  }
}

export async function getUserDoc(uid) {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error getting user doc: ", error);
    return null;
  }
}

export async function registerUserDoc(uid, userData) {
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      const slug = generateUserSlug(userData.fullName || userData.name, uid);
      const userDataToSave = {
        uid,
        fullName: userData.fullName || 'Anonymous User',
        email: userData.email,
        photoURL: userData.photoURL || '/media/profile/profile.png',
        role: userData.role || 'software_engineering', // Mandated by select screen
        slug,
        createdAt: new Date().toISOString()
      };
      await setDoc(docRef, userDataToSave);

      // Initialize clean default profile document for biography & intro separation
      const profileRef = doc(db, 'profile', uid);
      const activeRole = userData.role || 'software_engineering';
      const defaultProfile = {
        title: activeRole === 'software_engineering' 
          ? 'Full Stack Engineer' 
          : activeRole === 'accounting_management' 
          ? 'Financial & Accounting Specialist' 
          : 'Food & Beverage Professional',
        heroBio: '',
        bio: '',
        location: '',
        phone: '',
        socialLinks: {},
        photoURL: userData.photoURL || '/media/profile/profile.png'
      };
      
      await setDoc(profileRef, { ...defaultProfile, userId: uid, role: activeRole });

      return userDataToSave;
    } else {
      return docSnap.data();
    }
  } catch (error) {
    console.error("Critical error in registerUserDoc: ", error);
    throw error;
  }
}

export async function updateUserDoc(uid, data) {
  try {
    const docRef = doc(db, 'users', uid);
    await setDoc(docRef, data, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating user doc: ", error);
    throw error;
  }
}

// ==========================================
// 9. Database Auto-Seeder
// ==========================================
export async function seedDatabaseIfEmpty() {
  try {
    console.log("Checking and seeding demo accounts in Firestore...");

    // Helper functions to prevent duplicate seeding
    const seedSkills = async (uid, skillsList) => {
      const q = query(collection(db, 'skills'), where('userId', '==', uid));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const s of skillsList) {
          await addDoc(collection(db, 'skills'), s);
        }
      }
    };

    const seedExperience = async (uid, expList) => {
      const q = query(collection(db, 'experience'), where('userId', '==', uid));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const e of expList) {
          await addDoc(collection(db, 'experience'), e);
        }
      }
    };

    const seedProjects = async (uid, projList, isGallery = false) => {
      const colName = isGallery ? 'gallery' : 'projects';
      const q = query(collection(db, colName), where('userId', '==', uid));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const p of projList) {
          await addDoc(collection(db, colName), p);
        }
      }
    };

    const seedDocuments = async (uid, docList) => {
      const q = query(collection(db, 'documents'), where('userId', '==', uid));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const d of docList) {
          await addDoc(collection(db, 'documents'), d);
        }
      }
    };

    // 1. Seed Alex Rivera (Software)
    await setDoc(doc(db, 'users', 'demo-software-engineer'), {
      uid: 'demo-software-engineer',
      fullName: 'Alex Rivera',
      email: 'alex@sylivie.demo',
      photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
      role: 'software_engineering',
      slug: 'alex-rivera',
      createdAt: new Date().toISOString()
    });
    await setDoc(doc(db, 'profile', 'demo-software-engineer'), {
      userId: 'demo-software-engineer',
      role: 'software_engineering',
      title: 'Lead Full Stack Engineer & 3D Web Creator',
      heroBio: "I build immersive 3D web experiences, robust APIs, and real-time dashboards. Let's design something extraordinary.",
      careerObjectives: "My career objective is to design and develop highly interactive, performant 3D web applications and cloud architectures that solve complex business needs.",
      bio: "Passionate Lead Full Stack Engineer with 5+ years of experience building immersive, interactive 3D web experiences, robust server-side APIs, and scalable databases. Specializing in React, Node.js, and high-performance WebGL animations.",
      location: 'New York, USA',
      phone: '+1 (555) 019-2834',
      socialLinks: { github: 'https://github.com', linkedin: 'https://linkedin.com', twitter: 'https://twitter.com', instagram: 'https://instagram.com' }
    });
    const swSkills = [
      { skillName: "HTML", percentage: 95, category: "Frontend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "CSS", percentage: 90, category: "Frontend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "JavaScript", percentage: 95, category: "Frontend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "React.js", percentage: 90, category: "Frontend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "Tailwind CSS", percentage: 90, category: "Frontend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "Firebase", percentage: 85, category: "Backend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "Node.js", percentage: 80, category: "Backend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "Express.js", percentage: 80, category: "Backend", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "Firestore", percentage: 85, category: "Database", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "MySQL", percentage: 75, category: "Database", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "Git", percentage: 90, category: "Additional", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "GitHub", percentage: 90, category: "Additional", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "UI/UX Design", percentage: 80, category: "Additional", role: "software_engineering", userId: "demo-software-engineer" },
      { skillName: "API Integration", percentage: 90, category: "Additional", role: "software_engineering", userId: "demo-software-engineer" }
    ];
    await seedSkills('demo-software-engineer', swSkills);

    const swExperiences = [
      {
        company: "MetaVerse Solutions",
        position: "Senior Full Stack Architect",
        description: "Architected and delivered low-latency interactive WebGL dashboards for real-time traffic monitoring. Maintained and scaled cloud services with Firestore and Google Cloud Functions, reducing database response time by 40%.",
        technologies: "React, Node.js, WebGL, Firestore, GCP",
        startDate: "2024-03",
        endDate: "Present",
        role: "software_engineering",
        userId: "demo-software-engineer"
      },
      {
        company: "HexaDev Studio",
        position: "Lead Frontend Engineer",
        description: "Managed a group of 5 developers building responsive single-page platforms. Refactored the core application codebase to use Tailwind CSS and customized build tools, boosting page performance by 30%.",
        technologies: "React, Tailwind CSS, Framer Motion, Redux",
        startDate: "2022-06",
        endDate: "2024-02",
        role: "software_engineering",
        userId: "demo-software-engineer"
      },
      {
        company: "Upwork & Freelance",
        position: "Full Stack Developer",
        description: "Designed, integrated, and optimized modern web products for worldwide clients. Standardized responsive design principles, custom API routes, and database optimizations.",
        technologies: "React, Node.js, Express, MySQL, Firebase",
        startDate: "2020-01",
        endDate: "2022-05",
        role: "software_engineering",
        userId: "demo-software-engineer"
      }
    ];
    await seedExperience('demo-software-engineer', swExperiences);

    const swProjects = [
      {
        projectName: "HyperDashboard 3D",
        description: "An immersive 3D administration control center rendering active database events, page views, and node activity. Highly responsive design with complete user access configurations.",
        technologies: "React, React Three Fiber, Tailwind, Firebase",
        githubLink: "https://github.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
        role: "software_engineering",
        userId: "demo-software-engineer"
      },
      {
        projectName: "GlassyAuth Gatekeeper",
        description: "A secure credentials verification landing page featuring interactive glassmorphic hover nodes and smooth page transitions.",
        technologies: "React, Framer Motion, Tailwind CSS, Firestore",
        githubLink: "https://github.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
        role: "software_engineering",
        userId: "demo-software-engineer"
      }
    ];
    await seedProjects('demo-software-engineer', swProjects);

    const swDocuments = [
      {
        title: "Lead Full Stack CV & Resume",
        category: "CV/Resume",
        fileURL: "/media/documents/resume.pdf",
        uploadDate: "2026-06-12",
        userId: "demo-software-engineer",
        role: "software_engineering"
      },
      {
        title: "Vite + React Portfolio Guide",
        category: "Project Documentation",
        fileURL: "/media/documents/project_docs.txt",
        uploadDate: "2026-06-12",
        userId: "demo-software-engineer",
        role: "software_engineering"
      },
      {
        title: "React Developer Credential",
        category: "Certificates",
        fileURL: "/media/certificates/react_cert.png",
        uploadDate: "2026-06-12",
        userId: "demo-software-engineer",
        role: "software_engineering"
      }
    ];
    await seedDocuments('demo-software-engineer', swDocuments);


    // 2. Seed Chef Pierre (Gastronomy)
    await setDoc(doc(db, 'users', 'demo-food-beverage'), {
      uid: 'demo-food-beverage',
      fullName: 'Chef Pierre',
      email: 'pierre@sylivie.demo',
      photoURL: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80',
      role: 'food_beverage',
      slug: 'chef-pierre',
      createdAt: new Date().toISOString()
    });
    await setDoc(doc(db, 'profile', 'demo-food-beverage'), {
      userId: 'demo-food-beverage',
      role: 'food_beverage',
      title: 'F&B Operations Director & Gastronomy Consultant',
      heroBio: "I specialize in organic gastronomy, menu engineering, and Michelin-grade service standards. Let's create something delicious.",
      careerObjectives: "My career objective is to lead world-class culinary operations, design innovative farm-to-table dining experiences, and implement highest safety standards.",
      bio: "Lead Food & Beverage Director and Executive Chef with 6+ years of experience managing high-volume culinary operations, designing signature cocktail menus, and maintaining Michelin-grade service standards. Specialized in kitchen management, recipe engineering, and luxury guest relations.",
      location: 'Paris, France',
      phone: '+33 6 1234 5678',
      socialLinks: { linkedin: 'https://linkedin.com', instagram: 'https://instagram.com' }
    });
    const fbSkills = [
      { skillName: "Culinary Arts & Prep", percentage: 95, category: "Gastronomy & Prep", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Menu & Recipe Design", percentage: 90, category: "Gastronomy & Prep", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Food Safety (HACCP)", percentage: 98, category: "Gastronomy & Prep", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Staff Training & Service", percentage: 92, category: "Gastronomy & Prep", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Mixology & Beverage Prep", percentage: 94, category: "Mixology & Spirits", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Wine & Spirits Pairing", percentage: 88, category: "Mixology & Spirits", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Bar Inventory & Costing", percentage: 85, category: "Mixology & Spirits", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "F&B Cost Control", percentage: 90, category: "Kitchen Operations", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Vendor Negotiations", percentage: 86, category: "Kitchen Operations", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Event Catering Planner", percentage: 92, category: "Kitchen Operations", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "POS Systems Management", percentage: 90, category: "F&B Management", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Guest Relations & CRM", percentage: 94, category: "F&B Management", role: "food_beverage", userId: "demo-food-beverage" },
      { skillName: "Budgeting & Financials", percentage: 85, category: "F&B Management", role: "food_beverage", userId: "demo-food-beverage" }
    ];
    await seedSkills('demo-food-beverage', fbSkills);

    const fbExperiences = [
      {
        company: "Le Petit Bistro & Lounge",
        position: "Food & Beverage Director",
        description: "Oversaw daily operations of a 3-star kitchen and premium cocktail lounge. Reduced food cost overhead by 12% through supplier contract negotiations while maintaining organic certification standards.",
        technologies: "Inventory Costing, Staff Training, Mixology, HACCP",
        startDate: "2024-01",
        endDate: "Present",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        company: "Grand Riviera Luxury Hotel",
        position: "Executive Sous Chef",
        description: "Directed a team of 14 kitchen staff for high-end hotel catering. Designed seasonal menus incorporating regional ingredients, resulting in a 20% increase in banquet booking revenue.",
        technologies: "Kitchen Management, Menu Engineering, Guest Relations",
        startDate: "2022-04",
        endDate: "2023-12",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        company: "Royal Cruise Lines",
        position: "Senior Mixologist & Sommelier",
        description: "Curated premium wine lists and designed a custom cocktail menu featured across 3 on-board lounges. Conducted educational pairing seminars for VIP guests.",
        technologies: "Mixology, Wine Pairing, Customer CRM, Fine Dining",
        startDate: "2020-03",
        endDate: "2022-03",
        role: "food_beverage",
        userId: "demo-food-beverage"
      }
    ];
    await seedExperience('demo-food-beverage', fbExperiences);

    const fbProjects = [
      {
        projectName: "Signature Craft Cocktail Menu",
        description: "A digital recipe and preparation guidebook showcasing original cocktail infusions, custom bitters ratios, and styling templates for luxury cocktail lounges.",
        technologies: "Mixology, Ingredient Costing, Branding, Presentation",
        githubLink: "https://instagram.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        projectName: "Michelin-Grade Banquet Menu",
        description: "An interactive digital catering proposal showcasing a 5-course seasonal menu with full nutritional reports and custom wine pairing options.",
        technologies: "Menu Design, Culinary Arts, Nutrition, Costing",
        githubLink: "https://instagram.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        projectName: "Artisanal French Pastry Showcase",
        description: "A luxury patisserie catalog highlighting sourdough Viennoiserie, French chocolate tempering, and wedding cake design collections.",
        technologies: "French Pastry, Chocolate Artistry, Dessert Design",
        githubLink: "https://instagram.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        projectName: "Organic Farm-to-Table Tasting",
        description: "Seasonal multi-course tasting menu sourcing 100% micro-regional organic produce, complete with sommelier wine pairings.",
        technologies: "Organic Sourcing, Sustainable Kitchen, Wine Pairing",
        githubLink: "https://instagram.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        projectName: "Gourmet Seafood Platter Curation",
        description: "Fresh Atlantic oysters, pan-seared sea bass, and citrus reduction emulsion designed for VIP oceanfront banquets.",
        technologies: "Seafood Mastery, Plating Artistry, HACCP Compliance",
        githubLink: "https://instagram.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
        role: "food_beverage",
        userId: "demo-food-beverage"
      },
      {
        projectName: "Premium Steakhouse Cut Plating",
        description: "Dry-aged Wagyu beef cuts cooked over oakwood charcoals, paired with truffle bone marrow reductions.",
        technologies: "Meat Aging, Flame Grill Tech, Sauce Reduction",
        githubLink: "https://instagram.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        role: "food_beverage",
        userId: "demo-food-beverage"
      }
    ];
    await seedProjects('demo-food-beverage', fbProjects, true);

    const fbDocuments = [
      {
        title: "Master Culinary Arts Resume",
        category: "CV/Resume",
        fileURL: "/media/documents/resume.pdf",
        uploadDate: "2026-06-12",
        userId: "demo-food-beverage",
        role: "food_beverage"
      },
      {
        title: "ServSafe Manager Food Certificate",
        category: "Certificates",
        fileURL: "/media/certificates/react_cert.png",
        uploadDate: "2026-06-12",
        userId: "demo-food-beverage",
        role: "food_beverage"
      },
      {
        title: "Advanced Mixology Sommelier Credentials",
        category: "Certificates",
        fileURL: "/media/certificates/react_cert.png",
        uploadDate: "2026-06-12",
        userId: "demo-food-beverage",
        role: "food_beverage"
      }
    ];
    await seedDocuments('demo-food-beverage', fbDocuments);


    // 3. Seed Sarah Jenkins (Accounting)
    await setDoc(doc(db, 'users', 'demo-accounting-management'), {
      uid: 'demo-accounting-management',
      fullName: 'Sarah Jenkins',
      email: 'sarah@sylivie.demo',
      photoURL: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
      role: 'accounting_management',
      slug: 'sarah-jenkins',
      createdAt: new Date().toISOString()
    });
    await setDoc(doc(db, 'profile', 'demo-accounting-management'), {
      userId: 'demo-accounting-management',
      role: 'accounting_management',
      title: 'Senior CPA & Financial Planning Consultant',
      heroBio: "I specialize in corporate taxation, audit compliance, and financial forecast models. Let's build a stable financial future.",
      careerObjectives: "My career objective is to guide corporate entities through tax complexities, audit compliance, and implement cost-saving accounting strategies.",
      bio: "Senior Certified Public Accountant (CPA) and Corporate Tax Manager with 6+ years of experience directing finance, audits, and compliance portfolios. Specialized in corporate taxation, GAAP/IFRS standards implementation, cost accounting, and automating payroll workflows.",
      location: 'Chicago, USA',
      phone: '+1 (312) 555-0143',
      socialLinks: { linkedin: 'https://linkedin.com' }
    });
    const acctSkills = [
      { skillName: "Financial Reporting", percentage: 95, category: "Financial Reporting", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "General Ledger & Prep", percentage: 92, category: "Financial Reporting", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "GAAP & IFRS Standards", percentage: 96, category: "Financial Reporting", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Internal Auditing", percentage: 90, category: "Auditing & Compliance", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Risk Assessment & Controls", percentage: 88, category: "Auditing & Compliance", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Sarbanes-Oxley (SOX)", percentage: 90, category: "Auditing & Compliance", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Corporate Taxation", percentage: 94, category: "Tax & Strategy", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Tax Optimization Plans", percentage: 92, category: "Tax & Strategy", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "M&A Tax Advisory", percentage: 80, category: "Tax & Strategy", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "QuickBooks & SAP ERP", percentage: 94, category: "Systems & Tools", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Advanced Excel modeling", percentage: 98, category: "Systems & Tools", role: "accounting_management", userId: "demo-accounting-management" },
      { skillName: "Budget Forecasting Tools", percentage: 88, category: "Systems & Tools", role: "accounting_management", userId: "demo-accounting-management" }
    ];
    await seedSkills('demo-accounting-management', acctSkills);

    const acctExperiences = [
      {
        company: "Apex Financial Advisors",
        position: "Senior Tax Planning Manager",
        description: "Formulated tax strategies for 20+ mid-size corporate clients, resulting in an average tax liability reduction of 15%. Led audit compliance prep work, minimizing regulatory risk.",
        technologies: "Corporate Tax, QuickBooks, IFRS Compliance",
        startDate: "2024-02",
        endDate: "Present",
        role: "accounting_management",
        userId: "demo-accounting-management"
      },
      {
        company: "Midwest Accounting Partners",
        position: "Senior Auditor & CPA",
        description: "Conducted financial statement audits, general ledger reconciliations, and internal control reviews. Standardized reporting formats, accelerating final audit delivery by 18%.",
        technologies: "GAAP Compliance, Auditing, Excel Modeling, SAP Finance",
        startDate: "2021-08",
        endDate: "2024-01",
        role: "accounting_management",
        userId: "demo-accounting-management"
      },
      {
        company: "Vanguard Retail Corp",
        position: "Corporate Tax Accountant",
        description: "Prepared state and federal corporate tax returns, conducted monthly close, and supported inventory valuation reconciliations. Automated payroll expense mapping.",
        technologies: "State Tax, ERP Systems, Payroll Automation",
        startDate: "2020-02",
        endDate: "2021-07",
        role: "accounting_management",
        userId: "demo-accounting-management"
      }
    ];
    await seedExperience('demo-accounting-management', acctExperiences);

    const acctProjects = [
      {
        projectName: "Corporate Tax Restructuring Case",
        description: "Designed and executed a full corporate tax structure overhaul for a multi-entity retail firm, yielding $120K annual recurring savings and establishing SOX compliance controls.",
        technologies: "Tax Compliance, Structural Strategy, Corporate Law",
        githubLink: "https://linkedin.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80",
        role: "accounting_management",
        userId: "demo-accounting-management"
      },
      {
        projectName: "Automated Reconciliation Pipeline",
        description: "Developed custom Excel/VBA financial model pipelines mapping ledger transactions to bank accounts, reducing human error rate by 95% and saving 24 hours of manual labor per month.",
        technologies: "VBA Modeling, SAP Integration, Process Automation",
        githubLink: "https://linkedin.com",
        liveDemo: "https://example.com",
        photoURL: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
        role: "accounting_management",
        userId: "demo-accounting-management"
      }
    ];
    await seedProjects('demo-accounting-management', acctProjects);

    const acctDocuments = [
      {
        title: "Senior CPA Resume & CV Portfolio",
        category: "CV/Resume",
        fileURL: "/media/documents/resume.pdf",
        uploadDate: "2026-06-12",
        userId: "demo-accounting-management",
        role: "accounting_management"
      },
      {
        title: "Certified Public Accountant License",
        category: "Certificates",
        fileURL: "/media/certificates/react_cert.png",
        uploadDate: "2026-06-12",
        userId: "demo-accounting-management",
        role: "accounting_management"
      },
      {
        title: "Tax Optimization Guide for LLCs",
        category: "Whitepapers",
        fileURL: "/media/documents/project_docs.txt",
        uploadDate: "2026-06-12",
        userId: "demo-accounting-management",
        role: "accounting_management"
      }
    ];
    await seedDocuments('demo-accounting-management', acctDocuments);

    console.log("Demo accounts seeded successfully!");
  } catch (error) {
    console.error("Error seeding database: ", error);
  }
}

// Purge user's entire portfolio data from Firestore collections
export async function deleteUserPortfolioData(uid) {
  if (!uid) return;

  const safeDeleteDoc = async (docRef) => {
    try {
      await deleteDoc(docRef);
    } catch (e) {
      console.warn(`Permission denied or error deleting document ${docRef.path}:`, e);
    }
  };

  try {
    // 1. Delete user doc
    await safeDeleteDoc(doc(db, 'users', uid));

    // 2. Delete profile doc
    await safeDeleteDoc(doc(db, 'profile', uid));

    // Helper to query and delete all docs matching a filter
    const deleteMatchingDocs = async (collectionName) => {
      try {
        const q = query(collection(db, collectionName), where('userId', '==', uid));
        const snap = await getDocs(q);
        const deletePromises = snap.docs.map(d => safeDeleteDoc(d.ref));
        await Promise.all(deletePromises);
      } catch (e) {
        console.warn(`Permission denied or error fetching/deleting from ${collectionName}:`, e);
      }
    };

    // 3. Delete related collections
    const collectionsToDelete = [
      'skills',
      'experience',
      'projects',
      'gallery',
      'documents',
      'languages',
      'activity_logs',
      'messages'
    ];

    for (const col of collectionsToDelete) {
      await deleteMatchingDocs(col);
    }

    console.log(`Purged all Firestore data for user: ${uid}`);
    return true;
  } catch (error) {
    console.error("Error purging user data: ", error);
    throw error;
  }
}
