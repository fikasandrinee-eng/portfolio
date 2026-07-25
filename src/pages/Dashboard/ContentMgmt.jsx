import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  getProfile, updateProfile, 
  getSkills, addSkill, updateSkill, deleteSkill,
  getExperience, addExperience, updateExperience, deleteExperience,
  getProjects, addProject, updateProject, deleteProject,
  getGallery, addGalleryItem, 
  logActivity 
} from '../../firebase/db';
import { 
  FiUser, FiAward, FiBriefcase, FiFolder, FiImage, 
  FiPlus, FiEdit2, FiTrash2, FiSave, FiCheck, FiX, FiUpload,
  FiCode, FiCoffee, FiCpu, FiTrendingUp, FiFileText
} from 'react-icons/fi';

export default function ContentMgmt() {
  const { currentUser, userData, loading: authLoading } = useAuth();
  const role = userData?.role; // Do not default here to avoid mixing during load
  const { careerMode } = useTheme(); 
  const [subTab, setSubTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Data collections
  const [profile, setProfile] = useState({});
  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [projects, setProjects] = useState([]);

  // Form Editor states
  const [editSkillId, setEditSkillId] = useState(null);
  const [skillForm, setSkillForm] = useState({ skillName: '', percentage: 90, category: 'Frontend' });
  const [showSkillForm, setShowSkillForm] = useState(false);

  const [editExpId, setEditExpId] = useState(null);
  const [expForm, setExpForm] = useState({ company: '', position: '', description: '', technologies: '', startDate: '', endDate: '' });
  const [showExpForm, setShowExpForm] = useState(false);

  const [editProjId, setEditProjId] = useState(null);
  const [projForm, setProjForm] = useState({ projectName: '', description: '', technologies: '', githubLink: '', liveDemo: '', photoURL: '', category: 'General' });
  const [showProjForm, setShowProjForm] = useState(false);
  const [projectFile, setProjectFile] = useState(null);
  const [projectFilePreview, setProjectFilePreview] = useState(null);

  // Languages state
  const [languages, setLanguages] = useState([]);
  const [editLangId, setEditLangId] = useState(null);
  const [langForm, setLangForm] = useState({ language: '', level: 5 });
  const [showLangForm, setShowLangForm] = useState(false);

  const triggerToast = (msg, type = 'success') => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  // Load all collections
  const loadAllData = async () => {
    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const isSw = role === 'software_engineering';
      const isAcct = role === 'accounting_management';

      const [p, s, e, pr, gallery] = await Promise.all([
        getProfile(currentUser.uid),
        getSkills(currentUser.uid, role),
        getExperience(currentUser.uid, role),
        (isSw || isAcct) ? getProjects(currentUser.uid, role) : [],
        role === 'food_beverage' ? getGallery(currentUser.uid) : []
      ]);

      // Set profile
      if (p) {
        setProfile(p);
      } else {
        setProfile({
          bio: '',
          heroBio: '',
          careerObjectives: '',
          title: '', // Remove default placeholders
          location: '',
          phone: '',
          socialLinks: {}
        });
      }
      
      setSkills(s);
      setExperience(e.sort((a,b) => b.startDate.localeCompare(a.startDate)));
      setProjects((isSw || isAcct) ? pr : gallery);
      setLanguages(p?.languages || []);
    } catch (err) {
      console.error(err);
      triggerToast('Error reloading collection data.', 'error');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadAllData();
  }, [careerMode, currentUser, role, userData]);

  // Helper file upload pointing to local Vite API uploader
  const handleFileUpload = async (file, folder = 'projects') => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              category: folder,
              base64Data: reader.result
            })
          });
          const data = await response.json();
          if (data.success) {
            resolve(data.fileURL);
          } else {
            reject(new Error(data.error || 'Upload failed'));
          }
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // ==========================================
  // Profile Handlers
  // ==========================================
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(currentUser.uid, {
        ...profile,
        role // Ensure role is saved
      });
      await logActivity('Updated biography content & profile info.', currentUser.uid);
      triggerToast('Profile bio updated successfully.');
    } catch (err) {
      console.error(err);
      triggerToast('Error saving profile changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // Skills Handlers
  // ==========================================
  const handleSkillSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skillData = {
        skillName: skillForm.skillName,
        percentage: Number(skillForm.percentage),
        category: skillForm.category,
        role // Save standardized role
      };

      if (editSkillId) {
        await updateSkill(editSkillId, skillData);
        await logActivity(`Edited skill: ${skillData.skillName}`, currentUser.uid);
        triggerToast('Skill updated successfully.');
      } else {
        await addSkill(currentUser.uid, skillData);
        await logActivity(`Added skill: ${skillData.skillName}`, currentUser.uid);
        triggerToast('Skill registered successfully.');
      }

      setSkillForm({ skillName: '', percentage: 90, category: role === 'software_engineering' ? 'Frontend' : role === 'accounting_management' ? 'Financial Reporting' : 'Gastronomy & Prep' });
      setEditSkillId(null);
      setShowSkillForm(false);
      loadAllData();
    } catch (err) {
      console.error(err);
      triggerToast('Failed to save skill.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSkillDelete = async (id, name) => {
    if (!window.confirm(`Delete skill ${name}?`)) return;
    try {
      await deleteSkill(id);
      await logActivity(`Deleted skill: ${name}`, currentUser.uid);
      triggerToast('Skill removed successfully.');
      loadAllData();
    } catch (err) {
      console.error(err);
      triggerToast('Error deleting skill.', 'error');
    }
  };

  // ==========================================
  // Languages Handlers
  // ==========================================
  const handleLangSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const newLang = {
        id: editLangId || `lang-${Date.now()}`,
        language: langForm.language,
        level: Number(langForm.level)
      };

      let updatedLanguages = [];
      if (editLangId) {
        updatedLanguages = languages.map(l => l.id === editLangId ? newLang : l);
      } else {
        updatedLanguages = [...languages, newLang];
      }

      const updatedProfile = {
        ...profile,
        languages: updatedLanguages
      };

      await updateProfile(currentUser.uid, updatedProfile);
      await logActivity(`${editLangId ? 'Edited' : 'Added'} language: ${langForm.language}`, currentUser.uid);
      
      setProfile(updatedProfile);
      setLanguages(updatedLanguages);
      setLangForm({ language: '', level: 5 });
      setEditLangId(null);
      setShowLangForm(false);
      triggerToast('Language saved successfully.');
    } catch (err) {
      console.error("Error saving language: ", err);
      triggerToast('Failed to save language.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLangDelete = async (id, name) => {
    if (!window.confirm(`Delete language ${name}?`)) return;
    try {
      const updatedLanguages = languages.filter(l => l.id !== id);
      const updatedProfile = {
        ...profile,
        languages: updatedLanguages
      };

      await updateProfile(currentUser.uid, updatedProfile);
      await logActivity(`Deleted language: ${name}`, currentUser.uid);
      
      setProfile(updatedProfile);
      setLanguages(updatedLanguages);
      triggerToast('Language removed successfully.');
    } catch (err) {
      console.error(err);
      triggerToast('Error deleting language.', 'error');
    }
  };

  // ==========================================
  // Experience Handlers
  // ==========================================
  const handleExpSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const expData = {
        ...expForm,
        role // Save standardized role
      };

      if (editExpId) {
        await updateExperience(editExpId, expData);
        await logActivity(`Edited experience role: ${expForm.position} at ${expForm.company}`, currentUser.uid);
        triggerToast('Experience updated successfully.');
      } else {
        await addExperience(currentUser.uid, expData);
        await logActivity(`Added experience role: ${expForm.position} at ${expForm.company}`, currentUser.uid);
        triggerToast('Experience added successfully.');
      }
      setExpForm({ company: '', position: '', description: '', technologies: '', startDate: '', endDate: '' });
      setEditExpId(null);
      setShowExpForm(false);
      loadAllData();
    } catch (err) {
      console.error(err);
      triggerToast('Failed to save experience.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExpDelete = async (id, comp, pos) => {
    if (!window.confirm(`Delete experience ${pos} at ${comp}?`)) return;
    try {
      await deleteExperience(id);
      await logActivity(`Deleted experience: ${pos} at ${comp}`, currentUser.uid);
      triggerToast('Experience deleted.');
      loadAllData();
    } catch (err) {
      console.error(err);
      triggerToast('Error deleting experience.', 'error');
    }
  };

  // ==========================================
  // Projects Handlers
  // ==========================================
  const handleProjectFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProjectFile(file);
      setProjectFilePreview(URL.createObjectURL(file));
    }
  };

  const handleProjSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalPhotoURL = projForm.photoURL;
      if (projectFile) {
        // If editing and replacing the image, delete the old physical file first
        if (editProjId && projForm.photoURL && projForm.photoURL.startsWith('/media/')) {
          try {
            await fetch('/api/delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fileURL: projForm.photoURL })
            });
          } catch (delErr) {
            console.error('Failed to delete old project image:', delErr);
          }
        }
        finalPhotoURL = await handleFileUpload(projectFile, role === 'software_engineering' ? 'projects' : 'gallery');
      }

      const projectData = {
        ...projForm,
        photoURL: finalPhotoURL,
        role // Save standardized role
      };

      if (editProjId) {
        await updateProject(editProjId, projectData);
        triggerToast('Project updated successfully.');
      } else {
        if (role === 'software_engineering') {
          await addProject(currentUser.uid, projectData);
        } else {
          await addGalleryItem(currentUser.uid, projectData);
        }
        triggerToast('Record added successfully.');
      }

      setProjForm({ projectName: '', description: '', technologies: '', githubLink: '', liveDemo: '', photoURL: '/media/projects/dashboard.png', category: 'Food' });
      setEditProjId(null);
      setShowProjForm(false);
      setProjectFile(null);
      loadAllData();
    } catch (err) {
      console.error(err);
      triggerToast('Error saving details.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleProjDelete = async (id, name) => {
    if (!window.confirm(`Delete project ${name}?`)) return;
    try {
      // Find project's photo URL from local state before deleting from Firestore
      const target = projects.find(p => p.id === id);
      if (target?.photoURL && target.photoURL.startsWith('/media/')) {
        try {
          await fetch('/api/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileURL: target.photoURL })
          });
        } catch (delErr) {
          console.error('Failed to delete project physical image:', delErr);
        }
      }
      await deleteProject(id);
      await logActivity(`Deleted project: ${name}`, currentUser.uid);
      triggerToast('Project removed successfully.');
      loadAllData();
    } catch (err) {
      console.error(err);
      triggerToast('Failed to delete project.', 'error');
    }
  };

  // Prevent rendering forms if auth or user data is still resolving
  if (loading || authLoading || !userData) {
    return (
      <div className="flex flex-col justify-center items-center py-40 gap-4">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-zinc-500 font-mono text-[10px] tracking-widest uppercase animate-pulse">Syncing Industrial Data...</p>
      </div>
    );
  }

  // If we have user data but no role, we should ideally be redirected, 
  // but as a safety, if role is missing, we show a role selection reminder.
  if (!role) {
    return (
      <div className="flex flex-col justify-center items-center py-40 text-center space-y-4">
        <h2 className="text-xl font-bold text-zinc-200">Industry Profile Incomplete</h2>
        <p className="text-zinc-500 text-sm max-w-sm">Please sign out and sign in again to select your professional industry.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left relative">
      
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl border font-mono text-xs tracking-wider flex items-center gap-3 shadow-2xl ${
          toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 glow-green-sm' :
          'bg-red-500/10 border-red-500/40 text-red-400'
        }`}>
          <div className={`w-2 h-2 rounded-full ${toast.type === 'success' ? 'bg-emerald-400' : 'bg-red-400'}`}></div>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100 dark:text-zinc-100 light:text-zinc-950 font-mono tracking-tight uppercase">Portfolio Content</h1>
          <p className="text-zinc-500 text-xs font-mono mt-1">Add, modify and synchronize sections metadata on Firestore.</p>
        </div>
      </div>

      {/* Sub-tab navigation */}
      <div className="flex flex-wrap gap-2 border-b border-zinc-850 dark:border-zinc-850 light:border-zinc-200 pb-4">
        <button 
          onClick={() => setSubTab('profile')} 
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs tracking-widest cursor-pointer transition-all ${
            subTab === 'profile' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 glow-green-sm' : 'text-zinc-400 hover:text-zinc-200 bg-transparent border border-transparent'
          }`}
        >
          <FiUser size={14} />
          <span>PROFILE BIO</span>
        </button>
        <button 
          onClick={() => setSubTab('skills')} 
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs tracking-widest cursor-pointer transition-all ${
            subTab === 'skills' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 glow-green-sm' : 'text-zinc-400 hover:text-zinc-200 bg-transparent border border-transparent'
          }`}
        >
          <FiAward size={14} />
          <span>SKILLS</span>
        </button>
        <button 
          onClick={() => setSubTab('experience')} 
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs tracking-widest cursor-pointer transition-all ${
            subTab === 'experience' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 glow-green-sm' : 'text-zinc-400 hover:text-zinc-200 bg-transparent border border-transparent'
          }`}
        >
          <FiBriefcase size={14} />
          <span>EXPERIENCE</span>
        </button>
        <button
          onClick={() => setSubTab('projects')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-xs tracking-widest cursor-pointer transition-all ${
            subTab === 'projects' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 glow-green-sm' : 'text-zinc-400 hover:text-zinc-200 bg-transparent border border-transparent'
          }`}
        >
          {role === 'software_engineering' ? <FiFolder size={14} /> : role === 'accounting_management' ? <FiFileText size={14} /> : <FiImage size={14} />}
          <span>{role === 'software_engineering' ? 'PROJECTS' : role === 'accounting_management' ? 'PORTFOLIO CASES' : 'GALLERY'}</span>
        </button>
      </div>

      {/* ==============================================================
          PROFILE MANAGEMENT
          ============================================================== */}
      {subTab === 'profile' && (
        <div className="glass p-6 md:p-8 rounded-2xl border border-zinc-800/80 light:border-zinc-200">
          <form onSubmit={handleProfileSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Professional Identity</label>
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-emerald-400 font-mono text-xs">
                   {role === 'software_engineering' ? <FiCpu size={14} /> : role === 'accounting_management' ? <FiTrendingUp size={14} /> : <FiCoffee size={14} />}
                   <span>ROLE: {role === 'software_engineering' ? 'SOFTWARE ENGINEER' : role === 'accounting_management' ? 'ACCOUNTING MANAGEMENT' : 'FOOD & BEVERAGE'}</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Job Title</label>
                <input 
                  type="text" 
                  value={profile.title || ''} 
                  onChange={e => setProfile({...profile, title: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Current Location</label>
                <input 
                  type="text" 
                  value={profile.location || ''} 
                  onChange={e => setProfile({...profile, location: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Phone Details</label>
                <input 
                  type="text" 
                  value={profile.phone || ''} 
                  onChange={e => setProfile({...profile, phone: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">GitHub link</label>
                <input 
                  type="text" 
                  value={profile.socialLinks?.github || ''} 
                  onChange={e => setProfile({
                    ...profile, 
                    socialLinks: { ...profile.socialLinks, github: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">LinkedIn link</label>
                <input 
                  type="text" 
                  value={profile.socialLinks?.linkedin || ''} 
                  onChange={e => setProfile({
                    ...profile, 
                    socialLinks: { ...profile.socialLinks, linkedin: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Twitter link</label>
                <input 
                  type="text" 
                  value={profile.socialLinks?.twitter || ''} 
                  onChange={e => setProfile({
                    ...profile, 
                    socialLinks: { ...profile.socialLinks, twitter: e.target.value }
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Home Section Intro <span className="text-emerald-400/60">(shown in hero)</span></label>
              <textarea 
                rows="3"
                placeholder="Short intro shown on the home hero section (1-2 sentences)..."
                value={profile.heroBio || ''} 
                onChange={e => setProfile({...profile, heroBio: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none resize-none light:bg-white light:border-zinc-200 light:text-zinc-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Career Objectives <span className="text-emerald-400/60">(shown in about section)</span></label>
              <textarea 
                rows="4"
                placeholder="Short career objectives or professional focus..."
                value={profile.careerObjectives || ''} 
                onChange={e => setProfile({...profile, careerObjectives: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none resize-none light:bg-white light:border-zinc-200 light:text-zinc-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Biography Details <span className="text-emerald-400/60">(shown in about section)</span></label>
              <textarea 
                rows="6"
                placeholder="Detailed career biography and background details..."
                value={profile.bio || ''} 
                onChange={e => setProfile({...profile, bio: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none resize-none light:bg-white light:border-zinc-200 light:text-zinc-900"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer glow-green-sm"
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <FiSave size={14} />
                  <span>SYNC PROFILE</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* ==============================================================
          SKILLS EDITOR
          ============================================================== */}
      {subTab === 'skills' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-zinc-300 light:text-zinc-900 font-mono tracking-wider">REGISTERED SKILLS ({skills.length})</h3>
            {!showSkillForm && (
              <button 
                onClick={() => {
                  setEditSkillId(null);
                  setSkillForm({ skillName: '', percentage: 90, category: 'Frontend' });
                  setShowSkillForm(true);
                }}
                className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] tracking-wider hover:bg-emerald-500 hover:text-zinc-950 transition-all cursor-pointer glow-green-sm"
              >
                <span>ADD {role === 'software_engineering' ? 'SKILL' : 'SERVICE'}</span>
              </button>
            )}
          </div>

          {/* Add/Edit Skill Form */}
          {showSkillForm && (
            <div className="glass p-6 rounded-2xl border border-zinc-800/80 light:border-zinc-200 animate-fade-in">
              <form onSubmit={handleSkillSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div className="space-y-2 text-left">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Skill Name</label>
                    <input
                      type="text"
                      required
                      placeholder={role === 'software_engineering' ? "e.g. React.js" : "e.g. Fine Dining Service"}
                      value={skillForm.skillName}
                      onChange={e => setSkillForm({...skillForm, skillName: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                </div>
                <div className="space-y-2 text-left">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Category</label>
                  <select
                    value={skillForm.category}
                    required
                    onChange={e => setSkillForm({...skillForm, category: e.target.value})}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-300 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                  >
                    {role === 'software_engineering' ? (
                      <>
                        <option value="Frontend">Frontend</option>
                        <option value="Backend">Backend</option>
                        <option value="Database">Database</option>
                        <option value="Additional">Additional</option>
                      </>
                    ) : role === 'accounting_management' ? (
                      <>
                        <option value="Financial Reporting">Financial Reporting</option>
                        <option value="Auditing & Compliance">Auditing & Compliance</option>
                        <option value="Tax & Strategy">Tax & Strategy</option>
                        <option value="Systems & Tools">Systems & Tools</option>
                      </>
                    ) : (
                      <>
                        <option value="Gastronomy & Prep">Gastronomy & Prep</option>
                        <option value="Mixology & Spirits">Mixology & Spirits</option>
                        <option value="Service Excellence">Service Excellence</option>
                        <option value="Kitchen Operations">Kitchen Operations</option>
                        <option value="F&B Management">F&B Management</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="space-y-2 text-left">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Percentage ({skillForm.percentage}%)</label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={skillForm.percentage}
                    onChange={e => setSkillForm({...skillForm, percentage: Number(e.target.value)})}
                    className="w-full accent-emerald-500 bg-zinc-900 cursor-pointer h-2 rounded-lg"
                  />
                </div>
                <div className="flex gap-2 justify-end sm:justify-start">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold font-mono text-[10px] tracking-wider hover:bg-emerald-400 transition-all flex items-center gap-1 cursor-pointer glow-green-sm"
                  >
                    <FiCheck size={12} />
                    <span>SAVE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSkillForm(false);
                      setEditSkillId(null);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-850 text-zinc-400 font-mono text-[10px] tracking-wider hover:text-zinc-200 transition-all cursor-pointer light:bg-white light:border-zinc-200"
                  >
                    <FiX size={12} />
                    <span>CANCEL</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Skills Table list */}
          <div className="glass rounded-2xl border border-zinc-800/60 overflow-hidden light:border-zinc-200">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-950/60 border-b border-zinc-850 text-zinc-500 uppercase tracking-wider light:bg-zinc-100 light:border-zinc-200">
                  <th className="px-6 py-4">Skill Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Percentage</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850 dark:divide-zinc-850 light:divide-zinc-200">
                {skills.map(skill => (
                  <tr key={skill.id} className="hover:bg-zinc-900/10 dark:hover:bg-zinc-900/10 light:hover:bg-zinc-50/60">
                    <td className="px-6 py-4 font-bold text-zinc-200 light:text-zinc-800">{skill.skillName}</td>
                    <td className="px-6 py-4 text-emerald-400">{skill.category}</td>
                    <td className="px-6 py-4">{skill.percentage}%</td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2.5">
                      <button
                        onClick={() => {
                          setEditSkillId(skill.id);
                          setSkillForm({ skillName: skill.skillName, percentage: skill.percentage, category: skill.category });
                          setShowSkillForm(true);
                        }}
                        className="p-2 text-zinc-400 hover:text-emerald-400 border border-transparent hover:border-emerald-500/20 rounded transition-all cursor-pointer"
                        title="Edit Skill"
                      >
                        <FiEdit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleSkillDelete(skill.id, skill.skillName)}
                        className="p-2 text-zinc-400 hover:text-red-400 border border-transparent hover:border-red-500/20 rounded transition-all cursor-pointer"
                        title="Delete Skill"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {skills.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-6 text-zinc-600">No skill records configured.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Languages Section */}
          <div className="pt-8 border-t border-zinc-850 dark:border-zinc-850 light:border-zinc-200 mt-8 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-zinc-300 light:text-zinc-900 font-mono tracking-wider">LANGUAGES KNOWN ({languages.length})</h3>
              {!showLangForm && (
                <button 
                  onClick={() => {
                    setEditLangId(null);
                    setLangForm({ language: '', level: 5 });
                    setShowLangForm(true);
                  }}
                  className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] tracking-wider hover:bg-emerald-500 hover:text-zinc-950 transition-all cursor-pointer glow-green-sm"
                >
                  <FiPlus size={12} />
                  <span>ADD LANGUAGE</span>
                </button>
              )}
            </div>

            {/* Add/Edit Language Form */}
            {showLangForm && (
              <div className="glass p-6 rounded-2xl border border-zinc-800/80 light:border-zinc-200 animate-fade-in">
                <form onSubmit={handleLangSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div className="space-y-2 text-left">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Language</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. English, French, Spanish"
                      value={langForm.language}
                      onChange={e => setLangForm({...langForm, language: e.target.value})}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                  </div>
                  <div className="space-y-2 text-left">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Proficiency Level ({langForm.level}/5)</label>
                    <select
                      value={langForm.level}
                      required
                      onChange={e => setLangForm({...langForm, level: Number(e.target.value)})}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-300 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    >
                      <option value="1">1 - Beginner</option>
                      <option value="2">2 - Intermediate</option>
                      <option value="3">3 - Conversational</option>
                      <option value="4">4 - Fluent</option>
                      <option value="5">5 - Native / Bilingual</option>
                    </select>
                  </div>
                  <div className="flex gap-2 justify-end sm:justify-start">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold font-mono text-[10px] tracking-wider hover:bg-emerald-400 transition-all flex items-center gap-1 cursor-pointer glow-green-sm"
                    >
                      <FiCheck size={12} />
                      <span>SAVE</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLangForm(false);
                        setEditLangId(null);
                      }}
                      className="px-4 py-2.5 rounded-lg bg-zinc-900 border border-zinc-850 text-zinc-400 font-mono text-[10px] tracking-wider hover:text-zinc-200 transition-all cursor-pointer light:bg-white light:border-zinc-200"
                    >
                      <FiX size={12} />
                      <span>CANCEL</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Languages Table List */}
            <div className="glass rounded-2xl border border-zinc-800/60 overflow-hidden light:border-zinc-200">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-zinc-950/60 border-b border-zinc-850 text-zinc-500 uppercase tracking-wider light:bg-zinc-100 light:border-zinc-200">
                    <th className="px-6 py-4">Language</th>
                    <th className="px-6 py-4">Proficiency Level</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-850 dark:divide-zinc-850 light:divide-zinc-200">
                  {languages.map(lang => (
                    <tr key={lang.id} className="hover:bg-zinc-900/10 dark:hover:bg-zinc-900/10 light:hover:bg-zinc-50/60">
                      <td className="px-6 py-4 font-bold text-zinc-200 light:text-zinc-800">{lang.language}</td>
                      <td className="px-6 py-4 text-emerald-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < lang.level ? "text-emerald-400" : "text-zinc-700"}>★</span>
                        ))}
                        <span className="ml-2">({lang.level}/5)</span>
                      </td>
                      <td className="px-6 py-4 text-right flex justify-end gap-2.5">
                        <button
                          onClick={() => {
                            setEditLangId(lang.id);
                            setLangForm({ language: lang.language, level: lang.level });
                            setShowLangForm(true);
                          }}
                          className="p-2 text-zinc-400 hover:text-emerald-400 border border-transparent hover:border-emerald-500/20 rounded transition-all cursor-pointer"
                          title="Edit Language"
                        >
                          <FiEdit2 size={13} />
                        </button>
                        <button
                          onClick={() => handleLangDelete(lang.id, lang.language)}
                          className="p-2 text-zinc-400 hover:text-red-400 border border-transparent hover:border-red-500/20 rounded transition-all cursor-pointer"
                          title="Delete Language"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {languages.length === 0 && (
                    <tr>
                      <td colSpan="3" className="text-center py-6 text-zinc-600">No language records configured.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================
          EXPERIENCE TIMELINE EDITOR
          ============================================================== */}
      {subTab === 'experience' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-zinc-300 light:text-zinc-900 font-mono tracking-wider">TIMELINE RECORDS ({experience.length})</h3>
            {!showExpForm && (
              <button 
                onClick={() => {
                  setEditExpId(null);
                  setExpForm({ company: '', position: '', description: '', technologies: '', startDate: '', endDate: '' });
                  setShowExpForm(true);
                }}
                className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] tracking-wider hover:bg-emerald-500 hover:text-zinc-950 transition-all cursor-pointer glow-green-sm"
              >
                <FiPlus size={12} />
                <span>ADD EXPERIENCE</span>
              </button>
            )}
          </div>

          {/* Add/Edit Exp Form */}
          {showExpForm && (
            <div className="glass p-6 rounded-2xl border border-zinc-800/80 light:border-zinc-200 animate-fade-in">
              <form onSubmit={handleExpSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Company/Organization Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. MetaVerse Solutions"
                      value={expForm.company}
                      onChange={e => setExpForm({...expForm, company: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Job Position/Role Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Lead Architect"
                      value={expForm.position}
                      onChange={e => setExpForm({...expForm, position: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Start Date (YYYY-MM)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2024-03"
                      value={expForm.startDate}
                      onChange={e => setExpForm({...expForm, startDate: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">End Date (YYYY-MM or Present)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Present"
                      value={expForm.endDate}
                      onChange={e => setExpForm({...expForm, endDate: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Technologies Used (Comma-separated)</label>
                  <input
                    type="text"
                    placeholder="React, Node.js, WebGL, Firestore"
                    value={expForm.technologies}
                    onChange={e => setExpForm({...expForm, technologies: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">Role Description & Accomplishments</label>
                  <textarea
                    required
                    rows="3"
                    placeholder="Describe your key responsibilities and achievements..."
                    value={expForm.description}
                    onChange={e => setExpForm({...expForm, description: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-300 focus:border-emerald-500/30 outline-none resize-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                  ></textarea>
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold font-mono text-xs tracking-wider hover:bg-emerald-400 transition-all flex items-center gap-1.5 cursor-pointer glow-green-sm"
                  >
                    <FiCheck size={14} />
                    <span>SAVE RECORD</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowExpForm(false);
                      setEditExpId(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-zinc-405 font-mono text-xs tracking-wider hover:text-zinc-200 transition-all cursor-pointer light:bg-white light:border-zinc-200"
                  >
                    <FiX size={14} />
                    <span>CANCEL</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Experience list */}
          <div className="space-y-4">
            {experience.map(exp => (
              <div 
                key={exp.id} 
                className="glass p-5 rounded-2xl border border-zinc-800/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 light:border-zinc-200"
              >
                <div className="space-y-2">
                  <h4 className="font-extrabold text-sm text-zinc-200 light:text-zinc-950">{exp.position} at <span className="text-emerald-400">{exp.company}</span></h4>
                  <p className="text-zinc-500 text-[10px] font-mono">{exp.startDate} - {exp.endDate}</p>
                  <p className="text-xs text-zinc-450 light:text-zinc-650 max-w-2xl line-clamp-2">{exp.description}</p>
                </div>
                <div className="flex gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => {
                      setEditExpId(exp.id);
                      setExpForm({ 
                        company: exp.company, 
                        position: exp.position, 
                        description: exp.description, 
                        technologies: exp.technologies || '', 
                        startDate: exp.startDate, 
                        endDate: exp.endDate 
                      });
                      setShowExpForm(true);
                    }}
                    className="p-2.5 text-zinc-400 hover:text-emerald-400 border border-zinc-850 hover:border-emerald-500/20 rounded-xl transition-all cursor-pointer light:bg-white light:border-zinc-200"
                  >
                    <FiEdit2 size={13} />
                  </button>
                  <button
                    onClick={() => handleExpDelete(exp.id, exp.company, exp.position)}
                    className="p-2.5 text-zinc-400 hover:text-red-405 border border-zinc-850 hover:border-red-500/20 rounded-xl transition-all cursor-pointer light:bg-white light:border-zinc-200"
                  >
                    <FiTrash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
            {experience.length === 0 && (
              <p className="text-zinc-600 font-mono text-xs text-center py-6">Timeline list is empty.</p>
            )}
          </div>
        </div>
      )}

      {/* ==============================================================
          PROJECTS / GALLERY / PORTFOLIO EDITOR
          ============================================================== */}
      {subTab === 'projects' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-zinc-300 light:text-zinc-900 font-mono tracking-wider">
              {role === 'software_engineering' ? 'PROJECT CREDENTIALS' : role === 'accounting_management' ? 'FINANCIAL PORTFOLIOS' : 'GALLERY COLLECTION'} ({projects.length})
            </h3>
            {!showProjForm && (
              <button 
                onClick={() => {
                  setEditProjId(null);
                  setProjForm({ 
                    projectName: '', 
                    description: '', 
                    technologies: '', 
                    githubLink: '', 
                    liveDemo: '', 
                    photoURL: '/media/projects/dashboard.png', 
                    category: role === 'software_engineering' ? 'Web App' : role === 'accounting_management' ? 'Tax/Audit' : 'Signature Dish' 
                  });
                  setProjectFile(null);
                  setProjectFilePreview('/media/projects/dashboard.png');
                  setShowProjForm(true);
                }}
                className="flex items-center gap-1 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] tracking-wider hover:bg-emerald-500 hover:text-zinc-950 transition-all cursor-pointer glow-green-sm"
              >
                <span>ADD {role === 'software_engineering' ? 'PROJECT' : role === 'accounting_management' ? 'PORTFOLIO ITEM' : 'ITEM'}</span>
              </button>
            )}
          </div>

          {/* Add/Edit Project Form */}
          {showProjForm && (
            <div className="glass p-6 rounded-2xl border border-zinc-800/80 light:border-zinc-200 animate-fade-in relative">
              <button 
                onClick={() => setShowProjForm(false)}
                className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-200"
              >
                <FiX size={16} />
              </button>
              
              <form onSubmit={handleProjSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                      {role === 'software_engineering' ? 'Project Name' : role === 'accounting_management' ? 'Portfolio Title' : 'Item Title'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={role === 'software_engineering' ? "e.g. HyperDashboard 3D" : role === 'accounting_management' ? "e.g. Corporate Audit 2025" : "e.g. Signature Cocktail"}
                      value={projForm.projectName}
                      onChange={e => setProjForm({...projForm, projectName: e.target.value})}
                      className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                      {role === 'software_engineering' ? 'Technologies Used' : role === 'accounting_management' ? 'Tools & Methods' : 'Workplace / Establishment & Dish Type'}
                    </label>
                    {role === 'software_engineering' || role === 'accounting_management' ? (
                      <input
                        type="text"
                        required
                        placeholder={role === 'software_engineering' ? "e.g. React, Node, WebGL" : "e.g. QuickBooks, SAP Finance, Excel modeling"}
                        value={projForm.technologies}
                        onChange={e => setProjForm({...projForm, technologies: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    ) : (
                      <input
                        type="text"
                        required
                        placeholder="e.g. Le Petit Bistro — Signature Pastry & Fine Dining"
                        value={projForm.technologies}
                        onChange={e => setProjForm({...projForm, technologies: e.target.value, category: e.target.value.split('—')[0]?.trim() || 'Culinary Gallery'})}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    )}
                  </div>
                </div>

                {(role === 'software_engineering' || role === 'accounting_management') && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                        {role === 'software_engineering' ? 'GitHub Repository URL' : 'Report/Case Study URL'}
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={projForm.githubLink || ''}
                        onChange={e => setProjForm({...projForm, githubLink: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                        {role === 'software_engineering' ? 'Live Demo URL' : 'Resource/LinkedIn URL'}
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={projForm.liveDemo || ''}
                        onChange={e => setProjForm({...projForm, liveDemo: e.target.value})}
                        className="w-full px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-xs text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest">
                    {role === 'software_engineering' ? 'Project Description' : role === 'accounting_management' ? 'Portfolio Case Description' : 'Dish / Work Experience Description'}
                  </label>
                  <textarea
                    required
                    rows="4"
                    value={projForm.description}
                    onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500/40 text-xs text-zinc-200 placeholder-zinc-700 outline-none resize-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                    placeholder={role === 'food_beverage' ? "Describe the dish ingredients, preparation style, or workplace establishment details..." : "Briefly describe the objective and outcome..."}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-zinc-200 light:text-zinc-900">
                      {role === 'software_engineering' ? 'Project Screenshot' : role === 'accounting_management' ? 'Case Preview Image' : 'Dish / Workplace Image'}
                    </h4>
                    <p className="text-[10px] text-zinc-500">Target path: `/media/{role === 'food_beverage' ? 'gallery' : 'projects'}/`</p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-6 items-center">
                    <div className="w-full sm:w-48 aspect-video rounded-xl overflow-hidden bg-zinc-950 border border-zinc-850 flex items-center justify-center p-1">
                      <img src={projectFilePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                    </div>
                    <label className="flex-1 w-full p-6 border-2 border-dashed border-zinc-850 rounded-2xl hover:border-emerald-500/30 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 group text-center bg-zinc-900/30">
                      <FiUpload className="text-zinc-600 group-hover:text-emerald-400" size={20} />
                      <span className="text-[10px] font-mono text-zinc-500">CLICK TO SELECT ASSET</span>
                      <p className="text-[9px] text-zinc-600 font-mono italic mt-1 max-w-[200px]">Note: For local portfolios, please place the file physically in `/public/media/{role === 'food_beverage' ? 'gallery' : 'projects'}/` after selecting.</p>
                      <input type="file" accept="image/*" onChange={handleProjectFileChange} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowProjForm(false)}
                    className="px-6 py-2.5 rounded-xl border border-zinc-850 text-zinc-400 font-mono text-xs hover:bg-zinc-900 transition-all cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-8 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold font-mono text-xs hover:bg-emerald-400 transition-all glow-green-sm flex items-center gap-2"
                  >
                    {saving && <div className="w-3 h-3 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>}
                    <span>SAVE {role === 'software_engineering' ? 'PROJECT' : role === 'accounting_management' ? 'CASE STUDY' : 'ITEM'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Projects List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projects.map(proj => (
              <div 
                key={proj.id}
                className="glass rounded-2xl border border-zinc-800/60 overflow-hidden flex flex-col justify-between hover:border-emerald-500/20 transition-all duration-300 light:border-zinc-200"
              >
                <div className="aspect-video relative overflow-hidden">
                  <img 
                    src={proj.photoURL || ((role === 'software_engineering' || role === 'accounting_management') ? '/media/projects/dashboard.png' : '/media/gallery/food_placeholder.png')} 
                    alt={proj.projectName} 
                    className="w-full h-full object-cover border-b border-zinc-850 light:border-zinc-200"
                    onError={(e) => { 
                      e.target.src = (role === 'software_engineering' || role === 'accounting_management') ? '/media/projects/dashboard.png' : '/media/gallery/food_placeholder.png'; 
                    }}
                  />
                </div>
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-zinc-100 light:text-zinc-900 truncate">{proj.projectName}</h4>
                    <p className="text-[10px] font-mono text-zinc-500 truncate">
                      {role === 'software_engineering' ? `Stack: ${proj.technologies}` : role === 'accounting_management' ? `Tools: ${proj.technologies}` : `Category: ${proj.category || 'Asset'}`}
                    </p>
                    <p className="text-xs text-zinc-400 light:text-zinc-650 line-clamp-2 leading-relaxed">{proj.description}</p>
                  </div>
                  
                  <div className="flex gap-2 justify-end pt-3 border-t border-zinc-850 dark:border-zinc-850 light:border-zinc-200">
                    <button
                      onClick={() => {
                        setEditProjId(proj.id);
                        setProjForm(proj);
                        setProjectFilePreview(proj.photoURL || '/media/projects/dashboard.png');
                        setShowProjForm(true);
                      }}
                      className="p-2 rounded-lg bg-zinc-950/80 text-zinc-400 hover:text-emerald-400 border border-zinc-800 backdrop-blur-md"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleProjDelete(proj.id, proj.projectName)}
                      className="p-2 rounded-lg bg-zinc-950/80 text-zinc-400 hover:text-red-400 border border-zinc-800 backdrop-blur-md"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {projects.length === 0 && (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-900 rounded-3xl">
                <p className="text-zinc-600 font-mono text-xs uppercase tracking-widest">No {role === 'software_engineering' ? 'projects' : role === 'accounting_management' ? 'portfolio cases' : 'gallery items'} established yet.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
