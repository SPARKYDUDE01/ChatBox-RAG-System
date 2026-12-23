import { useState, useRef, useEffect } from "react";
import axios from "axios";


function UploadModal({ onClose, onSuccess }) {
  const [file,       setFile]       = useState(null);
  const [dragging,   setDragging]   = useState(false);
  const [uploading,  setUploading]  = useState(false);
  const [done,       setDone]       = useState(false);
  const inputRef = useRef();

  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const pickFile = (f) => {
    if (f && f.type === "application/pdf") setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024)        return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    const user     = JSON.parse(localStorage.getItem("userAuth") || "null");
    const formData = new FormData();
    formData.append("pdf",      file);
    formData.append("userId",   user?.id);
    formData.append("username", user?.username);

    try {
      await axios.post("http://localhost:5000/api/document/upload-user", formData);
      setUploading(false);
      setDone(true);
      setTimeout(() => { onSuccess?.(); onClose(); }, 2400);
    } catch (err) {
      setUploading(false);
      console.error(err);
    }
  };

  return (
    <div className="upload-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="upload-modal">

        {/* Close button */}
        <button className="upload-close" onClick={onClose} aria-label="Close">✕</button>

        {/* ── Success state ── */}
        {done ? (
          <div className="upload-success-state">
            <div className="upload-checkmark-wrap">
              <svg className="upload-checkmark" viewBox="0 0 52 52">
                <circle className="upload-check-circle" cx="26" cy="26" r="24" fill="none" />
                <path   className="upload-check-tick"   fill="none" d="M14 27 l8 8 l16-16" />
              </svg>
            </div>
            <h3 className="upload-success-title">Upload Successful</h3>
            <p  className="upload-success-sub">
              Document uploaded and indexed successfully.<br/>
              Your AI knowledge base is being updated.
            </p>
          </div>
        ) : (
          <>
            {/* ── Header ── */}
            <div className="upload-header">
              <div className="upload-top-icon">
                <span>☁️</span>
                <div className="upload-icon-ring" />
              </div>
              <h2 className="upload-title">Upload Personal Documents</h2>
              <p className="upload-subtitle">
                Upload PDFs to your private AI knowledge base. Only you and
                administrators can access these documents.
              </p>
            </div>

            {/* ── Drop zone ── */}
            {!file ? (
              <div
                className={`upload-dropzone ${dragging ? "upload-dropzone--drag" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true);  }}
                onDragLeave={() =>  setDragging(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current.click()}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf"
                  style={{ display: "none" }}
                  onChange={(e) => pickFile(e.target.files[0])}
                />
                <div className="upload-drop-icon">
                  <span>📄</span>
                  <div className="upload-drop-ring" />
                </div>
                <p className="upload-drop-title">
                  {dragging ? "Release to upload" : "Drag & drop PDF here"}
                </p>
                <p className="upload-drop-sub">or click to browse · PDF files only</p>
              </div>
            ) : (
              /* ── File preview card ── */
              <div className="upload-file-card">
                <div className="upload-file-icon">📄</div>
                <div className="upload-file-info">
                  <p className="upload-file-name">{file.name}</p>
                  <p className="upload-file-size">{formatSize(file.size)} · PDF Document</p>
                  <div className="upload-file-bar">
                    <div className="upload-file-bar-fill" />
                  </div>
                </div>
                <button
                  className="upload-file-remove"
                  onClick={() => setFile(null)}
                  title="Remove file"
                >
                  ✕
                </button>
              </div>
            )}

            {/* ── Security badges ── */}
            <div className="upload-badges">
              <div className="upload-badge upload-badge--blue">
                <span>🔒</span> Private Upload
              </div>
              <div className="upload-badge upload-badge--purple">
                <span>🧠</span> AI Indexed
              </div>
              <div className="upload-badge upload-badge--green">
                <span>💬</span> Searchable in Chat
              </div>
            </div>

            {/* ── Actions ── */}
            <div className="upload-actions">
              <button className="upload-btn-cancel" onClick={onClose} disabled={uploading}>
                Cancel
              </button>
              <button
                className={`upload-btn-upload ${!file || uploading ? "upload-btn--disabled" : ""}`}
                onClick={handleUpload}
                disabled={!file || uploading}
              >
                {uploading ? (
                  <>
                    <span className="upload-spinner" />
                    Uploading…
                  </>
                ) : (
                  <>
                    <span>⬆️</span>
                    Upload Document
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default UploadModal;
