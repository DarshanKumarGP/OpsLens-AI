import { useState, useEffect, useRef } from "react";
import axios from "axios";

// ─── CSS injected once ────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:        #080c14;
    --surface:   #0d1422;
    --surface2:  #111c2e;
    --border:    #1e2d47;
    --border2:   #253650;
    --text:      #e2eaf6;
    --muted:     #5a7099;
    --accent:    #3d8ef0;
    --green:     #22c97a;
    --red:       #f05252;
    --amber:     #f0a832;
    --purple:    #9b6ef0;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'DM Mono', monospace;
    font-size: 13px;
    line-height: 1.6;
    min-height: 100vh;
  }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }

  .app-wrapper {
    max-width: 1300px;
    margin: 0 auto;
    padding: 48px 32px;
  }

  .header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 56px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 28px;
  }
  .header-tag {
    font-size: 10px;
    letter-spacing: .15em;
    text-transform: uppercase;
    color: var(--accent);
    margin-bottom: 6px;
  }
  .header h1 {
    font-family: 'Syne', sans-serif;
    font-size: 42px;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -.02em;
    color: #fff;
  }
  .header h1 span { color: var(--accent); }
  .header-sub {
    margin-top: 8px;
    color: var(--muted);
    font-size: 12px;
    letter-spacing: .04em;
  }
  .header-status {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    color: var(--green);
    border: 1px solid var(--green);
    padding: 6px 14px;
    border-radius: 4px;
  }
  .header-status .dot {
    width: 6px; height: 6px;
    background: var(--green);
    border-radius: 50%;
    animation: pulse 2s ease-in-out infinite;
  }
  @keyframes pulse {
    0%,100% { opacity: 1; }
    50%      { opacity: .3; }
  }

  .stat-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 40px;
  }
  @media (max-width: 900px) { .stat-grid { grid-template-columns: repeat(2,1fr); } }
  @media (max-width: 500px) { .stat-grid { grid-template-columns: 1fr; } }

  .stat-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 22px 24px;
    position: relative;
    overflow: hidden;
  }
  .stat-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 3px;
    background: var(--card-accent, var(--accent));
    border-radius: 12px 12px 0 0;
  }
  .stat-label {
    font-size: 10px;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 10px;
  }
  .stat-value {
    font-family: 'Syne', sans-serif;
    font-size: 36px;
    font-weight: 700;
    color: #fff;
    line-height: 1;
  }

  .section-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 28px 32px;
    margin-bottom: 24px;
  }
  .section-title {
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 700;
    color: #fff;
    letter-spacing: .02em;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .section-title .badge {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    font-weight: 400;
    background: var(--surface2);
    border: 1px solid var(--border);
    padding: 3px 8px;
    border-radius: 4px;
    color: var(--muted);
    letter-spacing: .06em;
  }

  .upload-zone {
    border: 2px dashed var(--border2);
    border-radius: 10px;
    padding: 32px;
    text-align: center;
    cursor: pointer;
    transition: border-color .2s, background .2s;
    margin-bottom: 20px;
    position: relative;
  }
  .upload-zone:hover, .upload-zone.dragging {
    border-color: var(--accent);
    background: rgba(61,142,240,.04);
  }
  .upload-zone input[type=file] {
    position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%;
  }
  .upload-icon { font-size: 32px; margin-bottom: 10px; }
  .upload-hint { color: var(--muted); font-size: 12px; margin-top: 6px; }

  .file-preview {
    margin-top: 16px;
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
    max-height: 260px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg);
  }
  .file-preview img {
    max-width: 100%;
    max-height: 260px;
    object-fit: contain;
  }
  .file-preview-pdf {
    padding: 20px;
    color: var(--muted);
    font-size: 12px;
    text-align: center;
  }

  .btn {
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    letter-spacing: .06em;
    font-weight: 500;
    border: none;
    border-radius: 8px;
    padding: 11px 22px;
    cursor: pointer;
    transition: opacity .2s, transform .1s;
  }
  .btn:active { transform: scale(.98); }
  .btn:disabled { opacity: .4; cursor: not-allowed; }
  .btn-primary { background: var(--accent); color: #fff; }
  .btn-primary:hover:not(:disabled) { opacity: .88; }
  .btn-success { background: var(--green); color: #000; font-weight: 700; }
  .btn-success:hover:not(:disabled) { opacity: .88; }
  .btn-ghost {
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--border2);
  }
  .btn-ghost:hover { border-color: var(--accent); }
  .btn-sm { padding: 6px 14px; font-size: 11px; }

  .upload-msg {
    margin-top: 12px;
    font-size: 12px;
    padding: 10px 14px;
    border-radius: 6px;
    background: rgba(34,201,122,.08);
    border: 1px solid rgba(34,201,122,.2);
    color: var(--green);
  }
  .upload-msg.error {
    background: rgba(240,82,82,.08);
    border-color: rgba(240,82,82,.2);
    color: var(--red);
  }

  .search-input {
    width: 100%;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 16px;
    color: var(--text);
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    outline: none;
    transition: border-color .2s;
    margin-bottom: 20px;
  }
  .search-input:focus { border-color: var(--accent); }
  .search-input::placeholder { color: var(--muted); }

  .doc-table { width: 100%; border-collapse: collapse; }
  .doc-table thead tr {
    background: var(--surface2);
    border-bottom: 1px solid var(--border);
  }
  .doc-table th {
    padding: 12px 16px;
    text-align: left;
    font-size: 10px;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--muted);
    font-weight: 500;
  }
  .doc-table tbody tr {
    border-bottom: 1px solid var(--border);
    transition: background .15s;
  }
  .doc-table tbody tr:hover { background: var(--surface2); }
  .doc-table td {
    padding: 14px 16px;
    font-size: 12px;
    color: var(--text);
    vertical-align: middle;
  }
  .doc-table td.mono { font-family: 'DM Mono', monospace; }

  .badge-pill {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 10px;
    letter-spacing: .08em;
    font-weight: 500;
    text-transform: uppercase;
  }
  .badge-passed   { background: rgba(34,201,122,.15); color: var(--green); border: 1px solid rgba(34,201,122,.3); }
  .badge-failed   { background: rgba(240,82,82,.15);  color: var(--red);   border: 1px solid rgba(240,82,82,.3); }
  .badge-reviewed { background: rgba(240,168,50,.15); color: var(--amber); border: 1px solid rgba(240,168,50,.3); }
  .badge-pending  { background: rgba(90,112,153,.12); color: var(--muted); border: 1px solid var(--border); }

  .conf-bar { display: flex; align-items: center; gap: 8px; }
  .conf-track {
    flex: 1; height: 4px;
    background: var(--border);
    border-radius: 2px; overflow: hidden; min-width: 60px;
  }
  .conf-fill { height: 100%; border-radius: 2px; transition: width .3s; }
  .conf-num { font-size: 11px; color: var(--muted); min-width: 32px; }

  .analytics-grid {
    display: grid;
    grid-template-columns: repeat(3,1fr);
    gap: 16px;
    margin-bottom: 24px;
  }
  @media (max-width: 800px) { .analytics-grid { grid-template-columns: 1fr; } }

  .analytics-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 20px 22px;
  }
  .analytics-card h4 {
    font-size: 10px;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 14px;
  }
  .analytics-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 7px 0;
    border-bottom: 1px solid var(--border);
    font-size: 12px;
  }
  .analytics-row:last-child { border-bottom: none; }
  .analytics-row .k { color: var(--muted); }
  .analytics-row .v { font-family: 'Syne', sans-serif; font-weight: 700; color: #fff; }
  .bar-row {
    display: flex; align-items: center; gap: 8px;
    padding: 6px 0;
    border-bottom: 1px solid var(--border);
  }
  .bar-row:last-child { border-bottom: none; }
  .bar-label { flex: 0 0 80px; font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar-track { flex: 1; height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
  .bar-fill  { height: 100%; border-radius: 3px; background: var(--accent); }
  .bar-val   { font-size: 11px; color: var(--text); min-width: 24px; text-align: right; }

  .review-panel { animation: slideUp .3s ease; }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .review-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-bottom: 28px;
  }
  @media (max-width: 800px) { .review-grid { grid-template-columns: repeat(2,1fr); } }
  @media (max-width: 500px) { .review-grid { grid-template-columns: 1fr; } }

  .field-wrap { display: flex; flex-direction: column; gap: 6px; }
  .field-label {
    font-size: 10px;
    letter-spacing: .1em;
    text-transform: uppercase;
    color: var(--muted);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .conf-tag {
    font-size: 9px;
    padding: 1px 6px;
    border-radius: 3px;
    letter-spacing: .04em;
  }
  .field-input {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px 12px;
    color: var(--text);
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    outline: none;
    width: 100%;
    transition: border-color .2s;
  }
  .field-input:focus { border-color: var(--accent); }
  .field-input.low-conf { border-color: rgba(240,168,50,.6); background: rgba(240,168,50,.04); }
  .field-input.missing  { border-color: rgba(240,82,82,.6);  background: rgba(240,82,82,.04); }

  .val-errors {
    background: rgba(240,82,82,.06);
    border: 1px solid rgba(240,82,82,.25);
    border-radius: 8px;
    padding: 14px 18px;
    margin-bottom: 24px;
  }
  .val-errors h4 {
    font-size: 11px;
    color: var(--red);
    letter-spacing: .08em;
    text-transform: uppercase;
    margin-bottom: 10px;
  }
  .val-errors ul { list-style: none; display: flex; flex-direction: column; gap: 5px; }
  .val-errors li {
    font-size: 11px;
    color: rgba(240,82,82,.85);
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }
  .val-errors li::before { content: '→'; color: var(--red); flex-shrink: 0; }

  .ocr-box {
    width: 100%;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 16px;
    color: var(--muted);
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    line-height: 1.8;
    resize: vertical;
  }

  .divider { border: none; border-top: 1px solid var(--border); margin: 24px 0; }

  .spinner {
    width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,.2);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin .6s linear infinite;
    display: inline-block;
    vertical-align: middle;
    margin-right: 8px;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .empty-state {
    text-align: center;
    padding: 48px 24px;
    color: var(--muted);
  }
  .empty-state .icon { font-size: 36px; margin-bottom: 12px; }
  .empty-state p { font-size: 12px; }

  .tab-row {
    display: flex;
    gap: 0;
    margin-bottom: 0;
    border-bottom: 1px solid var(--border);
    padding-bottom: 0;
    margin-bottom: 24px;
  }
  .tab-btn {
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    letter-spacing: .08em;
    text-transform: uppercase;
    background: none;
    border: none;
    color: var(--muted);
    padding: 10px 20px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    transition: color .2s, border-color .2s;
  }
  .tab-btn.active { color: var(--accent); border-bottom-color: var(--accent); }
  .tab-btn:hover:not(.active) { color: var(--text); }
`;

function injectStyles() {
  if (!document.getElementById("opslens-styles")) {
    const el = document.createElement("style");
    el.id = "opslens-styles";
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
  }
}

function confColor(score) {
  if (!score || score < 0.4) return "#f05252";
  if (score < 0.7) return "#f0a832";
  return "#22c97a";
}

function ConfBar({ value }) {
  const pct = value ? Math.round(value * 100) : 0;
  return (
    <div className="conf-bar">
      <div className="conf-track">
        <div className="conf-fill" style={{ width: `${pct}%`, background: confColor(value) }} />
      </div>
      <span className="conf-num">{pct}%</span>
    </div>
  );
}

function ValidationBadge({ status }) {
  const cls =
    status === "Passed"   ? "badge-passed"   :
    status === "Reviewed" ? "badge-reviewed" :
    status === "Failed"   ? "badge-failed"   : "badge-pending";
  return <span className={`badge-pill ${cls}`}>{status || "—"}</span>;
}

export default function App() {
  injectStyles();

  const [file, setFile]               = useState(null);
  const [previewURL, setPreviewURL]   = useState(null);
  const [previewType, setPreviewType] = useState(null);
  const [dragging, setDragging]       = useState(false);
  const [message, setMessage]         = useState(null);
  const [uploading, setUploading]     = useState(false);
  const [documents, setDocuments]     = useState([]);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [search, setSearch]           = useState("");
  const [activeTab, setActiveTab]     = useState("history");
  const [reviewMessage, setReviewMessage] = useState(null); // scoped to review panel
  const [saving, setSaving]           = useState(false);

  const fetchDocuments = async () => {
    try {
      const r = await axios.get("http://127.0.0.1:8000/documents");
      setDocuments(r.data);
    } catch (e) { console.error(e); }
  };

  const viewDocument = async (id) => {
    try {
      const r = await axios.get(`http://127.0.0.1:8000/document/${id}`);
      setSelectedDoc(r.data);
      setTimeout(() => {
        document.getElementById("review-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchDocuments(); }, []);

  const handleFileChange = (f) => {
    if (!f) return;
    setFile(f);
    setMessage(null);
    const url = URL.createObjectURL(f);
    setPreviewURL(url);
    setPreviewType(f.type.startsWith("image") ? "image" : f.type === "application/pdf" ? "pdf" : "other");
  };

  const uploadFile = async () => {
    if (!file) { setMessage({ text: "Select a file first.", error: true }); return; }
    setUploading(true);
    setMessage(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const r = await axios.post("http://127.0.0.1:8000/upload", fd);
      setMessage({ text: `Uploaded successfully — Validation: ${r.data.validation_status}`, error: false });
      setFile(null); setPreviewURL(null);
      fetchDocuments();
    } catch (e) {
      console.error(e);
      setMessage({ text: "Upload failed. Check backend.", error: true });
    } finally {
      setUploading(false);
    }
  };

  const saveReview = async () => {
    if (saving) return;
    setSaving(true);
    setReviewMessage(null);
    try {
      const res = await axios.put(
        `http://127.0.0.1:8000/document/${selectedDoc.id}`,
        selectedDoc
      );
      // Update the selectedDoc locally so badge flips immediately
      setSelectedDoc(prev => ({
        ...prev,
        validation_status: res.data.validation_status || "Reviewed",
        validation_errors: res.data.validation_errors || [],
      }));
      setReviewMessage({ text: "Saved successfully.", error: false });
      fetchDocuments();
    } catch (e) {
      console.error(e);
      setReviewMessage({ text: `Save failed: ${e?.response?.data?.detail || e.message}`, error: true });
    } finally {
      setSaving(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFileChange(f);
  };

  const totalDocs    = documents.length;
  const passedDocs   = documents.filter(d => d.validation_status === "Passed").length;
  const failedDocs   = documents.filter(d => d.validation_status === "Failed").length;
  const reviewedDocs = documents.filter(d => d.validation_status === "Reviewed").length;

  const shiftMap = {};
  const machineMap = {};
  let totalQty = 0;
  documents.forEach(d => {
    if (d.shift) shiftMap[d.shift] = (shiftMap[d.shift] || 0) + 1;
    if (d.machine_number) machineMap[d.machine_number] = (machineMap[d.machine_number] || 0) + 1;
    const q = parseFloat(d.quantity_produced);
    if (!isNaN(q)) totalQty += q;
  });
  const maxShift   = Math.max(1, ...Object.values(shiftMap));
  const maxMachine = Math.max(1, ...Object.values(machineMap));
  const avgConf = documents.length
    ? Math.round((documents.reduce((s,d) => s + (parseFloat(d.confidence_score)||0), 0) / documents.length) * 100)
    : 0;

  const filtered = documents.filter(d =>
    d.filename?.toLowerCase().includes(search.toLowerCase())
  );

  const fc = selectedDoc?.field_confidence || {};
  const fieldConf = (key) => fc[key] ?? selectedDoc?.confidence_score ?? 1;
  const fieldClass = (key) => {
    if (!selectedDoc?.[key] || selectedDoc[key] === "") return "missing";
    if (fieldConf(key) < 0.5) return "low-conf";
    return "";
  };

  const valErrors = selectedDoc?.validation_errors
    ? (Array.isArray(selectedDoc.validation_errors)
        ? selectedDoc.validation_errors
        : [selectedDoc.validation_errors])
    : [];

  return (
    <div className="app-wrapper">

      {/* HEADER */}
      <header className="header">
        <div>
          <div className="header-tag">Manufacturing Intelligence Platform</div>
          <h1>Ops<span>Lens</span> AI</h1>
          <p className="header-sub">Document digitisation · Extraction · Validation · Analytics</p>
        </div>
        <div className="header-status">
          <span className="dot" />
          System Online
        </div>
      </header>

      {/* STATS */}
      <div className="stat-grid">
        <div className="stat-card" style={{"--card-accent":"var(--accent)"}}>
          <div className="stat-label">Total Uploaded</div>
          <div className="stat-value">{totalDocs}</div>
        </div>
        <div className="stat-card" style={{"--card-accent":"var(--green)"}}>
          <div className="stat-label">Passed</div>
          <div className="stat-value" style={{color:"var(--green)"}}>{passedDocs}</div>
        </div>
        <div className="stat-card" style={{"--card-accent":"var(--red)"}}>
          <div className="stat-label">Failed</div>
          <div className="stat-value" style={{color:"var(--red)"}}>{failedDocs}</div>
        </div>
        <div className="stat-card" style={{"--card-accent":"var(--amber)"}}>
          <div className="stat-label">Reviewed</div>
          <div className="stat-value" style={{color:"var(--amber)"}}>{reviewedDocs}</div>
        </div>
      </div>

      {/* UPLOAD */}
      <div className="section-card">
        <div className="section-title">
          Upload Document
          <span className="badge">JPEG / PNG / PDF</span>
        </div>

        <div
          className={`upload-zone${dragging ? " dragging" : ""}`}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={e => handleFileChange(e.target.files[0])}
          />
          <div className="upload-icon">⬆</div>
          <div style={{color:"var(--text)", fontSize:"13px"}}>
            {file ? file.name : "Drop file here or click to browse"}
          </div>
          <div className="upload-hint">Supports handwritten manufacturing documents (JPG, PNG, PDF)</div>
        </div>

        {previewURL && previewType === "image" && (
          <div className="file-preview">
            <img src={previewURL} alt="preview" />
          </div>
        )}
        {previewURL && previewType === "pdf" && (
          <div className="file-preview file-preview-pdf">
            📄 PDF selected: {file?.name}
          </div>
        )}

        <div style={{marginTop:"16px"}}>
          <button className="btn btn-primary" onClick={uploadFile} disabled={uploading || !file}>
            {uploading && <span className="spinner" />}
            {uploading ? "Processing..." : "Upload & Extract"}
          </button>
        </div>

        {message && (
          <div className={`upload-msg${message.error ? " error" : ""}`}>
            {message.text}
          </div>
        )}
      </div>

      {/* TABS */}
      <div className="tab-row">
        <button
          className={`tab-btn${activeTab === "history" ? " active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          Document History
        </button>
        <button
          className={`tab-btn${activeTab === "analytics" ? " active" : ""}`}
          onClick={() => setActiveTab("analytics")}
        >
          Analytics Dashboard
        </button>
      </div>

      {/* ANALYTICS */}
      {activeTab === "analytics" && (
        <div className="analytics-grid">
          <div className="analytics-card">
            <h4>Shift Distribution</h4>
            {Object.keys(shiftMap).length === 0
              ? <div style={{color:"var(--muted)",fontSize:"12px"}}>No shift data yet</div>
              : Object.entries(shiftMap).map(([k,v]) => (
                  <div className="bar-row" key={k}>
                    <span className="bar-label">Shift {k}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{width:`${(v/maxShift)*100}%`}} />
                    </div>
                    <span className="bar-val">{v}</span>
                  </div>
                ))
            }
          </div>

          <div className="analytics-card">
            <h4>Machine Usage</h4>
            {Object.keys(machineMap).length === 0
              ? <div style={{color:"var(--muted)",fontSize:"12px"}}>No machine data yet</div>
              : Object.entries(machineMap).map(([k,v]) => (
                  <div className="bar-row" key={k}>
                    <span className="bar-label">{k}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{width:`${(v/maxMachine)*100}%`, background:"var(--purple)"}} />
                    </div>
                    <span className="bar-val">{v}</span>
                  </div>
                ))
            }
          </div>

          <div className="analytics-card">
            <h4>Operational Summary</h4>
            <div className="analytics-row">
              <span className="k">Total Qty Produced</span>
              <span className="v">{totalQty || "—"}</span>
            </div>
            <div className="analytics-row">
              <span className="k">Pass Rate</span>
              <span className="v" style={{color:"var(--green)"}}>
                {totalDocs ? `${Math.round((passedDocs/totalDocs)*100)}%` : "—"}
              </span>
            </div>
            <div className="analytics-row">
              <span className="k">Fail Rate</span>
              <span className="v" style={{color:"var(--red)"}}>
                {totalDocs ? `${Math.round((failedDocs/totalDocs)*100)}%` : "—"}
              </span>
            </div>
            <div className="analytics-row">
              <span className="k">Avg Confidence</span>
              <span className="v">{totalDocs ? `${avgConf}%` : "—"}</span>
            </div>
            <div className="analytics-row">
              <span className="k">Pending Review</span>
              <span className="v" style={{color:"var(--amber)"}}>{failedDocs - reviewedDocs < 0 ? 0 : failedDocs}</span>
            </div>
          </div>
        </div>
      )}

      {/* HISTORY */}
      {activeTab === "history" && (
        <div className="section-card">
          <input
            className="search-input"
            placeholder="Search by filename…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📂</div>
              <p>{documents.length === 0 ? "No documents uploaded yet." : "No results match your search."}</p>
            </div>
          ) : (
            <div style={{overflowX:"auto"}}>
              <table className="doc-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Filename</th>
                    <th>Shift</th>
                    <th>Machine</th>
                    <th>Confidence</th>
                    <th>Validation</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(doc => (
                    <tr key={doc.id}>
                      <td className="mono" style={{color:"var(--muted)"}}>{doc.id}</td>
                      <td>{doc.filename}</td>
                      <td className="mono">{doc.shift || "—"}</td>
                      <td className="mono">{doc.machine_number || "—"}</td>
                      <td><ConfBar value={parseFloat(doc.confidence_score)} /></td>
                      <td><ValidationBadge status={doc.validation_status} /></td>
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => viewDocument(doc.id)}>
                          Review →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* REVIEW PANEL */}
      {selectedDoc && (
        <div id="review-panel" className="section-card review-panel">
          <div className="section-title">
            Review Workflow
            <span className="badge">{selectedDoc.filename}</span>
            <ValidationBadge status={selectedDoc.validation_status} />
          </div>

          {(selectedDoc.validation_status === "Failed" || valErrors.length > 0) && (
            <div className="val-errors">
              <h4>⚠ Validation Issues — Fields requiring attention</h4>
              <ul>
                {valErrors.length > 0
                  ? valErrors.map((e,i) => <li key={i}>{e}</li>)
                  : <>
                      {!selectedDoc.date && <li>Date is missing</li>}
                      {!selectedDoc.shift && <li>Shift value is missing or invalid</li>}
                      {!selectedDoc.machine_number && <li>Machine number could not be extracted</li>}
                      {!selectedDoc.quantity_produced && <li>Quantity produced is missing</li>}
                      {!selectedDoc.work_order_number && <li>Work order number is missing</li>}
                      {!selectedDoc.employee_number && <li>Employee number is missing</li>}
                    </>
                }
              </ul>
            </div>
          )}

          <div className="review-grid">
            <EditField label="Date"             field="date"             doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("date")}             cls={fieldClass("date")} />
            <EditField label="Shift"            field="shift"            doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("shift")}            cls={fieldClass("shift")} />
            <EditField label="Employee No."     field="employee_number"  doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("employee_number")}  cls={fieldClass("employee_number")} />
            <EditField label="Machine No."      field="machine_number"   doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("machine_number")}   cls={fieldClass("machine_number")} />
            <EditField label="Work Order No."   field="work_order_number"doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("work_order_number")} cls={fieldClass("work_order_number")} />
            <EditField label="Operation Code"   field="operation_code"   doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("operation_code")}   cls={fieldClass("operation_code")} />
            <EditField label="Qty Produced"     field="quantity_produced"doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("quantity_produced")} cls={fieldClass("quantity_produced")} />
            <EditField label="Time Taken"       field="time_taken"       doc={selectedDoc} setDoc={setSelectedDoc} conf={fieldConf("time_taken")}       cls={fieldClass("time_taken")} />
            <EditField label="Validation Status"field="validation_status"doc={selectedDoc} setDoc={setSelectedDoc} conf={1}                             cls="" />
          </div>

          <hr className="divider" />

          <div style={{display:"flex", gap:"12px", marginBottom:"16px", alignItems:"center", flexWrap:"wrap"}}>
            <button
              className="btn btn-success"
              onClick={saveReview}
              disabled={saving}
            >
              {saving && <span className="spinner" />}
              {saving ? "Saving..." : "Save Review"}
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => { setSelectedDoc(null); setReviewMessage(null); }}
            >
              Close
            </button>
          </div>

          {reviewMessage && (
            <div
              className={`upload-msg${reviewMessage.error ? " error" : ""}`}
              style={{marginBottom:"20px"}}
            >
              {reviewMessage.text}
            </div>
          )}

          <div className="section-title" style={{fontSize:"13px", marginBottom:"12px"}}>
            Raw OCR Output
          </div>
          <textarea
            className="ocr-box"
            rows={10}
            value={selectedDoc.extracted_text || ""}
            readOnly
          />
        </div>
      )}

    </div>
  );
}

function EditField({ label, field, doc, setDoc, conf, cls }) {
  const pct = conf ? Math.round(conf * 100) : 0;
  const tagBg    = conf < 0.5 ? "rgba(240,82,82,.15)"   : conf < 0.7 ? "rgba(240,168,50,.15)"  : "rgba(34,201,122,.15)";
  const tagColor = conf < 0.5 ? "var(--red)"             : conf < 0.7 ? "var(--amber)"           : "var(--green)";
  return (
    <div className="field-wrap">
      <label className="field-label">
        <span>{label}</span>
        <span className="conf-tag" style={{background:tagBg, color:tagColor}}>{pct}%</span>
      </label>
      <input
        className={`field-input${cls ? " "+cls : ""}`}
        value={doc[field] || ""}
        onChange={e => setDoc({ ...doc, [field]: e.target.value })}
      />
    </div>
  );
}