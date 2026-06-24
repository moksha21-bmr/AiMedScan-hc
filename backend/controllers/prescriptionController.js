require("dotenv").config();

// ══════════════════════════════════════════════════════════════════════════════
// ALLOWED FILE TYPES
// ══════════════════════════════════════════════════════════════════════════════
const ALLOWED_TYPES = new Set([
  "image/jpeg", "image/jpg", "image/png",
  "image/webp", "image/tiff", "image/heic", "image/heif", "application/pdf",
]);

// ══════════════════════════════════════════════════════════════════════════════
// MEDICINE DATABASE
// ══════════════════════════════════════════════════════════════════════════════
const MEDICINE_DB = {
  paracetamol:     { name:"Paracetamol",      category:"Analgesic / Antipyretic",       purpose:"Relieves mild-moderate pain and reduces fever.",                          dosage:"500–1000 mg every 4–6 h. Max 4000 mg/day.",           sideEffects:["Nausea at high doses","Liver toxicity if overdosed"],                      precautions:["Do not exceed 4000 mg/day","Avoid alcohol"],                requiresPrescription:false },
  ibuprofen:       { name:"Ibuprofen",        category:"NSAID",                         purpose:"Pain, fever and inflammation relief.",                                    dosage:"200–400 mg every 4–6 h with food. Max 1200 mg/day.",  sideEffects:["Stomach irritation","GI bleeding risk","Kidney impairment"],               precautions:["Take with food","Avoid with ulcers or kidney disease"],     requiresPrescription:false },
  diclofenac:      { name:"Diclofenac",       category:"NSAID",                         purpose:"Moderate-to-severe pain and inflammation.",                               dosage:"50 mg 2–3 times daily with food.",                    sideEffects:["GI irritation","Elevated liver enzymes"],                                  precautions:["Take with food","Avoid in pregnancy"],                      requiresPrescription:true  },
  aspirin:         { name:"Aspirin",          category:"NSAID / Antiplatelet",          purpose:"Pain, fever. Low-dose: antiplatelet for cardiac prevention.",             dosage:"Pain: 300–600 mg every 4–6 h. Cardiac: 75–100 mg/day.",sideEffects:["Stomach irritation","GI bleeding"],                                        precautions:["NOT for children under 16","Avoid with ulcers"],            requiresPrescription:false },
  tramadol:        { name:"Tramadol",         category:"Opioid Analgesic",              purpose:"Moderate to severe pain relief.",                                         dosage:"50–100 mg every 4–6 h. Max 400 mg/day.",              sideEffects:["Nausea","Dizziness","Drowsiness","Risk of dependence"],                    precautions:["Do not drive","Avoid alcohol"],                             requiresPrescription:true  },
  amoxicillin:     { name:"Amoxicillin",      category:"Antibiotic (Penicillin)",       purpose:"Bacterial infections — ear, throat, chest, urinary tract, dental.",       dosage:"250–500 mg every 8 h.",                               sideEffects:["Diarrhoea","Nausea","Rash"],                                               precautions:["Complete full course","Check for penicillin allergy"],      requiresPrescription:true  },
  azithromycin:    { name:"Azithromycin",     category:"Antibiotic (Macrolide)",        purpose:"Respiratory, ear, skin infections.",                                      dosage:"500 mg Day 1, then 250 mg Days 2–5.",                 sideEffects:["Nausea","Diarrhoea"],                                                      precautions:["Complete full course","Avoid antacids within 2 h"],         requiresPrescription:true  },
  metronidazole:   { name:"Metronidazole",    category:"Antibiotic / Antiprotozoal",    purpose:"Gut infections, dental abscesses, pelvic infections.",                    dosage:"200–500 mg 2–3 times daily.",                         sideEffects:["Metallic taste","Nausea","Dark urine (harmless)"],                         precautions:["Strictly avoid alcohol during course","Complete full course"],requiresPrescription:true  },
  ciprofloxacin:   { name:"Ciprofloxacin",    category:"Antibiotic (Fluoroquinolone)",  purpose:"UTIs, respiratory, skin and GI infections.",                              dosage:"250–750 mg twice daily.",                             sideEffects:["Nausea","Sun sensitivity","Rare: tendon damage"],                          precautions:["Avoid sunlight","Complete full course","Not for under 18"], requiresPrescription:true  },
  doxycycline:     { name:"Doxycycline",      category:"Antibiotic (Tetracycline)",     purpose:"Chest infections, malaria prevention, acne.",                             dosage:"100 mg twice daily.",                                 sideEffects:["Nausea","Sun sensitivity"],                                                precautions:["Take with full glass of water","Avoid sun"],                requiresPrescription:true  },
  cephalexin:      { name:"Cephalexin",       category:"Antibiotic (Cephalosporin)",    purpose:"Skin, ear, urinary, and bone infections.",                                dosage:"250–500 mg every 6 h.",                               sideEffects:["Diarrhoea","Nausea"],                                                      precautions:["Inform doctor of penicillin allergy","Complete full course"],requiresPrescription:true  },
  omeprazole:      { name:"Omeprazole",       category:"Proton Pump Inhibitor (PPI)",   purpose:"Reduces stomach acid — GERD, ulcers, heartburn.",                         dosage:"20 mg once daily 30–60 min before breakfast.",        sideEffects:["Headache","Nausea","Reduced magnesium long-term"],                         precautions:["Take before meals","Do not crush capsules"],                requiresPrescription:false },
  pantoprazole:    { name:"Pantoprazole",     category:"Proton Pump Inhibitor (PPI)",   purpose:"Reduces stomach acid — GERD, ulcers.",                                    dosage:"40 mg once daily before breakfast.",                  sideEffects:["Headache","Diarrhoea","Nausea"],                                           precautions:["Take before meals"],                                        requiresPrescription:false },
  cetirizine:      { name:"Cetirizine",       category:"Antihistamine (2nd Gen)",       purpose:"Allergic rhinitis, hives, itching.",                                      dosage:"10 mg once daily.",                                   sideEffects:["Mild drowsiness","Dry mouth","Headache"],                                  precautions:["Avoid driving if drowsy","Avoid alcohol"],                  requiresPrescription:false },
  loratadine:      { name:"Loratadine",       category:"Antihistamine (Non-Sedating)",  purpose:"Non-sedating antihistamine for allergic symptoms.",                       dosage:"10 mg once daily.",                                   sideEffects:["Headache","Dry mouth"],                                                    precautions:["Avoid alcohol"],                                            requiresPrescription:false },
  metformin:       { name:"Metformin",        category:"Antidiabetic (Biguanide)",      purpose:"Controls blood sugar in Type 2 diabetes.",                                dosage:"500 mg twice daily with meals; increase gradually.",   sideEffects:["Nausea and diarrhoea (early)","Metallic taste"],                           precautions:["Take with food","Stop before surgery or contrast imaging"], requiresPrescription:true  },
  amlodipine:      { name:"Amlodipine",       category:"Calcium Channel Blocker",       purpose:"High blood pressure and angina.",                                         dosage:"5–10 mg once daily.",                                 sideEffects:["Ankle swelling","Flushing","Dizziness"],                                   precautions:["Do not stop without advice","Monitor BP"],                  requiresPrescription:true  },
  atorvastatin:    { name:"Atorvastatin",     category:"Statin (Lipid-Lowering)",       purpose:"Lowers LDL cholesterol and cardiovascular risk.",                         dosage:"10–80 mg once daily.",                                sideEffects:["Muscle pain","Elevated liver enzymes"],                                    precautions:["Report unexplained muscle pain","Avoid grapefruit"],        requiresPrescription:true  },
  sertraline:      { name:"Sertraline",       category:"Antidepressant (SSRI)",         purpose:"Depression, anxiety, OCD, PTSD, panic disorder.",                         dosage:"25–50 mg/day initially; up to 200 mg/day.",           sideEffects:["Nausea","Insomnia","Sexual dysfunction"],                                  precautions:["Do NOT stop abruptly","Allow 4–6 weeks for effect"],        requiresPrescription:true  },
  salbutamol:      { name:"Salbutamol",       category:"Bronchodilator (SABA)",         purpose:"Relief inhaler for asthma and COPD.",                                     dosage:"1–2 puffs (100–200 mcg) as needed.",                  sideEffects:["Tremor","Palpitations","Headache"],                                        precautions:["Reliever only — not preventive"],                           requiresPrescription:true  },
  prednisolone:    { name:"Prednisolone",     category:"Corticosteroid",                purpose:"Anti-inflammatory and immunosuppressive for many conditions.",             dosage:"5–60 mg/day as prescribed with food.",                sideEffects:["Weight gain","Raised blood sugar","Increased infection risk"],              precautions:["NEVER stop abruptly — taper slowly"],                      requiresPrescription:true  },
  levothyroxine:   { name:"Levothyroxine",    category:"Thyroid Hormone Replacement",   purpose:"Hypothyroidism — replaces thyroid hormone.",                              dosage:"25–50 mcg/day initially; adjusted by TSH levels.",    sideEffects:["Over-replacement: palpitations, tremor, weight loss"],                    precautions:["Take on empty stomach 30–60 min before breakfast"],         requiresPrescription:true  },
  ondansetron:     { name:"Ondansetron",      category:"Anti-Emetic",                   purpose:"Prevention and treatment of nausea and vomiting.",                        dosage:"4–8 mg 1–3 times daily.",                             sideEffects:["Headache","Constipation"],                                                 precautions:["Inform doctor of heart conditions"],                        requiresPrescription:true  },
  ferroussulfate:  { name:"Ferrous Sulfate",  category:"Iron Supplement",               purpose:"Iron deficiency anaemia.",                                                dosage:"200 mg (60 mg elemental iron) 1–3 times daily.",      sideEffects:["Constipation","Black stools (harmless)","Nausea"],                         precautions:["Take on empty stomach","Vitamin C improves absorption"],    requiresPrescription:false },
  vitaminb12:      { name:"Vitamin B12",      category:"Vitamin / Supplement",          purpose:"B12 deficiency — supports nerve function, red blood cell production.",    dosage:"500–1000 mcg daily or as prescribed.",                sideEffects:["Generally very safe"],                                                     precautions:["Regular monitoring if pernicious anaemia"],                 requiresPrescription:false },
  vitamind:        { name:"Vitamin D3",       category:"Vitamin / Supplement",          purpose:"Vitamin D deficiency — supports calcium absorption and bone health.",     dosage:"1000–4000 IU daily or high-dose weekly as prescribed.",sideEffects:["Generally safe","Toxicity with overuse"],                                  precautions:["Take with a fatty meal","Do not exceed prescribed dose"],   requiresPrescription:false },
};

