const { getPredictionsFromAI }  = require("../services/aiService");
const PredictionHistory         = require("../models/PredictionHistory");
const SymptomHistory            = require("../models/SymptomHistory");
const {
  classifySeverity,
  generatePrecautions,
  generateRecommendations,
  enrichPredictions,
} = require("../utils/helpers");
const { attachMedicalKnowledge, detectEmergency }   = require("../data/medicalKnowledge");
const { getFollowUpQuestions, resolveFollowUpAnswers } = require("../data/followUpEngine");

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/predict
// Body: { symptoms: string[], severity?, duration?, age?, followUpAnswers? }
// ─────────────────────────────────────────────────────────────────────────────
const predict = async (req, res) => {
  try {
    const { symptoms, severity: inputSeverity, duration, age, followUpAnswers } = req.body;

    if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ success: false, message: "Please provide at least one symptom." });
    }

    const sanitizedSymptoms = symptoms
      .map((s) => String(s).trim().toLowerCase())
      .filter(Boolean);

    if (sanitizedSymptoms.length === 0) {
      return res.status(400).json({ success: false, message: "Symptoms cannot be empty." });
    }

    // ── Resolve follow-up answers into additional symptoms ──────────────────
    const resolvedExtra   = followUpAnswers ? resolveFollowUpAnswers(followUpAnswers) : [];
    const allSymptoms     = [...new Set([...sanitizedSymptoms, ...resolvedExtra])];

    // ── Classify overall severity ───────────────────────────────────────────
    const severity = classifySeverity(allSymptoms, inputSeverity);

    // ── Emergency detection ─────────────────────────────────────────────────
    const emergency = detectEmergency(allSymptoms);

    // ── Call Flask AI model ─────────────────────────────────────────────────
    const rawPredictions = await getPredictionsFromAI(allSymptoms);

    // ── Enrich predictions ──────────────────────────────────────────────────
    const enrichedPredictions = enrichPredictions(rawPredictions, severity);

    // ── Attach medical knowledge (medicines + remedies + doctor) ────────────
    const patientAge       = age ? parseInt(age, 10) : null;
    const finalPredictions = attachMedicalKnowledge(enrichedPredictions, patientAge);

    // ── Standard precautions & recommendations ──────────────────────────────
    const precautions     = generatePrecautions(severity);
    const recommendations = generateRecommendations(severity);

    // ── Generate follow-up questions for NEXT iteration ────────────────────
    const followUpQuestions = getFollowUpQuestions(sanitizedSymptoms);

    // ── Persist to DB (PostgreSQL via Sequelize) ────────────────────────────
    const historyEntry = await PredictionHistory.create({
      userId:          req.user.id,       // integer PK, not _id
      symptoms:        sanitizedSymptoms,
      duration:        duration || "",
      severity,
      predictions:     finalPredictions,
      precautions,
      recommendations,
      timestamp:       new Date(),
    });

    const predictedDiseases = finalPredictions.map((p) => ({
      disease:     p.disease || p.name || "Unknown",
      probability: p.probability > 1
        ? parseFloat((p.probability / 100).toFixed(4))
        : parseFloat(p.probability.toFixed(4)),
    }));

    await SymptomHistory.create({
      userId:            req.user.id,
      symptoms:          sanitizedSymptoms,
      predictedDiseases,
      severity,
    });

    console.log(
      `[predict] ✅ user=${req.user.id} | symptoms=${sanitizedSymptoms.join(", ")} | severity=${severity} | top2=${finalPredictions.map((p) => p.disease).join(", ")}`
    );

    // ── Response ────────────────────────────────────────────────────────────
    res.status(200).json({
      success: true,
      data: {
        id:               historyEntry.id,
        predictions:      finalPredictions,
        severity,
        precautions,
        recommendations,
        emergency,
        followUpQuestions,
        timestamp:        historyEntry.timestamp,
      },
    });
  } catch (error) {
    console.error("Prediction error:", error);
    res.status(500).json({ success: false, message: "Server error during prediction. Please try again." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/predict/followup
// Body: { symptoms, followUpAnswers: [{ questionId, answer }] }
// ─────────────────────────────────────────────────────────────────────────────
const getFollowUp = async (req, res) => {
  try {
    const { symptoms, followUpAnswers } = req.body;

    if (!symptoms || !Array.isArray(symptoms)) {
      return res.status(400).json({ success: false, message: "Please provide symptoms." });
    }

    const sanitized = symptoms.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
    let questions   = getFollowUpQuestions(sanitized);

    if (followUpAnswers && followUpAnswers.length > 0) {
      const resolved  = resolveFollowUpAnswers(followUpAnswers);
      const combined  = [...new Set([...sanitized, ...resolved])];
      questions        = getFollowUpQuestions(combined);
    }

    questions = questions.slice(0, 4);

    res.status(200).json({ success: true, data: { followUpQuestions: questions } });
  } catch (error) {
    console.error("FollowUp error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { predict, getFollowUp };
