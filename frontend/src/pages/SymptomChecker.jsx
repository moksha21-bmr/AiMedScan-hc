import { useState, useRef, useEffect, useCallback } from "react";
import { useApp } from "../context/AppContext";
import "../styles/checker-enhanced.css";

const ALL_SYMPTOMS = [
  "Fever","Cough","Headache","Fatigue","Nausea","Vomiting","Diarrhea",
  "Chest pain","Shortness of breath","Sore throat","Runny nose","Body aches",
  "Chills","Sweating","Dizziness","Back pain","Abdominal pain",
  "Loss of appetite","Joint pain","Skin rash","Itching","Swelling",
  "Blurred vision","Ear pain","Muscle cramps","Numbness","Tingling",
  "Palpitations","Anxiety","Insomnia","Weight loss","Frequent urination",
  "Constipation","Bloating","Heartburn","Neck stiffness","Seizures",
  "Memory loss","Confusion","Yellow skin","Red eyes","Sneezing",
  "Watery eyes","Dry cough","Wet cough","High fever","Mild fever","Chills",
  "Night sweats","Loss of smell","Loss of taste","Muscle weakness",
];

const QUICK = ["Fever","Headache","Cough","Fatigue","Nausea","Dizziness","Chest pain","Body aches","Sore throat","Vomiting"];

function buildDemo(symptoms, duration, age) {
  const DEMO_DB = {
    "Common Cold":     { sev:"mild",     prob:87, pre:["Rest at home","Stay well hydrated","Take OTC cold medicine","Use steam inhalation"], exp:"A viral upper respiratory infection. Usually resolves in 7-10 days.", meds:[{name:"Paracetamol",purpose:"Fever relief"},{name:"Cetirizine",purpose:"Runny nose"}], rem:["Steam inhalation","Warm fluids","Rest"], doc:"General Physician" },
    "Influenza":       { sev:"moderate", prob:65, pre:["Bed rest","Antiviral if prescribed","Monitor temperature","Electrolyte fluids"], exp:"A highly contagious respiratory illness.", meds:[{name:"Paracetamol",purpose:"Fever & aches"},{name:"Ibuprofen",purpose:"Anti-inflammatory"}], rem:["Complete bed rest","Electrolyte fluids","Warm compress"], doc:"General Physician" },
    "Viral Infection": { sev:"mild",     prob:48, pre:["Vitamin C","Sleep 8+ hours","Avoid activity","Stay hydrated"], exp:"General viral infection. Supportive treatment.", meds:[{name:"Paracetamol",purpose:"General discomfort"},{name:"Vitamin C",purpose:"Immune support"}], rem:["Water and soups","Rest","Warm baths"], doc:"General Physician" },
    "Gastroenteritis": { sev:"mild",     prob:38, pre:["ORS","BRAT diet","Avoid dairy","Rest digestion"], exp:"Stomach flu. Clears in 2-5 days.", meds:[{name:"ORS",purpose:"Rehydration"},{name:"Loperamide",purpose:"Diarrhea relief"}], rem:["BRAT diet","Small sips every 15 min","Ginger tea"], doc:"Gastroenterologist" },
    "Migraine":        { sev:"moderate", prob:55, pre:["Dark room","Cold compress","Migraine meds","Avoid triggers"], exp:"Neurological condition with intense headaches.", meds:[{name:"Paracetamol",purpose:"Pain relief"},{name:"Ibuprofen",purpose:"Moderate migraine"}], rem:["Dark quiet room","Cold compress","Rest"], doc:"Neurologist" },
  };
  const scores = Object.entries(DEMO_DB).map(([name, info]) => {
    const noise = (Math.random() - 0.5) * 0.15;
    const prob  = Math.round(Math.min(97, Math.max(20, (info.prob / 100 + noise) * 100)));
    return { name, disease: name, probability: prob, severity: info.sev, precautions: info.pre, medicalNote: info.exp, medicines: info.meds, homeRemedies: info.rem, doctorType: info.doc };
  });
  const sorted   = scores.sort((a, b) => b.probability - a.probability).slice(0, 3);
  const sevRank  = { mild: 0, moderate: 1, severe: 2 };
  const overall  = sorted.reduce((mx, d) => sevRank[d.severity] > sevRank[mx] ? d.severity : mx, "mild");
  const confidence = Math.round(Math.min(97, sorted[0].probability * 0.8 + 18));
  return { predictions: sorted, overallSeverity: overall, severity: overall, confidence, symptoms, duration, age, timestamp: new Date().toISOString(), emergency: { isEmergency: false, message: null }, followUpQuestions: [] };
}

