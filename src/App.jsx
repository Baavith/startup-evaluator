import { useState, useEffect, useCallback } from "react";

/* ═══════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════ */
const C = {
  bg:       "#0b0e14",
  surf:     "#111520",
  card:     "#161c2a",
  cardHov:  "#1c2336",
  border:   "#1f2740",
  borderHi: "#2e3a56",
  accent:   "#f59e0b",
  accentDim:"#b57a09",
  accentBg: "#f59e0b14",
  text:     "#e8ecf5",
  muted:    "#8492ab",
  subtle:   "#4a5568",
  success:  "#34d399",
  danger:   "#f87171",
  info:     "#60a5fa",
};

/* ═══════════════════════════════════════════
   CONSTANTS
═══════════════════════════════════════════ */
const SCREENS = { SUBMIT: "submit", BROWSE: "browse", BOARD: "board" };

const CATEGORIES = [
  { id:"fintech",    label:"FinTech",     icon:"💳" },
  { id:"healthtech", label:"HealthTech",  icon:"🏥" },
  { id:"edtech",     label:"EdTech",      icon:"🎓" },
  { id:"saas",       label:"B2B SaaS",    icon:"🏢" },
  { id:"consumer",   label:"Consumer",    icon:"🛍️" },
  { id:"cleantech",  label:"CleanTech",   icon:"🌱" },
  { id:"ai",         label:"AI / ML",     icon:"🤖" },
  { id:"other",      label:"Other",       icon:"⚡" },
];

const STAGES = [
  { id:"idea",      label:"Idea Stage",     desc:"Just the concept" },
  { id:"mvp",       label:"Building MVP",   desc:"In development" },
  { id:"launched",  label:"Launched",       desc:"Live users" },
  { id:"traction",  label:"Early Traction", desc:"Revenue growing" },
];

const DIMENSIONS = [
  { key:"market",       label:"Market Opportunity",  icon:"📈" },
  { key:"innovation",   label:"Innovation Factor",    icon:"💡" },
  { key:"feasibility",  label:"Feasibility",          icon:"⚙️" },
  { key:"monetization", label:"Monetization Clarity", icon:"💰" },
  { key:"competition",  label:"Competitive Edge",     icon:"🛡️" },
];

/* ═══════════════════════════════════════════
   AI ENGINE
═══════════════════════════════════════════ */
function rngFrom(seed) {
  let s = [...seed].reduce((a, c) => (a + c.charCodeAt(0)) | 0, 1);
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
}

function buildAIReport(name, tagline, desc, category, stage) {
  const rng  = rngFrom(name + tagline + category + stage);
  const r    = () => Math.floor(rng() * 30);
  const cat  = CATEGORIES.find(c => c.id === category) || CATEGORIES[7];

  const stageBonus = { idea: 0, mvp: 5, launched: 10, traction: 15 }[stage] || 0;
  const descBonus  = Math.min(12, Math.floor(desc.length / 35));

  const dims = {
    market:       Math.min(99, 45 + r() + stageBonus + descBonus),
    innovation:   Math.min(99, 48 + r() + descBonus),
    feasibility:  Math.min(99, 50 + r() + stageBonus),
    monetization: Math.min(99, 42 + r() + descBonus),
    competition:  Math.min(99, 44 + r()),
  };
  const overall = Math.round(Object.values(dims).reduce((a, v) => a + v, 0) / 5);

  const verdict =
    overall >= 82 ? { label: "🦄 Unicorn Potential", color: "#f59e0b", tier: 5 }
  : overall >= 70 ? { label: "🚀 High Potential",    color: "#34d399", tier: 4 }
  : overall >= 58 ? { label: "💡 Promising Idea",    color: "#60a5fa", tier: 3 }
  : overall >= 45 ? { label: "🔧 Needs Refinement",  color: "#a78bfa", tier: 2 }
  :                 { label: "🌱 Early Stage",        color: "#94a3b8", tier: 1 };

  const strengthSets = [
    [
      `Clear problem-solution fit in the ${cat.label} space.`,
      `Strong ${["TAM", "SAM", "value proposition", "moat", "network effect"][Math.floor(rng() * 5)]} potential.`,
      stage === "traction" ? "Existing traction reduces execution risk."
        : stage === "launched" ? "Live product demonstrates execution ability."
        : "Lean MVP approach keeps burn rate low.",
    ],
    [
      `${cat.label} is a high-growth sector with strong investor appetite.`,
      "Idea addresses a clearly underserved pain point.",
      "Scalable architecture possible with modern tooling.",
    ],
    [
      "Well-articulated value proposition.",
      "Recurring revenue model is fundable and predictable.",
      "Strong founder-market fit signals in the concept.",
    ],
  ];

  const riskSets = [
    [
      "Go-to-market strategy needs more specificity.",
      `Regulatory landscape in ${cat.label} could slow growth.`,
    ],
    [
      "Competitive moat isn't clearly differentiated yet.",
      "Customer acquisition cost (CAC) could be high at scale.",
    ],
    [
      "Distribution channel not clearly defined.",
      "Unit economics need validation with real users.",
    ],
  ];

  const nextSteps = [
    "Run 20 customer discovery interviews before writing a single line of code.",
    "Build an MLP (Minimum Loveable Product) and target 5% week-over-week growth.",
    "Identify your top 3 competitors and document exactly how you are 10x better.",
    "Create a landing page today and collect 100 waitlist signups to validate demand.",
    "Define your ICP (Ideal Customer Profile) with demographic and psychographic detail.",
    "Model out your unit economics: LTV, CAC, and payback period assumptions.",
  ];

  const investorOptions = [
    "YC, Sequoia Scout, a16z Seed",
    "Tiger Global, Lightspeed, Bessemer",
    "First Round, Founders Fund, Accel",
    "Andreessen Horowitz, General Catalyst",
    "Khosla Ventures, Initialized Capital",
  ];

  const idx = Math.floor(rng() * 3);

  return {
    overall,
    dims,
    verdict,
    strengths:    strengthSets[idx],
    risks:        riskSets[idx],
    nextStep:     nextSteps[Math.floor(rng() * nextSteps.length)],
    investorFit:  investorOptions[Math.floor(rng() * investorOptions.length)],
  };
}