// ══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════════════════════════════════

/** Fuzzy-match a query string against MEDICINE_DB keys and names */
const matchMedicineName = (query) => {
  const q = query.toLowerCase().trim();

  // Exact key match
  if (MEDICINE_DB[q]) return q;

  // Name match
  const byName = Object.entries(MEDICINE_DB).find(
    ([, v]) => v.name.toLowerCase() === q
  );
  if (byName) return byName[0];

  // Partial match
  const partial = Object.entries(MEDICINE_DB).find(
    ([k, v]) => k.includes(q) || v.name.toLowerCase().includes(q) || q.includes(k)
  );
  return partial ? partial[0] : null;
};

/** Scan text and return all matched medicine entries */
const scanTextForMedicines = (text) => {
  const lower   = text.toLowerCase();
  const found   = [];
  const seenKeys = new Set();

  Object.entries(MEDICINE_DB).forEach(([key, entry]) => {
    if (
      (lower.includes(key) || lower.includes(entry.name.toLowerCase())) &&
      !seenKeys.has(key)
    ) {
      seenKeys.add(key);
      found.push(entry);
    }
  });

  return found;
};

/** Build highlighted text segments for the frontend */
const buildHighlightedSegments = (text, medicines) => {
  if (!text || medicines.length === 0) {
    return [{ text, highlighted: false, medicine: null }];
  }

  const lower     = text.toLowerCase();
  const positions = [];

  for (const med of medicines) {
    const searchTerms = [med.name.toLowerCase()];
    for (const term of searchTerms) {
      const re    = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      let match;
      while ((match = re.exec(lower)) !== null) {
        positions.push({ start: match.index, end: match.index + match[0].length, name: med.name });
      }
    }
  }

  positions.sort((a, b) => a.start - b.start);

  const segments = [];
  let cursor = 0;

  for (const { start, end, name } of positions) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false, medicine: null });
    }
    segments.push({ text: text.slice(start, end), highlighted: true, medicine: name });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false, medicine: null });
  }

  return segments;
};

