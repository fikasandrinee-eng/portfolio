import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getActivityLogs, getMessages, db } from '../../firebase/db';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { FiActivity, FiClock, FiTrash2, FiSearch, FiCheckCircle, FiMail, FiMessageSquare, FiUser } from 'react-icons/fi';

export default function ActivityLogs() {
  const { currentUser } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState('messages'); // 'messages' | 'logs'
  const [logs, setLogs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [filteredMessages, setFilteredMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });

  const loadData = async () => {
    if (!currentUser?.uid) return;
    setLoading(true);
    try {
      const [logsData, msgsData] = await Promise.all([
        getActivityLogs(currentUser.uid),
        getMessages(currentUser.uid)
      ]);
      setLogs(logsData);
      setFilteredLogs(logsData);
      setMessages(msgsData);
      setFilteredMessages(msgsData);
    } catch (e) {
      console.error("Error loading activity logs & messages:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // Filter logs & messages on search
  useEffect(() => {
    if (!searchQuery) {
      setFilteredLogs(logs);
      setFilteredMessages(messages);
    } else {
      const q = searchQuery.toLowerCase();
      setFilteredLogs(logs.filter(log => 
        log.action?.toLowerCase().includes(q)
      ));
      setFilteredMessages(messages.filter(msg => 
        msg.name?.toLowerCase().includes(q) ||
        msg.email?.toLowerCase().includes(q) ||
        msg.subject?.toLowerCase().includes(q) ||
        msg.message?.toLowerCase().includes(q)
      ));
    }
  }, [searchQuery, logs, messages]);

  // Delete a single message
  const handleDeleteSingleMessage = async (msgId) => {
    if (!window.confirm("Are you sure you want to delete this message?")) return;
    try {
      await deleteDoc(doc(db, 'messages', msgId));
      setMessages(prev => prev.filter(m => m.id !== msgId));
      setFilteredMessages(prev => prev.filter(m => m.id !== msgId));
      setToast({ show: true, message: 'Message deleted successfully.' });
      setTimeout(() => setToast({ show: false, message: '' }), 4000);
    } catch (e) {
      console.error("Failed to delete message:", e);
      alert("Error deleting message.");
    }
  };

  // Clear all messages
  const handleClearAllMessages = async () => {
    if (!window.confirm("Are you sure you want to clear ALL contact inquiries? This cannot be undone.")) return;
    setClearing(true);
    try {
      const q = query(collection(db, 'messages'), where('userId', '==', currentUser.uid));
      const snap = await getDocs(q);
      const deletePromises = snap.docs.map(d => deleteDoc(doc(db, 'messages', d.id)));
      await Promise.all(deletePromises);
      
      setMessages([]);
      setFilteredMessages([]);
      setToast({ show: true, message: 'All contact messages cleared successfully.' });
      setTimeout(() => setToast({ show: false, message: '' }), 4000);
    } catch (e) {
      console.error("Error clearing messages:", e);
      alert("Error clearing contact messages.");
    } finally {
      setClearing(false);
    }
  };

  // Clear audit trail logs
  const handleClearLogs = async () => {
    if (!window.confirm("Are you sure you want to clear your audit trail logs? This cannot be undone.")) return;
    setClearing(true);
    try {
      const q = query(collection(db, 'activity_logs'), where('userId', '==', currentUser.uid));
      const snap = await getDocs(q);
      const deletePromises = snap.docs.map(d => deleteDoc(doc(db, 'activity_logs', d.id)));
      await Promise.all(deletePromises);
      
      setLogs([]);
      setFilteredLogs([]);
      setToast({ show: true, message: 'Audit trail logs cleared successfully.' });
      setTimeout(() => setToast({ show: false, message: '' }), 4000);
    } catch (e) {
      console.error("Error clearing logs:", e);
      alert("Error clearing audit logs.");
    } finally {
      setClearing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left relative">

      {/* Toast */}
      {toast.show && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-mono text-xs tracking-wider flex items-center gap-3 shadow-2xl glow-green-sm animate-fade-in">
          <FiCheckCircle size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-100 dark:text-zinc-100 light:text-zinc-950 font-mono tracking-tight uppercase">Activity & Messages</h1>
          <p className="text-zinc-500 text-xs font-mono mt-1">Review contact form inquiries, full details, and system audit logs.</p>
        </div>
        
        {activeSubTab === 'messages' && messages.length > 0 && (
          <button 
            onClick={handleClearAllMessages}
            disabled={clearing}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-xs tracking-wider hover:bg-red-500 hover:text-white transition-all cursor-pointer"
          >
            {clearing ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <FiTrash2 size={14} />
                <span>CLEAR ALL MESSAGES</span>
              </>
            )}
          </button>
        )}

        {activeSubTab === 'logs' && logs.length > 0 && (
          <button 
            onClick={handleClearLogs}
            disabled={clearing}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-mono text-xs tracking-wider hover:bg-red-500 hover:text-white transition-all cursor-pointer"
          >
            {clearing ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <FiTrash2 size={14} />
                <span>CLEAR AUDIT TRAIL</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Sub-tab Switcher */}
      <div className="flex border-b border-zinc-850 gap-4">
        <button
          onClick={() => setActiveSubTab('messages')}
          className={`pb-3 font-mono text-xs tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'messages'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <FiMail size={16} />
          <span>CONTACT MESSAGES ({messages.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab('logs')}
          className={`pb-3 font-mono text-xs tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            activeSubTab === 'logs'
              ? 'border-emerald-500 text-emerald-400 font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <FiActivity size={16} />
          <span>SYSTEM AUDIT TRAIL ({logs.length})</span>
        </button>
      </div>

      {/* Search Filter */}
      <div className="relative flex items-center max-w-md">
        <FiSearch className="absolute left-4 text-zinc-500 pointer-events-none" />
        <input
          type="text"
          placeholder={activeSubTab === 'messages' ? "Search messages by sender name, email or subject..." : "Filter logs by action keyword or user ID..."}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 focus:border-emerald-500/30 text-xs text-zinc-200 placeholder-zinc-600 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
        />
      </div>

      {/* 1. Contact Messages View */}
      {activeSubTab === 'messages' && (
        <div className="glass p-6 rounded-2xl border border-zinc-800/60 space-y-4 light:border-zinc-200">
          <h3 className="font-bold text-sm font-mono tracking-widest text-zinc-300 light:text-zinc-900 flex items-center gap-2">
            <FiMessageSquare className="text-emerald-400" />
            <span>RECEIVED CONTACT INQUIRIES ({filteredMessages.length})</span>
          </h3>

          <div className="space-y-4 max-h-[60vh] overflow-auto pr-1">
            {filteredMessages.map(msg => (
              <div 
                key={msg.id} 
                className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-850 space-y-3 light:bg-zinc-50 light:border-zinc-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-900/60 pb-3 light:border-zinc-200">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold font-mono text-xs">
                      <FiUser size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-zinc-100 light:text-zinc-900">{msg.name}</h4>
                      <p className="text-[10px] text-zinc-500 font-mono">{msg.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="text-[9px] font-mono text-zinc-500 bg-zinc-900 px-2.5 py-1 rounded-lg border border-zinc-800 light:bg-white light:border-zinc-200">
                      {msg.timestamp ? new Date(msg.timestamp.seconds * 1000).toLocaleString() : 'Just now'}
                    </span>
                    <button
                      onClick={() => handleDeleteSingleMessage(msg.id)}
                      className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                      title="Delete Message"
                    >
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-widest block">
                    Subject: {msg.subject || 'No Subject'}
                  </span>
                  <p className="text-xs text-zinc-300 light:text-zinc-800 leading-relaxed font-sans bg-zinc-900/40 p-3.5 rounded-xl border border-zinc-900/50 light:bg-white light:border-zinc-200">
                    {msg.message}
                  </p>
                </div>
              </div>
            ))}
            {filteredMessages.length === 0 && (
              <p className="text-zinc-600 font-mono text-xs text-center py-10">No matching contact messages found.</p>
            )}
          </div>
        </div>
      )}

      {/* 2. System Audit Logs View */}
      {activeSubTab === 'logs' && (
        <div className="glass p-6 rounded-2xl border border-zinc-800/60 space-y-4 light:border-zinc-200">
          <h3 className="font-bold text-sm font-mono tracking-widest text-zinc-300 light:text-zinc-900 flex items-center gap-2">
            <FiActivity className="text-emerald-400" />
            <span>SYSTEM LOG ENTRIES ({filteredLogs.length})</span>
          </h3>

          <div className="space-y-3 max-h-[50vh] overflow-auto pr-1">
            {filteredLogs.map(log => (
              <div 
                key={log.id} 
                className="flex items-start gap-4 p-4 rounded-xl bg-zinc-950/60 border border-zinc-900/60 hover:bg-zinc-900/10 transition-colors light:bg-zinc-50 light:border-zinc-200"
              >
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 mt-0.5 light:bg-white light:border-zinc-250">
                  <FiClock size={14} />
                </div>
                <div className="flex-1 space-y-1 font-mono text-xs">
                  <p className="text-zinc-200 dark:text-zinc-200 light:text-zinc-800 leading-normal text-left">
                    {log.action}
                  </p>
                  <div className="flex justify-between items-center text-[10px] text-zinc-550 pt-1 border-t border-zinc-900/40 dark:border-zinc-900/40 light:border-zinc-200">
                    <span>Authorized User: {log.userId}</span>
                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
            {filteredLogs.length === 0 && (
              <p className="text-zinc-600 font-mono text-xs text-center py-10">No matching audit logs recorded.</p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
