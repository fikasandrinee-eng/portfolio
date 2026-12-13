import React, { useState, useEffect } from 'react';
import { FiX, FiZoomIn, FiZoomOut, FiDownload, FiFileText, FiFile, FiExternalLink } from 'react-icons/fi';

export default function DocumentViewer({ document, onClose }) {
  const [zoom, setZoom] = useState(100);
  const [textContent, setTextContent] = useState('');
  const [loadingText, setLoadingText] = useState(false);

  const getFileExtension = (url) => {
    if (!url) return '';
    if (url.startsWith('data:')) {
      const mime = url.substring(5, url.indexOf(';'));
      if (mime.includes('pdf')) return 'pdf';
      if (mime.includes('text/plain') || mime.includes('txt')) return 'txt';
      if (mime.includes('png')) return 'png';
      if (mime.includes('jpg') || mime.includes('jpeg')) return 'jpg';
      if (mime.includes('svg')) return 'svg';
      if (mime.includes('webp')) return 'webp';
      if (mime.includes('gif')) return 'gif';
    }
    return url.split('?')[0].split('.').pop().toLowerCase();
  };

  const fileExtension = getFileExtension(document?.fileURL);

  useEffect(() => {
    if (fileExtension === 'txt' && document?.fileURL) {
      setLoadingText(true);
      if (document.fileURL.startsWith('data:')) {
        try {
          const base64Str = document.fileURL.split(',')[1];
          const decoded = decodeURIComponent(escape(atob(base64Str)));
          setTextContent(decoded);
        } catch (e) {
          setTextContent('Error decoding document text.');
        }
        setLoadingText(false);
      } else {
        fetch(document.fileURL)
          .then(res => {
            if (!res.ok) throw new Error("Failed to load text");
            return res.text();
          })
          .then(text => {
            setTextContent(text);
            setLoadingText(false);
          })
          .catch(err => {
            console.error(err);
            setTextContent('Error loading document content.');
            setLoadingText(false);
          });
      }
    }
  }, [document, fileExtension]);

  if (!document) return null;

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 10, 150));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 10, 60));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col h-[85vh] glow-green-sm dark:bg-zinc-900 light:bg-white light:border-zinc-200">
        
        {/* Viewer Header */}
        <div className="px-6 py-4 bg-zinc-900/60 border-b border-zinc-800/80 flex items-center justify-between dark:bg-zinc-900/60 light:bg-zinc-100 light:border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              {fileExtension === 'pdf' ? <FiFile size={20} /> : <FiFileText size={20} />}
            </div>
            <div>
              <h3 className="font-bold text-sm text-zinc-100 light:text-zinc-900">{document.title}</h3>
              <p className="text-zinc-500 text-xs font-mono">Category: {document.category} | Format: {fileExtension.toUpperCase()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Zoom Controls */}
            {(fileExtension === 'pdf' || fileExtension === 'txt' || ['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(fileExtension)) && (
              <div className="flex items-center gap-1 bg-zinc-950/80 border border-zinc-800 rounded-lg p-1 light:bg-white light:border-zinc-200">
                <button 
                  onClick={handleZoomOut} 
                  className="p-1.5 hover:text-emerald-400 text-zinc-400 transition-colors"
                  title="Zoom Out"
                >
                  <FiZoomOut size={14} />
                </button>
                <span className="text-[10px] text-zinc-400 font-mono px-2">{zoom}%</span>
                <button 
                  onClick={handleZoomIn} 
                  className="p-1.5 hover:text-emerald-400 text-zinc-400 transition-colors"
                  title="Zoom In"
                >
                  <FiZoomIn size={14} />
                </button>
              </div>
            )}

            {/* Direct Download Button */}
            <a 
              href={document.fileURL} 
              download 
              className="p-2 rounded-lg bg-zinc-950 border border-zinc-850 hover:border-emerald-500/40 hover:text-emerald-400 text-zinc-400 transition-all flex items-center gap-1.5 text-xs font-mono light:bg-white light:border-zinc-200"
              title="Download File"
            >
              <FiDownload size={14} />
              <span className="hidden sm:inline">DOWNLOAD</span>
            </a>

            {/* Open in New Tab Button */}
            <a 
              href={document.fileURL} 
              target="_blank" 
              rel="noreferrer"
              className="p-2 rounded-lg bg-zinc-950 border border-zinc-850 hover:border-emerald-500/40 hover:text-emerald-400 text-zinc-400 transition-all flex items-center gap-1.5 text-xs font-mono light:bg-white light:border-zinc-200"
              title="Open in New Tab"
            >
              <FiExternalLink size={14} />
              <span className="hidden sm:inline">OPEN</span>
            </a>

            {/* Close Button */}
            <button 
              onClick={onClose}
              className="p-2 rounded-lg bg-zinc-950 border border-zinc-850 hover:bg-red-500/10 hover:text-red-400 text-zinc-400 transition-all cursor-pointer light:bg-white light:border-zinc-200"
              title="Close Viewer"
            >
              <FiX size={16} />
            </button>
          </div>
        </div>

        {/* Viewer Content Frame */}
        <div className="flex-1 bg-zinc-950 overflow-auto p-6 flex justify-center items-start relative light:bg-zinc-100">
          
          {fileExtension === 'pdf' && (
            <div 
              className="w-full h-full transition-all duration-300 flex justify-center items-center"
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
            >
              <object
                data={document.fileURL}
                type="application/pdf"
                className="w-full h-full border-0 rounded-lg shadow-2xl"
              >
                <embed
                  src={document.fileURL}
                  type="application/pdf"
                  className="w-full h-full border-0 rounded-lg shadow-2xl"
                />
              </object>
            </div>
          )}

          {fileExtension === 'txt' && (
            <div 
              className="w-full max-w-4xl p-6 bg-zinc-900 border border-zinc-800 rounded-xl font-mono text-zinc-300 overflow-auto shadow-xl text-left light:bg-white light:border-zinc-200 light:text-zinc-800"
              style={{ fontSize: `${(zoom / 100) * 14}px`, lineHeight: '1.6' }}
            >
              {loadingText ? (
                <div className="flex justify-center py-12">
                  <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <pre className="whitespace-pre-wrap">{textContent}</pre>
              )}
            </div>
          )}

          {['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(fileExtension) && (
            <div 
              className="w-full h-full transition-all duration-300 flex justify-center items-center overflow-auto"
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
            >
              <img
                src={document.fileURL}
                alt={document.title}
                className="max-w-full max-h-full rounded-lg shadow-2xl object-contain"
              />
            </div>
          )}

          {!['pdf', 'txt', 'png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(fileExtension) && (
            <div className="w-full max-w-md my-auto p-8 bg-zinc-900 border border-zinc-850 rounded-2xl flex flex-col items-center text-center gap-4 light:bg-white light:border-zinc-200">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                <FiFile size={32} />
              </div>
              <div>
                <h4 className="font-bold text-lg text-zinc-100 light:text-zinc-900">Format preview not supported</h4>
                <p className="text-zinc-500 text-sm mt-2">
                  Office documents ({fileExtension.toUpperCase()}) cannot be rendered directly in a local environment. Please download the file to view it.
                </p>
              </div>
              <a 
                href={document.fileURL} 
                download
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <FiDownload size={18} />
                <span>DOWNLOAD FILE</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