/* ═══════════════════════════════════════════
   SHARED COMPONENTS
═══════════════════════════════════════════ */
function ScoreRing({ score, size = 56, color = C.accent }) {
  const r    = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const fill = circ * (1 - score / 100);
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border} strokeWidth={5} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={5}
          strokeDasharray={circ} strokeDashoffset={fill} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
      </svg>
      <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
        <span style={{ fontSize: size > 50 ? 16 : 12, fontWeight: 800, color, lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: 8, color: C.muted, fontWeight: 600 }}>/100</span>
      </div>
    </div>
  );
}

function DimBar({ label, icon, value, color }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: C.muted, display:"flex", alignItems:"center", gap: 5 }}>
          <span style={{ fontSize: 12 }}>{icon}</span>{label}
        </span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{value}</span>
      </div>
      <div style={{ height: 4, borderRadius: 4, background: C.border, overflow: "hidden" }}>
        <div style={{ height:"100%", width:`${value}%`, background: color, borderRadius: 4, transition:"width 1s ease" }} />
      </div>
    </div>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", padding: "3px 9px", borderRadius: 20,
      fontSize: 10, fontWeight: 700, letterSpacing: 0.5,
      background: `${color}20`, color, border: `1px solid ${color}40`,
    }}>{label}</span>
  );
}

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, []);
  const borderColor = type === "warn" ? C.danger : type === "ok" ? C.success : C.accent;
  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 999,
      background: C.surf, border: `1px solid ${borderColor}`, borderLeft: `3px solid ${borderColor}`,
      padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, color: C.text,
      whiteSpace: "nowrap", boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      animation: "toastIn 0.3s cubic-bezier(.34,1.56,.64,1)",
    }}>{msg}</div>
  );
}

