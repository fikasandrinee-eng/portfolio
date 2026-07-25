import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  getDocuments, 
  addDocument, 
  updateDocument, 
  deleteDocument, 
  logActivity 
} from '../../firebase/db';
import { 
  FiFileText, FiPlus, FiTrash2, FiEdit2, FiCheck, FiX, FiUpload, FiDownload, FiFile 
} from 'react-icons/fi';

export default function DocumentMgmt() {
  const { currentUser } = useAuth();
  const { careerMode } = useTheme();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ title: '', category: 'CV/Resume', fileURL: '' });
  const [chosenFile, setChosenFile] = useState(null);

  const loadDocuments = async () => {
    if (!currentUser?.uid) return;
    setLoading(true);
    try {
      const data = await getDocuments(currentUser.uid);
      setDocuments(data);
    } catch (e) {
      console.error(e);
      triggerToast('Error loading documents.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [currentUser]);

  const triggerToast = (msg, type = 'success') => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  // Helper file upload pointing to local Vite API uploader
  const handleFileUpload = async (file, category) => {
    // Determine folder path based on category selection
    const folder = category === 'Certificates' ? 'certificates' : 'documents';
    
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

  // Helper delete file pointing to local Vite API deleter
  const handleFileDelete = async (fileURL) => {
    try {
      const response = await fetch('/api/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileURL })
      });
      const data = await response.json();
      return data.success;
    } catch (e) {
      console.error("Local file delete error: ", e);
      return false;
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      const ext = file.name.split('.').pop().toLowerCase();
      const allowed = ['pdf', 'txt', 'docx', 'pptx', 'jpg', 'png'];
      if (!allowed.includes(ext)) {
        alert("Invalid file format. Supported: PDF, TXT, DOCX, PPTX, JPG, PNG.");
        return;
      }
      setChosenFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalFileURL = form.fileURL;

      if (chosenFile) {
        // Delete old file if updating details
        if (editId && form.fileURL) {
          await handleFileDelete(form.fileURL);
        }
        // Upload new file
        finalFileURL = await handleFileUpload(chosenFile, form.category);
      }

      if (!finalFileURL) {
        throw new Error("Please select a file to upload.");
      }

      const docData = {
        title: form.title,
        category: form.category,
        fileURL: finalFileURL,
        uploadDate: new Date().toISOString().split('T')[0]
      };

      if (editId) {
        await updateDocument(editId, docData);
        await logActivity(`Edited credential document: ${docData.title}`, currentUser.uid);
        triggerToast('Document details updated.');
      } else {
        await addDocument(currentUser.uid, docData);
        await logActivity(`Uploaded credential document: ${docData.title}`, currentUser.uid);
        triggerToast('Document uploaded successfully.');
      }

      setForm({ title: '', category: 'CV/Resume', fileURL: '' });
      setChosenFile(null);
      setEditId(null);
      setShowForm(false);
      loadDocuments();
    } catch (err) {
      console.error(err);
      triggerToast(err.message || 'Error saving document.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title, url) => {
    if (!window.confirm(`Delete credential document: ${title}?`)) return;
    try {
      // Delete local physical file
      if (url) {
        await handleFileDelete(url);
      }
      // Delete document reference from Firestore
      await deleteDocument(id);
      await logActivity(`Deleted credential document: ${title}`, currentUser.uid);
      triggerToast('Document deleted.');
      loadDocuments();
    } catch (err) {
      console.error(err);
      triggerToast('Error deleting document.', 'error');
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
          <h1 className="text-2xl font-extrabold text-zinc-100 dark:text-zinc-100 light:text-zinc-950 font-mono tracking-tight uppercase">Document Management</h1>
          <p className="text-zinc-500 text-xs font-mono mt-1">Upload and organize certificates, CV resume and project documentation.</p>
        </div>
        {!showForm && (
          <button 
            onClick={() => {
              setEditId(null);
              setForm({ title: '', category: 'CV/Resume', fileURL: '' });
              setChosenFile(null);
              setShowForm(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold font-mono text-xs tracking-wider hover:bg-emerald-400 transition-all cursor-pointer glow-green-sm"
          >
            <FiPlus size={14} />
            <span>ADD DOCUMENT</span>
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="glass p-6 md:p-8 rounded-2xl border border-zinc-800/80 light:border-zinc-200 animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Document Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lead Developer CV"
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-200 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Document Category</label>
                <select
                  value={form.category}
                  onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 text-sm text-zinc-350 focus:border-emerald-500/30 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                >
                  <option value="CV/Resume">CV/Resume</option>
                  <option value="Certificates">Certificates</option>
                  <option value="Academic Documents">Academic Documents</option>
                  <option value="Project Documentation">Project Documentation</option>
                </select>
              </div>

            </div>

            {/* Document upload box */}
            <div className="flex flex-col sm:flex-row items-center gap-4 p-5 rounded-xl bg-zinc-950/60 border border-zinc-855 light:bg-zinc-50 light:border-zinc-200">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <FiFileText size={24} />
              </div>
              <div className="text-left space-y-1.5 flex-1">
                <h4 className="text-xs font-bold text-zinc-200 light:text-zinc-900">Upload Credentials File</h4>
                <p className="text-[10px] text-zinc-500">
                  Allowed extensions: PDF, TXT, DOCX, PPTX.
                  {form.fileURL && <span className="text-emerald-400 block font-mono">Current file path: {form.fileURL}</span>}
                </p>
                
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900 border border-zinc-800 text-emerald-400 font-mono text-[10px] tracking-wider cursor-pointer hover:border-emerald-500/30 transition-all light:bg-white light:border-zinc-200">
                  <FiUpload size={12} />
                  <span>CHOOSE FILE</span>
                  <input 
                    type="file" 
                    accept=".pdf,.txt,.docx,.pptx" 
                    className="hidden" 
                    onChange={handleFileChange} 
                    required={!editId}
                  />
                </label>
                {chosenFile && <span className="ml-3 text-xs font-mono text-zinc-300 light:text-zinc-700">{chosenFile.name}</span>}
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold font-mono text-xs tracking-wider hover:bg-emerald-400 transition-all flex items-center gap-1.5 cursor-pointer glow-green-sm"
              >
                <FiCheck size={14} />
                <span>SAVE DOCUMENT</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditId(null);
                  setChosenFile(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 text-zinc-400 font-mono text-xs tracking-wider hover:text-zinc-200 transition-all cursor-pointer light:bg-white light:border-zinc-200"
              >
                <FiX size={14} />
                <span>CANCEL</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Documents Grid Table list */}
      <div className="glass rounded-2xl border border-zinc-800/60 overflow-hidden light:border-zinc-200">
        <table className="w-full text-left font-mono text-xs border-collapse">
          <thead>
            <tr className="bg-zinc-950/60 border-b border-zinc-850 text-zinc-500 uppercase tracking-wider light:bg-zinc-100 light:border-zinc-200">
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Date Uploaded</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-850 dark:divide-zinc-850 light:divide-zinc-200">
            {documents.map(doc => (
              <tr key={doc.id} className="hover:bg-zinc-900/10 dark:hover:bg-zinc-900/10 light:hover:bg-zinc-50/60">
                <td className="px-6 py-4 font-bold text-zinc-200 light:text-zinc-800 truncate max-w-xs">{doc.title}</td>
                <td className="px-6 py-4 text-emerald-400">{doc.category}</td>
                <td className="px-6 py-4">{doc.uploadDate}</td>
                <td className="px-6 py-4 text-right flex justify-end gap-2.5">
                  <a
                    href={doc.fileURL}
                    download
                    className="p-2 text-zinc-400 hover:text-emerald-400 border border-transparent hover:border-emerald-500/20 rounded transition-all"
                    title="Download File"
                  >
                    <FiDownload size={13} />
                  </a>
                  <button
                    onClick={() => {
                      setEditId(doc.id);
                      setForm({ title: doc.title, category: doc.category, fileURL: doc.fileURL });
                      setChosenFile(null);
                      setShowForm(true);
                    }}
                    className="p-2 text-zinc-400 hover:text-emerald-400 border border-transparent hover:border-emerald-500/20 rounded transition-all cursor-pointer"
                    title="Edit details"
                  >
                    <FiEdit2 size={13} />
                  </button>
                  <button
                    onClick={() => handleDelete(doc.id, doc.title, doc.fileURL)}
                    className="p-2 text-zinc-400 hover:text-red-400 border border-transparent hover:border-red-500/20 rounded transition-all cursor-pointer"
                    title="Delete document"
                  >
                    <FiTrash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
            {documents.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center py-6 text-zinc-650">No document records initialized.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