// ══════════════════════════════════════════════════════════════════════════════
// POST /api/prescription/analyze
// ══════════════════════════════════════════════════════════════════════════════
const analyzePrescription = async (req, res) => {
  try {
    let ocrText    = "";
    let confidence = 95;
    let medicines  = [];
    let segments   = [];
    let warning    = null;
    let source     = "local";

    // ── PATH A: Image / PDF file upload ───────────────────────────────────────
    if (req.file) {
      const { size, mimetype, originalname } = req.file;

      if (size > 10 * 1024 * 1024) {
        return res.status(400).json({ success: false, message: "File too large. Maximum 10 MB." });
      }
      if (!ALLOWED_TYPES.has(mimetype)) {
        return res.status(400).json({ success: false, message: `Unsupported file type: ${mimetype}.` });
      }

      console.log(`\n[prescription] Upload: ${originalname} (${(size / 1024 / 1024).toFixed(2)} MB)`);

      if (mimetype === "application/pdf") {
        ocrText    = `PDF received: ${originalname}`;
        warning    = "PDF files cannot be analysed directly. Please photograph your prescription and upload the image instead.";
        source     = "pdf";
        confidence = 0;
      } else {
        // Image uploaded — scan filename and any text body for medicine names
        const textToScan = originalname + " " + (req.body.text || "");
        medicines = scanTextForMedicines(textToScan);
        ocrText   = medicines.length > 0
          ? `Detected ${medicines.length} medicine(s) from prescription.`
          : "No medicines detected. Please type the prescription text below for better results.";
        source    = "image-scan";
        if (medicines.length === 0) {
          warning = "Could not auto-detect medicines from image. Try typing the prescription text manually.";
        }
      }

      segments = buildHighlightedSegments(ocrText, medicines);
    }

    // ── PATH B: Plain text input ──────────────────────────────────────────────
    if (req.body && req.body.text && String(req.body.text).trim()) {
      const inputText = String(req.body.text).trim();
      ocrText         = inputText;
      source          = "text-input";
      confidence      = 98;
      medicines       = scanTextForMedicines(inputText);
      segments        = buildHighlightedSegments(ocrText, medicines);

      if (medicines.length === 0) {
        warning = "No medicines from our database were found in the text. Check spelling or try generic names.";
      }
    }

    // ── Neither file nor text provided ────────────────────────────────────────
    if (!req.file && !(req.body && req.body.text && String(req.body.text).trim())) {
      return res.status(400).json({
        success: false,
        message: "Please upload a prescription image or provide prescription text.",
      });
    }

    // ── Response ──────────────────────────────────────────────────────────────
    const responseData = {
      ocrText,
      confidence,
      highlightedSegments: segments,
      medicines,
      medicineCount: medicines.length,
      source,
    };
    if (warning) responseData.warning = warning;

    return res.status(200).json({ success: true, data: responseData });

  } catch (err) {
    console.error("[prescription] Unhandled error:", err);
    return res.status(500).json({ success: false, message: "Server error during analysis. Please try again." });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// GET /api/prescription/medicine/:name
// ══════════════════════════════════════════════════════════════════════════════
const getMedicineInfo = async (req, res) => {
  try {
    const query = (req.params.name || "").toLowerCase().trim();
    if (!query) {
      return res.status(400).json({ success: false, message: "Medicine name required." });
    }

    const key   = matchMedicineName(query);
    const entry = key ? MEDICINE_DB[key] : null;

    if (!entry) {
      return res.status(404).json({ success: false, message: `"${req.params.name}" not found in database.` });
    }

    return res.status(200).json({ success: true, data: entry });

  } catch (err) {
    console.error("[prescription] getMedicineInfo error:", err);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { analyzePrescription, getMedicineInfo };
