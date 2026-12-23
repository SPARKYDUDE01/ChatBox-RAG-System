import { useState, useMemo, useEffect } from "react";
import axios from "axios";

/* ── Mock Data ─────────────────────────────────────── */
const MOCK_CHATS = [
  {
    id: 1,
    question: "What is the food safety policy for dairy products?",
    answer:
      "Mother Dairy follows ISO 22000 standards. All dairy products undergo pasteurisation, cold-chain verification, and microbial testing before dispatch. Employees handling food must wear PPE at all times and complete annual food safety training.",
    pdf_name: "Food_Safety_Policy.pdf",
    page: 4,
    evidence:
      "Section 3.2 — All employees involved in food processing must adhere to GMP guidelines including hand hygiene, PPE compliance, and temperature monitoring protocols as outlined in ISO 22000.",
    created_at: "2026-06-21T09:14:00Z",
  },
  {
    id: 2,
    question: "How many casual leaves am I entitled to annually?",
    answer:
      "Permanent employees are entitled to 12 casual leaves per calendar year. These cannot be carried forward and lapse if unused by December 31. Part-time employees receive leaves on a pro-rata basis.",
    pdf_name: "Leave_Policy.pdf",
    page: 8,
    evidence:
      "Clause 4.1 — Each confirmed employee shall be granted 12 Casual Leaves per annum. Unused CL cannot be encashed or carried forward to the next calendar year.",
    created_at: "2026-06-20T15:30:00Z",
  },
  {
    id: 3,
    question: "What is the notice period required for resignation?",
    answer:
      "The standard notice period is 60 days for all permanent employees. Management-level roles require 90 days. The company may waive the notice period at its discretion by paying salary in lieu of notice.",
    pdf_name: "HR_Policy.pdf",
    page: 21,
    evidence:
      "Section 7.4 — Employees wishing to resign must serve a minimum notice period of 60 calendar days. The management reserves the right to relieve an employee earlier by compensating the balance notice period.",
    created_at: "2026-06-19T11:05:00Z",
  },
  {
    id: 4,
    question:
      "What are the warehouse safety guidelines for forklift operators?",
    answer:
      "Forklift operators must hold a valid internal certification renewed every 2 years. Speed limits inside the warehouse are 8 km/h. All operators must conduct a daily pre-operation checklist and report defects immediately to the safety officer.",
    pdf_name: "Safety_Manual.pdf",
    page: 14,
    evidence:
      "Chapter 5 — Forklift Operation Safety: Operators must complete a pre-shift inspection checklist (Form SF-12), maintain speeds below 8 km/h in all internal zones, and ensure pedestrian zones are clearly demarcated.",
    created_at: "2026-06-19T08:22:00Z",
  },
  {
    id: 5,
    question: "Can I work from home as a production floor employee?",
    answer:
      "Remote working is not applicable for production floor, quality control, and logistics roles as physical presence is mandatory. Corporate and IT roles may apply for WFH on a case-by-case basis with manager approval.",
    pdf_name: "Remote_Work_Policy.pdf",
    page: 3,
    evidence:
      "Policy 2.1 — Work from Home eligibility is restricted to roles classified under Grade B and above in non-operational departments. Manufacturing and logistics roles are excluded from this policy.",
    created_at: "2026-06-18T14:45:00Z",
  },
  {
    id: 6,
    question: "What is the reimbursement process for travel expenses?",
    answer:
      "Travel reimbursement must be claimed within 15 days of travel using Form TR-07. Supporting bills and boarding passes are mandatory. Claims above ₹10,000 require HOD approval before processing by Finance.",
    pdf_name: "Reimbursement_SOP.pdf",
    page: 9,
    evidence:
      "SOP 4.3 — Travel expense reimbursement must be submitted within 15 working days using the prescribed TR-07 form accompanied by original bills. Claims exceeding ₹10,000 require prior HOD sign-off.",
    created_at: "2026-06-17T10:00:00Z",
  },
  {
    id: 7,
    question: "Does Mother Dairy have a policy on sexual harassment?",
    answer:
      "Yes. Mother Dairy has a comprehensive POSH (Prevention of Sexual Harassment) policy. An Internal Complaints Committee (ICC) is constituted at each location. Complaints must be filed within 3 months of the incident. All matters are treated with strict confidentiality.",
    pdf_name: "POSH_Policy.pdf",
    page: 2,
    evidence:
      "POSH Act 2013 Compliance — Section 1.2: The organization maintains a zero-tolerance policy on sexual harassment. The ICC shall comprise at least 50% women members and must resolve complaints within 60 working days.",
    created_at: "2026-06-16T16:20:00Z",
  },
  {
    id: 8,
    question: "What is the medical leave policy for chronic illness?",
    answer:
      "Employees with chronic illness may apply for extended medical leave beyond the standard 12 medical leaves, subject to submission of specialist medical certificates. The maximum extended leave is 90 days with HR approval and without loss of pay for the first 30 days.",
    pdf_name: "Leave_Policy.pdf",
    page: 12,
    evidence:
      "Clause 6.2 — In cases of prolonged illness certified by a registered medical practitioner, the employee may be granted extended medical leave. First 30 days will be treated as full-pay leave; remaining days as half-pay leave.",
    created_at: "2026-06-15T09:30:00Z",
  },
  {
    id: 9,
    question: "What PPE is required in the cold storage unit?",
    answer:
      "Employees working in cold storage areas (below -18°C) must wear insulated jackets, thermal gloves, anti-slip boots, and safety helmets. Exposure time is limited to 45 minutes per session with a mandatory 15-minute warm-up break.",
    pdf_name: "Safety_Manual.pdf",
    page: 27,
    evidence:
      "Chapter 9 — Cold Storage Safety: Mandatory PPE includes insulated overalls (min. Class C3), thermal boots with anti-slip soles, cryogenic gloves, and hard hats. Maximum continuous exposure: 45 minutes.",
    created_at: "2026-06-14T13:15:00Z",
  },
  {
    id: 10,
    question: "How do I apply for maternity leave?",
    answer:
      "Maternity leave of 26 weeks is available to female employees with at least 80 days of service in the preceding 12 months, as per the Maternity Benefit Act 1961. Apply using Form ML-01 at least 6 weeks before the expected delivery date.",
    pdf_name: "Leave_Policy.pdf",
    page: 15,
    evidence:
      "Section 5.1 — Maternity Leave: Eligible female employees are entitled to 26 weeks of paid maternity leave. The employee must submit Form ML-01 with the medical certificate from a registered gynaecologist.",
    created_at: "2026-06-13T11:45:00Z",
  },
  {
    id: 11,
    question: "What is the code of conduct for client meetings?",
    answer:
      "Employees representing Mother Dairy in client meetings must maintain professional attire, arrive 10 minutes early, carry company ID, and avoid discussing internal financial data. All client commitments must be confirmed via official email.",
    pdf_name: "Code_of_Conduct.pdf",
    page: 6,
    evidence:
      "Section 3 — Professional Conduct: Employees must uphold the company's image during external interactions. Unauthorized disclosure of proprietary information is a disciplinary offence under Clause 3.7.",
    created_at: "2026-06-12T09:00:00Z",
  },
  {
    id: 12,
    question: "How are annual appraisals conducted?",
    answer:
      "Annual Performance Reviews (APR) are conducted in April each year. The process includes self-assessment, manager evaluation, and a calibration meeting with HR. Ratings range from 1 (Needs Improvement) to 5 (Outstanding), directly impacting increment percentages.",
    pdf_name: "HR_Policy.pdf",
    page: 34,
    evidence:
      "Section 9 — Performance Management: The APR cycle begins on April 1. Employees submit self-appraisal via the HR portal by April 15. Manager ratings are submitted by April 30 following a one-on-one discussion.",
    created_at: "2026-06-11T14:00:00Z",
  },
];

