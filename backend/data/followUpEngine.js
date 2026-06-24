const followUpQuestions = require("./followUpQuestions");

/**
 * Get relevant follow-up questions based on reported symptoms.
 * @param {string[]} symptoms
 * @returns {Array}
 */
const getFollowUpQuestions = (symptoms) => {
  const questions = [];
  const seen      = new Set();

  symptoms.forEach((symptom) => {
    const key = symptom.toLowerCase().trim();

    // Direct match
    if (followUpQuestions[key]) {
      followUpQuestions[key].forEach((q) => {
        if (!seen.has(q.id)) {
          seen.add(q.id);
          questions.push(q);
        }
      });
    }

    // Partial match (e.g. "high fever" matches "fever")
    Object.keys(followUpQuestions).forEach((dbKey) => {
      if (key.includes(dbKey) || dbKey.includes(key)) {
        followUpQuestions[dbKey].forEach((q) => {
          if (!seen.has(q.id)) {
            seen.add(q.id);
            questions.push(q);
          }
        });
      }
    });
  });

  return questions.slice(0, 4); // max 4 questions
};

/**
 * Resolve follow-up answers into additional symptom strings.
 * @param {Array<{questionId: string, answer: string}>} followUpAnswers
 * @returns {string[]}
 */
const resolveFollowUpAnswers = (followUpAnswers) => {
  if (!Array.isArray(followUpAnswers)) return [];

  const extraSymptoms = [];

  followUpAnswers.forEach(({ questionId, answer }) => {
    if (!answer) return;

    const answerLower = answer.toLowerCase();

    // Map specific answers to extra symptom context
    if (questionId === "fever_temp" && answerLower.includes("high")) {
      extraSymptoms.push("high fever");
    }
    if (questionId === "chest_pain_type" && answerLower.includes("crushing")) {
      extraSymptoms.push("severe chest pain");
    }
    if (questionId === "breathe_trigger" && answerLower.includes("rest")) {
      extraSymptoms.push("shortness of breath at rest");
    }
    // Generic: add the answer itself as a symptom hint
    extraSymptoms.push(answer.toLowerCase());
  });

  return [...new Set(extraSymptoms)];
};

module.exports = { getFollowUpQuestions, resolveFollowUpAnswers };
