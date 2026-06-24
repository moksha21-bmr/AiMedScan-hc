const express = require("express");
const router  = express.Router();
const { predict, getFollowUp } = require("../controllers/predictionController");
const { protect } = require("../middleware/authMiddleware");

router.post("/",        protect, predict);
router.post("/followup", protect, getFollowUp);

module.exports = router;