/* ═══════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════ */
export default function App() {
  const [screen, setScreen]  = useState(SCREENS.SUBMIT);
  const [ideas,  setIdeas]   = useState([]);
  const [voted,  setVoted]   = useState(new Set());
  const [toast,  setToast]   = useState(null);
  const [detail, setDetail]  = useState(null);
  const [sort,   setSort]    = useState("votes");
  const [filter, setFilter]  = useState("all");
  const [query,  setQuery]   = useState("");
  const [ready,  setReady]   = useState(false);

  // ── Load from localStorage ──
  useEffect(() => {
    try {
      const r1 = localStorage.getItem("si2-ideas");
      if (r1) setIdeas(JSON.parse(r1));
      const r2 = localStorage.getItem("si2-voted");
      if (r2) setVoted(new Set(JSON.parse(r2)));
    } catch (e) {}
    setReady(true);
  }, []);

  // ── Save to localStorage ──
  const saveAll = (nextIdeas, nextVoted) => {
    try {
      localStorage.setItem("si2-ideas", JSON.stringify(nextIdeas));
      if (nextVoted) localStorage.setItem("si2-voted", JSON.stringify([...nextVoted]));
    } catch (e) {}
  };

  const notify = useCallback((msg, type = "ok") => { setToast({ msg, type }); }, []);

  const submitIdea = useCallback(async (form) => {
    const report = buildAIReport(form.name, form.tagline, form.desc, form.category, form.stage);
    const idea   = { id: String(Date.now()), ...form, report, votes: 0, createdAt: Date.now() };
    const next   = [idea, ...ideas];
    setIdeas(next);
    saveAll(next);
    notify(`🚀 Idea analysed! Overall score: ${report.overall}/100`);
    setScreen(SCREENS.BROWSE);
    setDetail(idea.id);
  }, [ideas, notify]);

  const castVote = useCallback(async (id) => {
    if (voted.has(id)) { notify("You already voted for this idea.", "warn"); return; }
    const nv   = new Set([...voted, id]);
    const next = ideas.map(i => i.id === id ? { ...i, votes: i.votes + 1 } : i);
    setIdeas(next);
    setVoted(nv);
    saveAll(next, nv);
    notify("👍 Vote recorded!");
  }, [ideas, voted, notify]);

  const shareIdea = useCallback((idea) => {
    const cat = CATEGORIES.find(c => c.id === idea.category);
    const txt  = `💡 "${idea.name}" — ${idea.tagline}\n${cat?.icon} ${cat?.label} · AI Score: ${idea.report.overall}/100 ${idea.report.verdict.label}\n#StartupIdea #IdeaLab`;
    navigator.clipboard?.writeText(txt).then(() => notify("📋 Copied to clipboard!"));
  }, [notify]);

  if (!ready) return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background: C.bg, gap: 14 }}>
      <div style={{ width:40, height:40, border:`3px solid ${C.border}`, borderTop:`3px solid ${C.accent}`, borderRadius:"50%", animation:"spin 0.9s linear infinite" }} />
      <p style={{ color: C.muted, fontSize: 13, fontFamily: "sans-serif" }}>Loading IdeaLab…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );

  if (detail) {
    const idea = ideas.find(i => i.id === detail);
    if (idea) return (
      <DetailView idea={idea} voted={voted} onVote={castVote}
        onShare={shareIdea} onBack={() => setDetail(null)} />
    );
  }

  return (
    <div style={{ minHeight:"100vh", background: C.bg, fontFamily:"'Plus Jakarta Sans',system-ui,sans-serif", color: C.text, maxWidth: 460, margin:"0 auto" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        input, textarea, select { outline: none; font-family: inherit; }
        button { cursor: pointer; font-family: inherit; border: none; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:none } }
        @keyframes toastIn { from { opacity:0; transform:translateX(-50%) translateY(8px) } to { opacity:1; transform:translateX(-50%) translateY(0) } }
        @keyframes pulse { 0%,100% { opacity:0.3 } 50% { opacity:1 } }
        .fadeUp { animation: fadeUp 0.35s ease forwards; }
        ::-webkit-scrollbar { width: 0; }
        input::placeholder, textarea::placeholder { color: #3a4560; }
      `}</style>

      {/* APP BAR */}
      <div style={{ background: C.surf, borderBottom:`1px solid ${C.border}`, padding:"13px 18px", display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ display:"flex", alignItems:"center", gap: 10 }}>
          <div style={{ width:32, height:32, background: C.accent, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>🚀</div>
          <div>
            <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:17, fontWeight:800, letterSpacing:-0.5, lineHeight:1 }}>
              Idea<span style={{ color: C.accent }}>Lab</span>
            </h1>
            <p style={{ fontSize:9, color: C.muted, letterSpacing:1.5, fontWeight:600 }}>AI STARTUP EVALUATOR</p>
          </div>
        </div>
        {ideas.length > 0 && <Badge label={`${ideas.length} ideas`} color={C.accent} />}
      </div>

      {/* TAB BAR */}
      <div style={{ display:"flex", background: C.surf, borderBottom:`1px solid ${C.border}` }}>
        {[
          { id: SCREENS.SUBMIT, label:"Submit", icon:"✦" },
          { id: SCREENS.BROWSE, label:"Browse", icon:"◈" },
          { id: SCREENS.BOARD,  label:"Top 5",  icon:"⬡" },
        ].map(tab => (
          <button key={tab.id} onClick={() => setScreen(tab.id)} style={{
            flex:1, padding:"11px 6px", fontSize:12, fontWeight:700, letterSpacing:0.4,
            display:"flex", alignItems:"center", justifyContent:"center", gap:5,
            color: screen === tab.id ? C.accent : C.muted,
            background: "transparent",
            borderBottom: screen === tab.id ? `2px solid ${C.accent}` : "2px solid transparent",
            transition: "all 0.15s",
          }}>
            <span style={{ fontSize:9 }}>{tab.icon}</span>{tab.label}
          </button>
        ))}
      </div>

      {/* SCREENS */}
      <div style={{ paddingBottom: 80 }}>
        {screen === SCREENS.SUBMIT && <SubmitScreen onSubmit={submitIdea} />}
        {screen === SCREENS.BROWSE && (
          <BrowseScreen ideas={ideas} voted={voted} sort={sort} setSort={setSort}
            filter={filter} setFilter={setFilter} query={query} setQuery={setQuery}
            onVote={castVote} onShare={shareIdea} onOpen={setDetail} />
        )}
        {screen === SCREENS.BOARD && <BoardScreen ideas={ideas} onOpen={setDetail} />}
      </div>

      {toast && <Toast msg={toast.msg} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}

/* ═══════════════════════════════════════════
   SUBMIT SCREEN
═══════════════════════════════════════════ */
function SubmitScreen({ onSubmit }) {
  const [name,     setName]     = useState("");
  const [tagline,  setTagline]  = useState("");
  const [desc,     setDesc]     = useState("");
  const [category, setCategory] = useState("saas");
  const [stage,    setStage]    = useState("idea");
  const [busy,     setBusy]     = useState(false);
  const [step,     setStep]     = useState(0);

  const go = async () => {
    if (!name.trim() || !tagline.trim() || !desc.trim()) return;
    setBusy(true);
    await new Promise(r => setTimeout(r, 1400));
    onSubmit({ name: name.trim(), tagline: tagline.trim(), desc: desc.trim(), category, stage });
    setBusy(false);
    setName(""); setTagline(""); setDesc(""); setStep(0);
  };

  const canNext = name.trim() && tagline.trim() && desc.trim();

  const inp = {
    display:"block", width:"100%", marginTop:6, padding:"11px 14px",
    borderRadius:10, background:"#0d1020", border:`1px solid ${C.border}`,
    color: C.text, fontSize:14, transition:"border 0.2s",
  };
  const lbl = { fontSize:10, fontWeight:700, color: C.muted, letterSpacing:1.5 };

  return (
    <div className="fadeUp" style={{ padding:"20px 18px" }}>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, letterSpacing:-0.5, marginBottom:6 }}>
          Submit Your Startup Idea
        </h2>
        <p style={{ fontSize:13, color: C.muted, lineHeight:1.6 }}>
          Our AI evaluates across 5 dimensions and gives investor-grade feedback.
        </p>
      </div>

      {/* Step pills */}
      <div style={{ display:"flex", gap:8, marginBottom:22 }}>
        {["Idea Details", "Context"].map((s, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex:1, padding:"8px", borderRadius:8, fontSize:12, fontWeight:700,
            background: step === i ? C.accentBg : C.card,
            color: step === i ? C.accent : C.muted,
            border: `1px solid ${step === i ? C.accent + "60" : C.border}`,
            transition: "all 0.15s",
          }}>
            {i + 1}. {s}
          </button>
        ))}
      </div>

      {step === 0 && (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:18 }}>
            <div style={{ marginBottom:14 }}>
              <label style={lbl}>STARTUP NAME *</label>
              <input style={inp} placeholder="e.g. PetStay, HealthHive, LegalAI…"
                value={name} onChange={e => setName(e.target.value)} maxLength={50} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={lbl}>ONE-LINE PITCH (TAGLINE) *</label>
              <input style={inp} placeholder="e.g. Airbnb for pet lovers, worldwide"
                value={tagline} onChange={e => setTagline(e.target.value)} maxLength={90} />
            </div>
            <div>
              <label style={lbl}>
                DESCRIPTION *{" "}
                <span style={{ color: C.subtle, fontWeight:500, textTransform:"none", letterSpacing:0 }}>
                  (problem · solution · target user)
                </span>
              </label>
              <textarea
                style={{ ...inp, height:110, resize:"none", lineHeight:1.65 }}
                placeholder="Describe the problem you're solving, your solution, who your target customer is, and what makes you different…"
                value={desc} onChange={e => setDesc(e.target.value)} maxLength={600}
              />
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}>
                <span style={{ fontSize:10, color: C.muted }}>More detail = better AI analysis</span>
                <span style={{ fontSize:10, color: desc.length > 500 ? C.danger : C.muted }}>{desc.length}/600</span>
              </div>
            </div>
          </div>
          <button onClick={() => canNext && setStep(1)} disabled={!canNext} style={{
            width:"100%", padding:"13px", borderRadius:11, fontSize:14, fontWeight:700,
            background: canNext ? C.accent : C.border,
            color: canNext ? "#07100a" : C.subtle,
            transition: "all 0.2s",
          }}>
            Continue → Add Context
          </button>
        </div>
      )}

      {step === 1 && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {/* Category */}
          <div style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:18 }}>
            <label style={lbl}>STARTUP CATEGORY</label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:10 }}>
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => setCategory(cat.id)} style={{
                  padding:"9px 10px", borderRadius:9, fontSize:12, fontWeight:600, textAlign:"left",
                  background: category === cat.id ? C.accentBg : C.bg,
                  color: category === cat.id ? C.accent : C.muted,
                  border: `1px solid ${category === cat.id ? C.accent + "60" : C.border}`,
                  transition: "all 0.15s", display:"flex", alignItems:"center", gap:7,
                }}>
                  <span style={{ fontSize:14 }}>{cat.icon}</span>{cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stage */}
          <div style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:18 }}>
            <label style={lbl}>CURRENT STAGE</label>
            <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:10 }}>
              {STAGES.map(s => (
                <button key={s.id} onClick={() => setStage(s.id)} style={{
                  padding:"10px 14px", borderRadius:9, fontSize:13, fontWeight:600, textAlign:"left",
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                  background: stage === s.id ? C.accentBg : C.bg,
                  color: stage === s.id ? C.accent : C.text,
                  border: `1px solid ${stage === s.id ? C.accent + "60" : C.border}`,
                  transition: "all 0.15s",
                }}>
                  <span>{s.label}</span>
                  <span style={{ fontSize:11, color: stage === s.id ? C.accentDim : C.muted }}>{s.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <button onClick={() => setStep(0)} style={{ flex:1, padding:"12px", borderRadius:11, fontSize:13, fontWeight:600, background: C.card, color: C.muted, border:`1px solid ${C.border}` }}>
              ← Back
            </button>
            <button onClick={go} disabled={busy} style={{
              flex:2, padding:"12px", borderRadius:11, fontSize:14, fontWeight:700,
              background: C.accent, color:"#07100a", transition:"all 0.2s", opacity: busy ? 0.7 : 1,
            }}>
              {busy ? "⚙️  Analysing with AI…" : "🚀  Get AI Report"}
            </button>
          </div>

          {busy && (
            <div style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:16, textAlign:"center" }}>
              <div style={{ display:"flex", justifyContent:"center", gap:14, marginBottom:10 }}>
                {DIMENSIONS.map((_, i) => (
                  <div key={i} style={{ width:8, height:8, borderRadius:"50%", background: C.accent, animation:`pulse 1.2s ${i * 0.2}s infinite` }} />
                ))}
              </div>
              <p style={{ fontSize:12, color: C.muted }}>Evaluating market, innovation, feasibility…</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   BROWSE SCREEN
═══════════════════════════════════════════ */
function BrowseScreen({ ideas, voted, sort, setSort, filter, setFilter, query, setQuery, onVote, onShare, onOpen }) {
  const cats     = ["all", ...new Set(ideas.map(i => i.category))];
  const filtered = ideas
    .filter(i => filter === "all" || i.category === filter)
    .filter(i => !query || i.name.toLowerCase().includes(query.toLowerCase()) || i.tagline.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "votes" ? b.votes - a.votes : b.report.overall - a.report.overall);

  return (
    <div>
      <div style={{ padding:"14px 18px 0", display:"flex", flexDirection:"column", gap:10 }}>
        {/* Search */}
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:14, color: C.muted }}>🔍</span>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search ideas…"
            style={{ width:"100%", padding:"10px 14px 10px 36px", borderRadius:10, background: C.card, border:`1px solid ${C.border}`, color: C.text, fontSize:13 }} />
        </div>

        {/* Filters */}
        <div style={{ display:"flex", gap:6, alignItems:"center" }}>
          <div style={{ display:"flex", gap:6, flex:1, overflowX:"auto", paddingBottom:2 }}>
            {cats.slice(0, 6).map(c => {
              const cat = CATEGORIES.find(x => x.id === c);
              return (
                <button key={c} onClick={() => setFilter(c)} style={{
                  padding:"5px 11px", borderRadius:20, fontSize:11, fontWeight:700, whiteSpace:"nowrap", flexShrink:0,
                  background: filter === c ? C.accent : C.card,
                  color: filter === c ? "#07100a" : C.muted,
                  border: `1px solid ${filter === c ? C.accent : C.border}`,
                  transition: "all 0.15s",
                }}>
                  {c === "all" ? "All" : `${cat?.icon || ""} ${cat?.label || c}`}
                </button>
              );
            })}
          </div>
          <button onClick={() => setSort(sort === "votes" ? "score" : "votes")} style={{ padding:"5px 11px", borderRadius:20, fontSize:11, fontWeight:700, flexShrink:0, background: C.card, color: C.muted, border:`1px solid ${C.border}` }}>
            {sort === "votes" ? "⭐ Score" : "🗳 Votes"}
          </button>
        </div>
      </div>

      <div style={{ padding:"10px 18px" }}>
        <p style={{ fontSize:12, color: C.subtle }}>{filtered.length} idea{filtered.length !== 1 ? "s" : ""}{query && ` matching "${query}"`}</p>
      </div>

      {!filtered.length && (
        <div style={{ textAlign:"center", padding:"48px 20px", color: C.muted }}>
          <p style={{ fontSize:40, marginBottom:12 }}>{ideas.length === 0 ? "🏜️" : "🔍"}</p>
          <p style={{ fontSize:15, fontWeight:700, color: C.text, marginBottom:6 }}>
            {ideas.length === 0 ? "No ideas yet" : "No results found"}
          </p>
          <p style={{ fontSize:13 }}>{ideas.length === 0 ? "Be the first to submit!" : "Try a different search or filter."}</p>
        </div>
      )}

      <div style={{ padding:"0 18px", display:"flex", flexDirection:"column", gap:12 }}>
        {filtered.map((idea, idx) => (
          <IdeaCard key={idea.id} idea={idea} rank={idx} voted={voted.has(idea.id)}
            onVote={onVote} onShare={onShare} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

function IdeaCard({ idea, rank, voted, onVote, onShare, onOpen }) {
  const cat = CATEGORIES.find(c => c.id === idea.category);
  const stg = STAGES.find(s => s.id === idea.stage);
  return (
    <div className="fadeUp" style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:"14px 16px", cursor:"pointer" }}
      onClick={() => onOpen(idea.id)}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <div style={{ flex:1, minWidth:0, paddingRight:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6, flexWrap:"wrap" }}>
            {cat && <Badge label={`${cat.icon} ${cat.label}`} color={C.info} />}
            {stg && <Badge label={stg.label} color={C.success} />}
          </div>
          <h3 style={{ fontSize:15, fontWeight:700, marginBottom:3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{idea.name}</h3>
          <p style={{ fontSize:12, color: C.muted, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontStyle:"italic" }}>"{idea.tagline}"</p>
        </div>
        <ScoreRing score={idea.report.overall} size={52} color={idea.report.verdict.color} />
      </div>

      <p style={{ fontSize:12, fontWeight:600, color: idea.report.verdict.color, marginBottom:12 }}>{idea.report.verdict.label}</p>

      {/* Mini dimension bars */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 14px", marginBottom:14 }}>
        {DIMENSIONS.slice(0, 4).map(d => (
          <div key={d.key} style={{ display:"flex", alignItems:"center", gap:6 }}>
            <span style={{ fontSize:9, color: C.subtle, width:14 }}>{d.icon}</span>
            <div style={{ flex:1, height:3, borderRadius:3, background: C.border, overflow:"hidden" }}>
              <div style={{ height:"100%", width:`${idea.report.dims[d.key]}%`, background: C.accent, borderRadius:3 }} />
            </div>
            <span style={{ fontSize:9, color: C.subtle, width:20, textAlign:"right" }}>{idea.report.dims[d.key]}</span>
          </div>
        ))}
      </div>

      <div style={{ display:"flex", gap:8 }} onClick={e => e.stopPropagation()}>
        <button onClick={() => onVote(idea.id)} style={{
          flex:1, padding:"8px", borderRadius:9, fontSize:12, fontWeight:700,
          background: voted ? C.bg : C.accent,
          color: voted ? C.muted : "#07100a",
          border: `1px solid ${voted ? C.border : C.accent}`,
          transition: "all 0.18s",
        }}>
          {voted ? `✓ Voted · ${idea.votes}` : `👍 Upvote · ${idea.votes}`}
        </button>
        <button onClick={() => onShare(idea)} style={{ padding:"8px 12px", borderRadius:9, fontSize:13, background: C.bg, color: C.muted, border:`1px solid ${C.border}` }}>📤</button>
        <button onClick={() => onOpen(idea.id)} style={{ padding:"8px 12px", borderRadius:9, fontSize:12, fontWeight:600, background: C.bg, color: C.muted, border:`1px solid ${C.border}` }}>View →</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   DETAIL VIEW
═══════════════════════════════════════════ */
function DetailView({ idea, voted, onVote, onShare, onBack }) {
  const { report } = idea;
  const cat = CATEGORIES.find(c => c.id === idea.category);
  const stg = STAGES.find(s => s.id === idea.stage);
  const dimColors = [C.accent, C.info, C.success, "#a78bfa", "#f472b6"];

  return (
    <div style={{ minHeight:"100vh", background: C.bg, fontFamily:"'Plus Jakarta Sans',system-ui,sans-serif", color: C.text, maxWidth:460, margin:"0 auto" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; } button { cursor:pointer; font-family:inherit; border:none; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:none } }
        .fadeUp { animation: fadeUp 0.35s ease forwards; }
        ::-webkit-scrollbar { width: 0; }
      `}</style>

      {/* Back bar */}
      <div style={{ background: C.surf, borderBottom:`1px solid ${C.border}`, padding:"13px 18px", display:"flex", alignItems:"center", gap:12, position:"sticky", top:0, zIndex:50 }}>
        <button onClick={onBack} style={{ padding:"7px 13px", borderRadius:8, fontSize:12, fontWeight:700, background: C.card, color: C.muted, border:`1px solid ${C.border}` }}>← Back</button>
        <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:800, letterSpacing:-0.3, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{idea.name}</h2>
      </div>

      <div style={{ padding:"18px", display:"flex", flexDirection:"column", gap:14, paddingBottom:80 }}>

        {/* Hero */}
        <div className="fadeUp" style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
            <div style={{ flex:1, paddingRight:16 }}>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:8 }}>
                {cat && <Badge label={`${cat.icon} ${cat.label}`} color={C.info} />}
                {stg && <Badge label={stg.label} color={C.success} />}
              </div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, letterSpacing:-0.5, marginBottom:5 }}>{idea.name}</h1>
              <p style={{ fontSize:13, color: C.muted, fontStyle:"italic", lineHeight:1.5 }}>"{idea.tagline}"</p>
            </div>
            <ScoreRing score={report.overall} size={66} color={report.verdict.color} />
          </div>
          <div style={{ background:`${report.verdict.color}12`, border:`1px solid ${report.verdict.color}30`, borderRadius:10, padding:"8px 12px", marginBottom:14 }}>
            <p style={{ fontSize:14, fontWeight:700, color: report.verdict.color }}>{report.verdict.label}</p>
          </div>
          <p style={{ fontSize:13, color: C.text, lineHeight:1.75, marginBottom:16 }}>{idea.desc}</p>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={() => onVote(idea.id)} style={{
              flex:1, padding:"11px", borderRadius:10, fontSize:13, fontWeight:700,
              background: voted.has(idea.id) ? C.bg : C.accent,
              color: voted.has(idea.id) ? C.muted : "#07100a",
              border: `1px solid ${voted.has(idea.id) ? C.border : C.accent}`,
              transition: "all 0.18s",
            }}>
              {voted.has(idea.id) ? `✓ Voted · ${idea.votes}` : `👍 Upvote · ${idea.votes}`}
            </button>
            <button onClick={() => onShare(idea)} style={{ padding:"11px 16px", borderRadius:10, fontSize:13, background: C.bg, color: C.muted, border:`1px solid ${C.border}` }}>📤 Share</button>
          </div>
        </div>

        {/* Dimension breakdown */}
        <div className="fadeUp" style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:18 }}>
          <p style={{ fontSize:10, fontWeight:700, color: C.muted, letterSpacing:1.5, marginBottom:14 }}>AI EVALUATION BREAKDOWN</p>
          {DIMENSIONS.map((d, i) => (
            <DimBar key={d.key} label={d.label} icon={d.icon} value={report.dims[d.key]} color={dimColors[i]} />
          ))}
        </div>

        {/* Strengths */}
        <div className="fadeUp" style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:18 }}>
          <p style={{ fontSize:10, fontWeight:700, color: C.success, letterSpacing:1.5, marginBottom:12 }}>✅ STRENGTHS</p>
          {report.strengths.map((s, i) => (
            <div key={i} style={{ display:"flex", gap:10, marginBottom:10, alignItems:"flex-start" }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background: C.success, marginTop:5, flexShrink:0 }} />
              <p style={{ fontSize:13, color: C.text, lineHeight:1.65 }}>{s}</p>
            </div>
          ))}
        </div>

        {/* Risks */}
        <div className="fadeUp" style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:18 }}>
          <p style={{ fontSize:10, fontWeight:700, color: C.danger, letterSpacing:1.5, marginBottom:12 }}>⚠️ RISKS TO WATCH</p>
          {report.risks.map((r, i) => (
            <div key={i} style={{ display:"flex", gap:10, marginBottom:10, alignItems:"flex-start" }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background: C.danger, marginTop:5, flexShrink:0 }} />
              <p style={{ fontSize:13, color: C.text, lineHeight:1.65 }}>{r}</p>
            </div>
          ))}
        </div>

        {/* Next Step */}
        <div className="fadeUp" style={{ background:`${C.accent}0d`, border:`1px solid ${C.accent}30`, borderRadius:16, padding:18 }}>
          <p style={{ fontSize:10, fontWeight:700, color: C.accent, letterSpacing:1.5, marginBottom:8 }}>🎯 RECOMMENDED NEXT STEP</p>
          <p style={{ fontSize:13, color: C.text, lineHeight:1.7 }}>{report.nextStep}</p>
        </div>

        {/* Investor fit */}
        <div className="fadeUp" style={{ background: C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:18 }}>
          <p style={{ fontSize:10, fontWeight:700, color: C.muted, letterSpacing:1.5, marginBottom:8 }}>🏦 POTENTIAL INVESTOR FIT</p>
          <p style={{ fontSize:13, color: C.info, fontWeight:600, marginBottom:4 }}>{report.investorFit}</p>
          <p style={{ fontSize:11, color: C.subtle }}>Based on sector and stage alignment</p>
        </div>

      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LEADERBOARD SCREEN