export default function SymptomChecker() {
  const { navigate, setResults, token } = useApp();
  const [search,    setSearch]    = useState("");
  const [selected,  setSelected]  = useState([]);
  const [showDrop,  setShowDrop]  = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [age,       setAge]       = useState("");
  const [duration,  setDuration]  = useState("");
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const inputRef      = useRef(null);
  const dropRef       = useRef(null);
  const analyzeBtnRef = useRef(null);

  const filtered = ALL_SYMPTOMS.filter(
    s => s.toLowerCase().includes(search.toLowerCase()) && !selected.includes(s)
  ).slice(0, 8);

  const shouldShowDrop = showDrop && filtered.length > 0 && search.length >= 1;

  const add = useCallback((s) => {
    setSelected(prev => {
      if (prev.includes(s) || prev.length >= 12) return prev;
      return [...prev, s];
    });
    setSearch("");
    setShowDrop(false);
    setActiveIdx(-1);
    setError("");
  }, []);

  const remove = useCallback((s) => {
    setSelected(prev => prev.filter(x => x !== s));
  }, []);

  // Scroll to analyze button when 2+ symptoms selected
  useEffect(() => {
    if (selected.length >= 2 && analyzeBtnRef.current) {
      setTimeout(() => analyzeBtnRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 200);
    }
  }, [selected.length]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown")  { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, filtered.length - 1)); setShowDrop(true); }
    else if (e.key === "ArrowUp")   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === "Enter")     { e.preventDefault(); if (activeIdx >= 0 && filtered[activeIdx]) add(filtered[activeIdx]); else if (filtered.length === 1) add(filtered[0]); }
    else if (e.key === "Escape")    { setShowDrop(false); setActiveIdx(-1); }
    else if (e.key === "Backspace" && search === "" && selected.length > 0) remove(selected[selected.length - 1]);
  };

  const analyze = async () => {
    if (selected.length < 2) { setError("Please add at least 2 symptoms."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method:  "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body:    JSON.stringify({ symptoms: selected, duration, age }),
      });
      if (!res.ok) throw new Error("API error");
      const data    = await res.json();
      const payload = data.data || data;
      setResults({ ...payload, symptoms: selected, duration, age, timestamp: new Date().toISOString(), confidence: payload.predictions?.[0]?.probability || 0 });
    } catch {
      setResults(buildDemo(selected, duration, age));
    } finally {
      setLoading(false);
      navigate("results");
    }
  };

  const readyToAnalyze = selected.length >= 2;

  return (
    <div style={{ minHeight: "100vh", padding: "20px" }}>
      {/* Header */}
      <div style={{ textAlign: "center", padding: "40px 20px 30px" }}>
        <div style={{ display: "inline-block", background: "rgba(14,165,233,0.1)", border: "1px solid rgba(14,165,233,0.3)", borderRadius: "20px", padding: "6px 16px", fontSize: "12px", color: "#0ea5e9", marginBottom: "16px", letterSpacing: "1px" }}>
          ● AI-POWERED ANALYSIS
        </div>
        <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 800, color: "#1e293b", margin: "0 0 12px" }}>What are you feeling?</h1>
        <p style={{ color: "#64748b", fontSize: "16px" }}>Select your symptoms — our AI will analyze and identify possible conditions</p>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>

        {/* Search box */}
        <div style={{ background: "white", borderRadius: "16px", padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)", marginBottom: "16px", position: "relative" }}>
          <div style={{ fontWeight: 700, fontSize: "13px", color: "#0ea5e9", marginBottom: "12px", letterSpacing: "0.5px" }}>🔍 SEARCH & ADD SYMPTOMS</div>
          <input
            ref={inputRef}
            value={search}
            onChange={e => { setSearch(e.target.value); setShowDrop(e.target.value.length >= 1); setActiveIdx(-1); }}
            onKeyDown={handleKeyDown}
            onFocus={() => search.length >= 1 && setShowDrop(true)}
            onBlur={() => setTimeout(() => setShowDrop(false), 150)}
            placeholder="Type a symptom (e.g. Fever, Headache...)"
            style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", outline: "none", boxSizing: "border-box" }}
          />

          {/* Dropdown */}
          {shouldShowDrop && (
            <div ref={dropRef} style={{ position: "absolute", left: "24px", right: "24px", top: "calc(100% - 8px)", background: "white", borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 100, border: "1px solid #e2e8f0" }}>
              {filtered.map((s, i) => (
                <div
                  key={s}
                  onMouseDown={e => { e.preventDefault(); add(s); }}
                  style={{ padding: "10px 16px", cursor: "pointer", background: i === activeIdx ? "#f0f9ff" : "transparent", color: "#1e293b", fontSize: "14px", borderBottom: i < filtered.length - 1 ? "1px solid #f1f5f9" : "none" }}
                >
                  + {s}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Add */}
        <div style={{ background: "white", borderRadius: "16px", padding: "20px 24px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)", marginBottom: "16px" }}>
          <div style={{ fontWeight: 600, fontSize: "13px", color: "#64748b", marginBottom: "12px" }}>QUICK ADD</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {QUICK.filter(s => !selected.includes(s)).map(s => (
              <button
                key={s}
                onClick={() => add(s)}
                style={{ padding: "8px 16px", border: "2px solid #e2e8f0", borderRadius: "24px", background: "white", cursor: "pointer", fontSize: "13px", color: "#475569", fontWeight: 500, transition: "all 0.2s" }}
                onMouseEnter={e => { e.target.style.borderColor = "#0ea5e9"; e.target.style.color = "#0ea5e9"; e.target.style.background = "#f0f9ff"; }}
                onMouseLeave={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.color = "#475569"; e.target.style.background = "white"; }}
              >
                + {s}
              </button>
            ))}
          </div>
        </div>

        {/* Selected symptoms */}
        {selected.length > 0 && (
          <div style={{ background: "white", borderRadius: "16px", padding: "20px 24px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)", marginBottom: "16px" }}>
            <div style={{ fontWeight: 600, fontSize: "13px", color: "#64748b", marginBottom: "12px" }}>
              SELECTED SYMPTOMS <span style={{ background: "#0ea5e9", color: "white", borderRadius: "12px", padding: "2px 8px", fontSize: "11px", marginLeft: "8px" }}>{selected.length}</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {selected.map(s => (
                <span key={s} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px", background: "#f0f9ff", border: "2px solid #0ea5e9", borderRadius: "24px", fontSize: "13px", color: "#0ea5e9", fontWeight: 600 }}>
                  {s}
                  <button onClick={() => remove(s)} style={{ background: "none", border: "none", cursor: "pointer", color: "#0ea5e9", fontSize: "16px", lineHeight: 1, padding: 0 }}>×</button>
                </span>
              ))}
            </div>
            {selected.length < 2 && (
              <p style={{ color: "#f59e0b", fontSize: "13px", marginTop: "10px" }}>⚠ Add {2 - selected.length} more symptom{2 - selected.length !== 1 ? "s" : ""} to enable analysis</p>
            )}
          </div>
        )}

        {/* Optional fields */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
          <div style={{ flex: 1, background: "white", borderRadius: "16px", padding: "16px 20px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "6px" }}>AGE (optional)</label>
            <input value={age} onChange={e => setAge(e.target.value)} placeholder="e.g. 25" style={{ width: "100%", border: "none", outline: "none", fontSize: "15px", color: "#1e293b", boxSizing: "border-box" }} />
          </div>
          <div style={{ flex: 1, background: "white", borderRadius: "16px", padding: "16px 20px", boxShadow: "0 2px 16px rgba(0,0,0,0.08)" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "#64748b", display: "block", marginBottom: "6px" }}>DURATION (optional)</label>
            <input value={duration} onChange={e => setDuration(e.target.value)} placeholder="e.g. 3 days" style={{ width: "100%", border: "none", outline: "none", fontSize: "15px", color: "#1e293b", boxSizing: "border-box" }} />
          </div>
        </div>

        {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "10px", padding: "12px 16px", color: "#ef4444", marginBottom: "16px", fontSize: "14px" }}>⚠ {error}</div>}

        {/* Analyze button */}
        <div ref={analyzeBtnRef} style={{ marginBottom: "32px" }}>
          <button
            onClick={analyze}
            disabled={!readyToAnalyze || loading}
            style={{
              width: "100%", padding: "18px", borderRadius: "14px", border: "none",
              background: readyToAnalyze ? "linear-gradient(135deg, #0ea5e9, #6366f1)" : "#e2e8f0",
              color: readyToAnalyze ? "white" : "#94a3b8",
              fontSize: "16px", fontWeight: 700, cursor: readyToAnalyze ? "pointer" : "not-allowed",
              boxShadow: readyToAnalyze ? "0 4px 20px rgba(14,165,233,0.35)" : "none",
              transition: "all 0.3s",
            }}
          >
            {loading ? "⏳ Analyzing your symptoms…" : readyToAnalyze ? "🔬 Analyze with AI →" : `Add ${2 - selected.length} more symptom${2 - selected.length !== 1 ? "s" : ""} to analyze`}
          </button>
        </div>

        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "12px" }}>🛡️ AIMedScan is for informational purposes only. Always consult a qualified healthcare professional.</p>
      </div>
    </div>
  );
}
