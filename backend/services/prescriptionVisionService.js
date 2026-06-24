const axios = require("axios");

const AI_MODEL_URL = process.env.AI_MODEL_URL || "http://localhost:5000";

/**
 * Send a prescription image (base64) to Flask for vision analysis.
 * @param {Buffer} fileBuffer
 * @param {string} mimeType
 * @returns {Promise<Object>}
 */
const analyzeWithVision = async (fileBuffer, mimeType) => {
  try {
    const base64 = fileBuffer.toString("base64");
    const response = await axios.post(
      `${AI_MODEL_URL}/analyze-prescription`,
      { image: base64, mimeType },
      { timeout: 60000 }
    );
    return response.data;
  } catch (error) {
    console.error("Prescription vision service error:", error.message);
    throw new Error("Failed to analyze prescription. Make sure the Flask server is running.");
  }
};

module.exports = { analyzeWithVision };
