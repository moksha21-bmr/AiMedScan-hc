const SymptomHistory    = require("../models/SymptomHistory");
const PredictionHistory = require("../models/PredictionHistory");

// @desc    Get paginated symptom history for logged-in user
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const page   = parseInt(req.query.page  || "1",  10);
    const limit  = parseInt(req.query.limit || "20", 10);
    const offset = (page - 1) * limit;

    const { count: total, rows: records } = await SymptomHistory.findAndCountAll({
      where:  { userId },
      order:  [["createdAt", "DESC"]],
      offset,
      limit,
    });

    const history = records.map((entry) => {
      const top = (entry.predictedDiseases || [])[0];
      return {
        id:                entry.id,
        symptoms:          entry.symptoms || [],
        predictedDiseases: entry.predictedDiseases || [],
        severity:          entry.severity || null,
        createdAt:         entry.createdAt,
        timestamp:         entry.createdAt,
        overallSeverity:   entry.severity || "mild",
        confidence:        top ? Math.round(top.probability * 100) : 0,
        predictions:       (entry.predictedDiseases || []).map((d) => ({
          name:        d.disease,
          probability: Math.round(d.probability * 100),
          severity:    entry.severity || "mild",
        })),
      };
    });

    res.status(200).json({
      success: true,
      data: {
        history,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("History fetch error:", error);
    res.status(500).json({ success: false, message: "Server error fetching history." });
  }
};

// @desc    Get single prediction record by id
// @route   GET /api/history/:id
// @access  Private
const getHistoryById = async (req, res) => {
  try {
    const entry = await PredictionHistory.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!entry) {
      return res.status(404).json({ success: false, message: "Not found." });
    }

    res.status(200).json({ success: true, data: entry });
  } catch (error) {
    console.error("History by id error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// @desc    Delete a history record
// @route   DELETE /api/history/:id
// @access  Private
const deleteHistory = async (req, res) => {
  try {
    await Promise.all([
      PredictionHistory.destroy({ where: { id: req.params.id, userId: req.user.id } }),
      SymptomHistory.destroy({    where: { id: req.params.id, userId: req.user.id } }),
    ]);

    res.status(200).json({ success: true, message: "Deleted." });
  } catch (error) {
    console.error("Delete history error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

module.exports = { getHistory, getHistoryById, deleteHistory };