═══════════════════════════════════════════ */
function BoardScreen({ ideas, onOpen }) {
  const top5 = [...ideas]
    .sort((a, b) => b.votes !== a.votes ? b.votes - a.votes : b.report.overall - a.report.overall)
    .slice(0, 5);

  const medals     = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];
  const rankColors = [C.accent, "#b0bec5", "#cd7f32", C.muted, C.muted];

  if (!top5.length) return (
    <div style={{ textAlign:"center", padding:"56px 20px", color: C.muted }}>
      <p style={{ fontSize:48, marginBottom:14 }}>🏆</p>
      <p style={{ fontSize:16, fontWeight:700, color: C.text, marginBottom:6 }}>Leaderboard is empty</p>
      <p style={{ fontSize:13, lineHeight:1.6 }}>Submit ideas and vote to build the rankings!</p>
    </div>
  );

  return (
    <div style={{ padding:"18px" }}>
      <div style={{ textAlign:"center", marginBottom:22 }}>
        <p style={{ fontSize:40, marginBottom:6 }}>🏆</p>
        <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, letterSpacing:-0.5, marginBottom:4 }}>Leaderboard</h2>
        <p style={{ fontSize:12, color: C.muted }}>Ranked by votes · ties broken by AI score</p>
      </div>

      {/* Podium (only when 3+ ideas exist) */}
      {top5.length >= 3 && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:18, alignItems:"flex-end" }}>
          {[1, 0, 2].map(i => {
            const idea = top5[i];
            if (!idea) return <div key={i} />;
            const heights = [70, 92, 58];
            return (
              <div key={i} onClick={() => onOpen(idea.id)}
                style={{
                  background: i === 0 ? `${C.accent}12` : C.card,
                  border: `1px solid ${i === 0 ? C.accent + "44" : C.border}`,
                  borderRadius:12, padding:"10px 8px", textAlign:"center", cursor:"pointer",
                  height: heights[[1,0,2].indexOf(i)] + 40,
                  display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"flex-end",
                }}>
                <p style={{ fontSize: i === 0 ? 26 : 20, marginBottom:3 }}>{medals[i]}</p>
                <p style={{ fontSize:11, fontWeight:800, color: rankColors[i], overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", width:"90%" }}>{idea.name}</p>
                <p style={{ fontSize:10, color: C.muted }}>{idea.votes}v · {idea.report.overall}pt</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Full ranked list */}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {top5.map((idea, i) => {
          const cat = CATEGORIES.find(c => c.id === idea.category);
          return (
            <div key={idea.id} className="fadeUp" onClick={() => onOpen(idea.id)}
              style={{
                background: i === 0 ? `${C.accent}0d` : C.card,
                border: `1px solid ${i === 0 ? C.accent + "44" : C.border}`,
                borderRadius:14, padding:"14px 16px", cursor:"pointer",
                display:"flex", alignItems:"center", gap:14,
              }}>
              <span style={{ fontSize:22, flexShrink:0 }}>{medals[i]}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:3 }}>
                  <h3 style={{ fontSize:14, fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{idea.name}</h3>
                  {cat && <span style={{ fontSize:12, flexShrink:0 }}>{cat.icon}</span>}
                </div>
                <p style={{ fontSize:11, color: C.muted, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", fontStyle:"italic" }}>"{idea.tagline}"</p>
                <div style={{ marginTop:6, height:3, borderRadius:3, background: C.border, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${idea.report.overall}%`, background: idea.report.verdict.color, borderRadius:3 }} />
                </div>
              </div>
              <div style={{ textAlign:"right", flexShrink:0 }}>
                <p style={{ fontSize:18, fontWeight:800, color: rankColors[i], lineHeight:1 }}>{idea.votes}</p>
                <p style={{ fontSize:9, color: C.muted, marginBottom:4 }}>votes</p>
                <span style={{ fontSize:11, color: idea.report.verdict.color, fontWeight:700 }}>{idea.report.overall}</span>
              </div>
            </div>
          );
        })}
      </div>

      {ideas.length > 5 && (
        <p style={{ textAlign:"center", fontSize:12, color: C.subtle, marginTop:14 }}>
          +{ideas.length - 5} more ideas in Browse
        </p>
      )}
    </div>
  );
}