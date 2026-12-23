import { useState, useRef, useEffect } from "react";
import axios from "axios";


const SUGGESTIONS = [
  { icon: "🥛", text: "What is Mother Dairy's Food Safety and Quality Policy?"                          },
  { icon: "🛡️", text: "What are the responsibilities of workers under the Health and Safety Policy?"   },
  { icon: "👥", text: "What are the rules visitors must follow before entering the production area?"    },
  { icon: "🚫", text: "Does Mother Dairy allow child labour?"                                          },
];

function ChatBox() {
  const [messages,         setMessages]         = useState([]);
  const [input,            setInput]            = useState("");
  const [loading,          setLoading]          = useState(false);
  const [documents,        setDocuments]        = useState([]);
  const [selectedDocument, setSelectedDocument] = useState("All Documents");
  const [dropOpen,         setDropOpen]         = useState(false);

  const inputRef  = useRef(null);
  const chatRef   = useRef(null);
  const dropRef   = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (!user) {
  console.error("User not found in localStorage");
}
  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : "ME";

  /* ── Fetch document list ── */
  useEffect(() => {
    axios.get("http://localhost:5000/api/document/all")
      .then(res => {
        const docs = res.data?.documents || res.data || [];
        setDocuments(Array.isArray(docs) ? docs : []);
      })
      .catch(() => setDocuments([]));
  }, []);

  /* ── Auto-scroll ── */
  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, loading]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  /* ── Close dropdown when clicking outside ── */
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ── Send ── */
  const send = async (text) => {
    const question = (text ?? input).trim();
    if (!question || loading) return;

    setInput("");
    const updatedMessages = [...messages, { role:"user", text:question, ts:Date.now() }];
    setLoading(true);
    setMessages(updatedMessages);

    try {
      const { data } = await axios.post("http://localhost:8000/ask", {
        question,
        history:           messages,
        user_id:           String(user.id),
        role:              user.role || "employee",
        selected_document: selectedDocument,
      });

      try {
        await axios.post("http://localhost:5000/api/chat/save", {
          userId:   user.id,
          username: user.username,
          question,
          answer:   data.answer,
          pdf_name: data.sources?.[0]?.pdf || null,
        });
      } catch { console.log("Failed to save chat history"); }

      setMessages(prev => [...prev, {
        role:    "ai",
        text:    data.answer || "No answer returned.",
        ts:      Date.now(),
        sources: data.sources || [],
        doc:     selectedDocument !== "All Documents" ? selectedDocument : null,
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: "ai",
        text: "⚠️ Could not reach the AI service. Please check the backend and try again.",
        ts:   Date.now(),
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const fmt      = (ts)   => new Date(ts).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" });
  const copyText = (text) => navigator.clipboard.writeText(text);

  const noDocs = documents.length === 0;

  return (
    <div className="cb-root">
      <div className="cb-main">

        {/* ── Chat area ── */}
        <div className="cb-chat">

          {/* Empty state */}
          {messages.length === 0 && !loading && (
            <div className="cb-empty">
              <div className="cb-empty-orb">
                <div className="cb-orb-ring" />
                <div className="cb-orb-ring r2" />
                <span>🧠</span>
              </div>
              <h2>How can I help you today?</h2>
              <p>Ask me anything about company policies, SOPs, HR or safety guidelines.</p>
              <div className="cb-suggestions">
                {SUGGESTIONS.map(s => (
                  <button key={s.text} className="cb-sugg" onClick={() => send(s.text)}>
                    <span>{s.icon}</span>
                    <span>{s.text}</span>
                    <span className="cb-sugg-arrow">→</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="cb-messages" ref={chatRef}>
            {messages.map((m, i) => (
              <div key={i} className={`cb-msg-row ${m.role === "user" ? "user" : "ai"}`}>
                {m.role === "ai" && <div className="cb-msg-avatar ai">🧠</div>}

                <div className={`cb-bubble ${m.role}`}>
                  {m.role === "ai" && <span className="cb-bubble-label">KnowAI</span>}

                  {/* Doc scope pill on AI messages */}
                  {m.role === "ai" && m.doc && (
                    <span className="cb-bubble-doc-pill">📄 {m.doc}</span>
                  )}

                  <p className="cb-bubble-text">{m.text}</p>

                  <div className="cb-bubble-foot">
                    <span className="cb-ts">{fmt(m.ts)}</span>
                    {m.role === "ai" && (
                      <button className="cb-copy" onClick={() => copyText(m.text)}>⎘ Copy</button>
                    )}
                  </div>
                </div>

                {m.role === "user" && <div className="cb-msg-avatar user">{initials}</div>}
              </div>
            ))}

            {loading && (
              <div className="cb-msg-row ai">
                <div className="cb-msg-avatar ai">🧠</div>
                <div className="cb-typing"><span /><span /><span /></div>
              </div>
            )}

            <div />
          </div>
        </div>

        {/* ── Input bar ── */}
        <div className="cb-input-bar">
          <div className="cb-input-wrap">

            {/* Textarea — unchanged */}
            <textarea
              ref={inputRef}
              className="cb-textarea"
              placeholder="Ask about company documents… (Enter to send · Shift+Enter for new line)"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
              disabled={loading}
            />

            {/* ── Document dropdown ── */}
            <div className="cb-doc-drop-wrap" ref={dropRef}>
              <button
                className={`cb-doc-trigger ${dropOpen ? "cb-doc-trigger--open" : ""} ${noDocs ? "cb-doc-trigger--disabled" : ""}`}
                onClick={() => !noDocs && setDropOpen(o => !o)}
                disabled={noDocs}
                title={noDocs ? "No documents available" : "Filter by document"}
              >
                <span className="cb-doc-trigger-ico">📄</span>
                <span className="cb-doc-trigger-label">
                  {noDocs
                    ? "No Docs"
                    : selectedDocument === "All Documents"
                    ? "All Docs"
                    : selectedDocument.length > 16
                    ? selectedDocument.slice(0, 14) + "…"
                    : selectedDocument}
                </span>
                <span className={`cb-doc-caret ${dropOpen ? "cb-doc-caret--up" : ""}`}>▾</span>
              </button>

              {dropOpen && (
                <div className="cb-doc-menu">
                  {/* All Documents option */}
                  <div
                    className={`cb-doc-option ${selectedDocument === "All Documents" ? "cb-doc-option--active" : ""}`}
                    onClick={() => { setSelectedDocument("All Documents"); setDropOpen(false); }}
                  >
                    <span className="cb-doc-opt-ico">📚</span>
                    <span>All Documents</span>
                    {selectedDocument === "All Documents" && <span className="cb-doc-check">✓</span>}
                  </div>

                  {documents.length > 0 && <div className="cb-doc-divider"/>}

                  {documents.map(doc => (
                    <div
                      key={doc.id}
                      className={`cb-doc-option ${selectedDocument === doc.title ? "cb-doc-option--active" : ""}`}
                      onClick={() => { setSelectedDocument(doc.title); setDropOpen(false); }}
                      title={doc.title}
                    >
                      <span className="cb-doc-opt-ico">📄</span>
                      <span className="cb-doc-opt-name">{doc.title}</span>
                      {selectedDocument === doc.title && <span className="cb-doc-check">✓</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Send button — unchanged */}
            <button
              className={`cb-send ${!input.trim() || loading ? "disabled" : ""}`}
              onClick={() => send()}
              disabled={!input.trim() || loading}
            >
              {loading ? <span className="cb-spinner" /> : "➤"}
            </button>
          </div>

          <p className="cb-hint">
            {selectedDocument !== "All Documents"
              ? <>Searching in <strong>{selectedDocument}</strong> · Powered by Gemini</>
              : <>Powered by <strong>Gemini</strong> · LangChain · FAISS · Mother Dairy Knowledge Base</>
            }
          </p>
        </div>

      </div>
    </div>
  );
}

export default ChatBox;
