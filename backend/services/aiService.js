const axios = require("axios");

const AI_MODEL_URL = process.env.AI_MODEL_URL || "http://localhost:5000";

/**
 * Send symptoms to the Flask AI model and get disease predictions.
 * @param {string[]} symptoms
 * @returns {Promise<Array>}
 */
const getPredictionsFromAI = async (symptoms) => {
  try {
    const response = await axios.post(
      `${AI_MODEL_URL}/predict`,
      { symptoms },
      { timeout: 30000 }
    );

    if (response.data && response.data.predictions) {
      return response.data.predictions;
    }

    if (Array.isArray(response.data)) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.error("AI Service error:", error.message);
    throw new Error("Failed to get predictions from AI model. Make sure the Flask server is running on port 5000.");
  }
};

module.exports = { getPredictionsFromAI };