const PAGE_SIZE = 6;

/* ── helpers ─────────────────────────────────────────── */
function fmtDateTime(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    " · " +
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  );
}

function truncate(str, n) {
  return str.length > n ? str.slice(0, n) + "…" : str;
}

function docColor(name) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const palette = [
    "#63b3ed",
    "#b794f4",
    "#68d391",
    "#f6ad55",
    "#76e3ea",
    "#fc8181",
  ];
  return palette[h % palette.length];
}

/* ── View Modal ──────────────────────────────────────── */
function ViewModal({ chat, onClose }) {
  if (!chat) return null;
  const color = docColor(chat.pdf_name);
  return (
    <div className="ch-modal-backdrop" onClick={onClose}>
      <div className="ch-modal" onClick={(e) => e.stopPropagation()}>
        <button className="ch-modal-close" onClick={onClose}>
          ✕
        </button>

        {/* Top */}
        <div className="ch-modal-top">
          <div className="ch-modal-icon">💬</div>
          <div className="ch-modal-badge-row">
            <span className="ch-modal-ai-badge">🤖 AI Answer</span>
            <span className="ch-modal-date">
              {fmtDateTime(chat.created_at)}
            </span>
          </div>
        </div>

        <div className="ch-modal-body">
          {/* Question */}
          <div className="ch-modal-block ch-block-question">
            <p className="ch-block-label">❓ Question</p>
            <p className="ch-block-text">{chat.question}</p>
          </div>

          {/* Answer */}
          <div className="ch-modal-block ch-block-answer">
            <p className="ch-block-label">✨ AI Answer</p>
            <p className="ch-block-text ch-answer-text">{chat.answer}</p>
          </div>




        </div>

        <div className="ch-modal-footer">
          <button className="ch-modal-btn-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Skeleton Row ──────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr className="ch-skel-row">
      {[24, 280, 160, 130, 70].map((w, i) => (
        <td key={i}>
          <div className="ch-skel" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

/* ── MAIN COMPONENT ─────────────────────────────────── */
export default function ChatHistory() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState([]);

  /* simulate load */
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);

      const user = JSON.parse(localStorage.getItem("user") || "null");

      const { data } = await axios.get(
        `http://localhost:5000/api/chat/user/${user.id}`,
      );

      if (data.success) {
        setChats(data.chats || []);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  /* filter */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.question.toLowerCase().includes(q) ||
        c.answer.toLowerCase().includes(q) ||
        c.pdf_name.toLowerCase().includes(q),
    );
  }, [chats, search]);

  /* pagination */
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleSearch = (v) => {
    setSearch(v);
    setPage(1);
  };

  /* stats */
  const uniquePDFs = new Set(chats.map((c) => c.pdf_name)).size;
  const oneWeekAgo = new Date(Date.now() - 7 * 86400 * 1000);
  const weeklyCount = chats.filter(
    (c) => new Date(c.created_at) >= oneWeekAgo,
  ).length;

  return (
    <div className="ch-root">
      {/* ── HEADER ── */}
      <div className="ch-header">
        <div className="ch-header-left">
          <div className="ch-header-icon-wrap">
            <span className="ch-header-icon">💬</span>
            <div className="ch-header-ring" />
          </div>
          <div>
            <div className="ch-eyebrow">AI Query History</div>
            <h1 className="ch-page-title">Chat History</h1>
            <p className="ch-page-sub">
              Review your previous conversations with the company knowledge
              base.
            </p>
          </div>
        </div>

      </div>

      {/* ── SEARCH ── */}
      <div className="ch-search-card">
        <div className="ch-search-inner">
          <span className="ch-search-icon">🔍</span>
          <input
            className="ch-search-input"
            type="text"
            placeholder="Search by question, answer, or document name…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
          {search && (
            <button
              className="ch-search-clear"
              onClick={() => handleSearch("")}
            >
              ✕
            </button>
          )}
        </div>
        {search && (
          <p className="ch-search-results">
            Found <strong>{filtered.length}</strong> result
            {filtered.length !== 1 ? "s" : ""} for "{search}"
          </p>
        )}
      </div>

      {/* ── TABLE CARD ── */}
      <div className="ch-table-card">
        <div className="ch-table-heading">
          <span className="ch-th-icon">🕐</span>
          <div>
            <h3 className="ch-th-title">Conversation History</h3>
            <p className="ch-th-sub">
              {filtered.length} record{filtered.length !== 1 ? "s" : ""} · Page{" "}
              {safePage} of {totalPages}
            </p>
          </div>
        </div>

        <div className="ch-table-wrap">
          <table className="ch-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Question</th>
                <th>Source PDF</th>
                <th>Date &amp; Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: PAGE_SIZE }).map((_, i) => (
                  <SkeletonRow key={i} />
                ))}

              {!loading && pageItems.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="ch-empty">
                      <div className="ch-empty-icon">🔍</div>
                      <h3>No results found</h3>
                      <p>
                        {search
                          ? `No conversations match "${search}". Try a different keyword.`
                          : "You have not asked any questions yet. Use the chatbot to get started."}
                      </p>
                      {search && (
                        <button
                          className="ch-empty-btn"
                          onClick={() => handleSearch("")}
                        >
                          Clear Search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {!loading &&
                pageItems.map((chat, i) => {
                  const color = docColor(chat.pdf_name);
                  const idx = (safePage - 1) * PAGE_SIZE + i + 1;
                  return (
                    <tr
                      key={chat.id}
                      className="ch-row"
                      style={{ animationDelay: `${i * 35}ms` }}
                    >
                      <td>
                        <span className="ch-row-idx">{idx}</span>
                      </td>
                      <td>
                        <div className="ch-question-cell">
                          <div className="ch-q-icon">💬</div>
                          <span className="ch-q-text" title={chat.question}>
                            {truncate(chat.question, 72)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="ch-pdf-cell">
                          <span
                            className="ch-pdf-dot"
                            style={{
                              background: color,
                              boxShadow: `0 0 6px ${color}77`,
                            }}
                          />
                          <span
                            className="ch-pdf-name"
                            style={{ color }}
                            title={chat.pdf_name}
                          >
                            {chat.pdf_name}
                          </span>
                        </div>
                      </td>
                      <td className="ch-td-date">
                        {fmtDateTime(chat.created_at)}
                      </td>
                      <td>
                        <button
                          className="ch-view-btn"
                          onClick={() => setModal(chat)}
                        >
                          👁 View
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {!loading && totalPages > 1 && (
          <div className="ch-pagination">
            <button
              className="ch-page-btn"
              disabled={safePage === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Prev
            </button>

            <div className="ch-page-nums">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={`ch-page-num${n === safePage ? " active" : ""}`}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              className="ch-page-btn"
              disabled={safePage === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        )}

        <div className="ch-table-footer">
          <span>
            {chats.length} total conversation{chats.length !== 1 ? "s" : ""}
          </span>
          <span className="ch-footer-brand">KnowAI · Mother Dairy</span>
        </div>
      </div>

      {/* ── MODAL ── */}
      <ViewModal chat={modal} onClose={() => setModal(null)} />
    </div>
  );
}
