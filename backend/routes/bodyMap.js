const express = require("express");
const router  = express.Router();

// Returns body regions mapped to common symptoms
const bodyMapData = {
  head:      ["headache", "dizziness", "migraine", "blurred vision", "ear pain", "sore throat"],
  chest:     ["chest pain", "shortness of breath", "cough", "palpitations", "wheezing"],
  abdomen:   ["abdominal pain", "nausea", "vomiting", "diarrhea", "bloating", "constipation"],
  back:      ["back pain", "lower back pain", "muscle spasm"],
  arms:      ["arm pain", "joint pain", "swelling", "numbness in arms", "weakness"],
  legs:      ["leg pain", "knee pain", "swelling in legs", "numbness in legs", "cramps"],
  skin:      ["rash", "itching", "redness", "hives", "skin discoloration"],
  general:   ["fever", "fatigue", "chills", "weight loss", "night sweats", "loss of appetite"],
};

router.get("/", (_req, res) => {
  res.status(200).json({ success: true, data: bodyMapData });
});

module.exports = router;
