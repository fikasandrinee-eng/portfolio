import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  getSkills, 
  getProjects, 
  getGallery,
  getDocuments, 
  getMessages, 
  getActivityLogs,
  updateUserDoc,
  generateUserSlug
} from '../../firebase/db';
import { 
  FiFolder, 
  FiImage,
  FiAward, 
  FiFileText, 
  FiMail, 
  FiActivity, 
  FiMessageSquare,
  FiClock,
  FiCpu,
  FiCoffee,
  FiTrendingUp
} from 'react-icons/fi';

export default function Overview({ setActiveTab }) {
  const { currentUser, userData, loading: authLoading } = useAuth();
  const role = userData?.role;
  const [stats, setStats] = useState({ skills: 0, projects: 0, docs: 0, msgs: 0 });
  const [messages, setMessages] = useState([]);
  const [logs, setLogs] = useState([]);
  const [allLogs, setAllLogs] = useState([]); // full list for category counts
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (userData && !userData.slug && currentUser?.uid) {
      const newSlug = generateUserSlug(userData.fullName || userData.name || currentUser.displayName, currentUser.uid);
      updateUserDoc(currentUser.uid, { slug: newSlug }).catch(err => console.error("Error migrating slug:", err));
    }
  }, [userData, currentUser]);

  const slug = userData?.slug || (userData?.fullName || userData?.name ? generateUserSlug(userData.fullName || userData.name, currentUser.uid) : currentUser?.uid || '');
  const portfolioUrl = `${window.location.origin}/portfolio/${slug}`;

  const copyPortfolioLink = () => {
    navigator.clipboard.writeText(portfolioUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser?.uid) return;
      try {
        const isSw = role === 'software_engineering';
        const [skillsList, projList, docList, msgList, logsList] = await Promise.all([
          getSkills(currentUser.uid, role),
          isSw ? getProjects(currentUser.uid) : getGallery(currentUser.uid),
          getDocuments(currentUser.uid),
          getMessages(currentUser.uid),
          getActivityLogs(currentUser.uid)
        ]);

        setStats({
          skills: skillsList.length,
          projects: projList.length,
          docs: docList.length,
          msgs: msgList.length
        });
        setMessages(msgList.slice(0, 5)); // show top 5 messages
        setAllLogs(logsList);             // full list for summary counts
        setLogs(logsList.slice(0, 3));    // show only 3 most recent logs in overview
      } catch (err) {
        console.error("Error loading dashboard overview: ", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [currentUser, role, userData]);

  if (loading || authLoading || !userData || !role) {
    return (
      <div className="flex flex-col justify-center items-center py-40 gap-4">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-zinc-500 font-mono text-[10px] tracking-widest uppercase animate-pulse">Initializing System Metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">
      
      {/* Welcome Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100 dark:text-zinc-100 light:text-zinc-950 font-mono tracking-tight uppercase">System Overview</h1>
          <p className="text-zinc-500 text-xs font-mono mt-1">Hello {userData?.fullName || userData?.name || currentUser?.displayName || 'Administrator'}, here is your portfolio stats feed.</p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center gap-2 text-emerald-400 font-mono text-[10px] tracking-widest">
           {role === 'software_engineering' ? <FiCpu size={14} /> : role === 'accounting_management' ? <FiTrendingUp size={14} /> : <FiCoffee size={14} />}
           <span>{role === 'software_engineering' ? 'SOFTWARE ENGINEERING' : role === 'accounting_management' ? 'ACCOUNTING MANAGEMENT' : 'FOOD & BEVERAGE'}</span>
        </div>
      </div>

      {/* Portfolio Link Banner */}
      <div className="glass p-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 light:border-emerald-500/30">
        <div className="space-y-1.5 flex-1">
          <h3 className="font-bold text-sm text-zinc-200 light:text-zinc-900 font-mono tracking-wider uppercase">Your Public Portfolio Link</h3>
          <p className="text-zinc-500 text-xs font-mono">Share this unique link for clients to view your structured portfolio.</p>
          <div className="text-emerald-400 font-mono text-xs select-all break-all pt-1.5 font-semibold">
            {portfolioUrl}
          </div>
        </div>
        <div className="flex gap-2.5 self-stretch sm:self-auto shrink-0">
          <button 
            onClick={copyPortfolioLink}
            className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer glow-green-sm"
          >
            {copied ? 'COPIED!' : 'COPY LINK'}
          </button>
          <a 
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 text-zinc-300 font-bold font-mono text-xs tracking-wider transition-all text-center light:bg-white light:border-zinc-200"
          >
            VIEW PORTFOLIO
          </a>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass p-5 rounded-2xl border border-zinc-800/50 flex items-center gap-4 light:border-zinc-200">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            {role === 'software_engineering' ? <FiFolder size={22} /> : role === 'accounting_management' ? <FiFileText size={22} /> : <FiImage size={22} />}
          </div>
          <div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">
              {role === 'software_engineering' ? 'Projects' : role === 'accounting_management' ? 'Portfolio Cases' : 'Gallery Items'}
            </span>
            <span className="text-xl font-bold font-mono text-zinc-200 light:text-zinc-900">{stats.projects}</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border border-zinc-800/50 flex items-center gap-4 light:border-zinc-200">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <FiAward size={22} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Skills Stack</span>
            <span className="text-xl font-bold font-mono text-zinc-200 light:text-zinc-900">{stats.skills}</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border border-zinc-800/50 flex items-center gap-4 light:border-zinc-200">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <FiFileText size={22} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Credentials</span>
            <span className="text-xl font-bold font-mono text-zinc-200 light:text-zinc-900">{stats.docs}</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border border-zinc-800/50 flex items-center gap-4 light:border-zinc-200">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
            <FiMail size={22} />
          </div>
          <div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block">Messages</span>
            <span className="text-xl font-bold font-mono text-zinc-200 light:text-zinc-900">{stats.msgs}</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Messages feed */}
        <div className="glass p-6 rounded-2xl border border-zinc-800/50 space-y-4 light:border-zinc-200">
          <h3 className="font-bold text-sm font-mono tracking-widest text-zinc-300 light:text-zinc-900 flex items-center gap-2">
            <FiMessageSquare className="text-emerald-400" />
            <span>RECENT INQUIRIES ({messages.length})</span>
          </h3>

          <div className="space-y-3 max-h-[350px] overflow-auto pr-1">
            {messages.map(msg => (
              <div 
                key={msg.id} 
                onClick={() => setActiveTab && setActiveTab('logs')}
                className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850 hover:border-emerald-500/40 hover:bg-zinc-900/60 transition-all cursor-pointer space-y-2 light:bg-zinc-50 light:border-zinc-200 group"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors light:text-zinc-950">{msg.name}</h4>
                    <p className="text-[10px] text-zinc-500 font-mono">{msg.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-zinc-500 bg-zinc-900 px-2 py-1 rounded-md border border-zinc-800 light:bg-white light:border-zinc-200">
                      {msg.timestamp ? new Date(msg.timestamp.seconds * 1000).toLocaleDateString() : 'Just now'}
                    </span>
                    <span className="text-[9px] font-mono text-emerald-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      VIEW LOG →
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <p className="text-zinc-600 font-mono text-xs text-center py-6">No contact messages received.</p>
            )}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass p-6 rounded-2xl border border-zinc-800/50 space-y-4 light:border-zinc-200">
          <h3 className="font-bold text-sm font-mono tracking-widest text-zinc-300 light:text-zinc-900 flex items-center gap-2">
            <FiActivity className="text-emerald-400" />
            <span>ACTIVITY HIGHLIGHTS</span>
          </h3>

          {/* Summary category counts */}
          {(() => {
            const counts = {
              'Profile Updates': allLogs.filter(l => /profile|avatar|password|email/i.test(l.action)).length,
              'Project Changes': allLogs.filter(l => /project|gallery|case/i.test(l.action)).length,
              'Skills & Exp': allLogs.filter(l => /skill|experience|language/i.test(l.action)).length,
              'Documents': allLogs.filter(l => /document|certificate|resume|cv/i.test(l.action)).length,
              'Messages': allLogs.filter(l => /message|contact|inquiry/i.test(l.action)).length,
            };
            return (
              <div className="grid grid-cols-2 gap-2 pb-2">
                {Object.entries(counts).map(([label, count]) => (
                  <div key={label} className="flex items-center justify-between px-3 py-2 rounded-lg bg-zinc-950/60 border border-zinc-900/60 light:bg-zinc-50 light:border-zinc-200">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider">{label}</span>
                    <span className="text-xs font-bold font-mono text-emerald-400">{count}</span>
                  </div>
                ))}
              </div>
            );
          })()}

          <div className="space-y-2 font-mono text-xs">
            <p className="text-[9px] text-zinc-600 font-mono uppercase tracking-widest pb-1">3 Most Recent Events</p>
            {logs.map(log => (
              <div 
                key={log.id} 
                className="flex items-start gap-3 p-3 rounded-lg bg-zinc-950/40 border border-zinc-900/40 hover:bg-zinc-900/20 light:bg-zinc-50 light:border-zinc-200"
              >
                <FiClock className="text-zinc-600 mt-0.5 shrink-0" size={12} />
                <div className="flex-1 space-y-1">
                  <p className="text-zinc-300 light:text-zinc-800 text-[11px] leading-tight">
                    {log.action}
                  </p>
                  <div className="flex justify-between items-center text-[9px] text-zinc-550">
                    <span>ID: {log.userId?.slice(0, 6)}...</span>
                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
            {logs.length === 0 && (
              <p className="text-zinc-650 text-xs text-center py-6">Audit trail is currently clean.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
