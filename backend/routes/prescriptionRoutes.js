const express = require("express");
const router  = express.Router();
const multer  = require("multer");
const { analyzePrescription, getMedicineInfo } = require("../controllers/prescriptionController");
const { protect } = require("../middleware/authMiddleware");

const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 20 * 1024 * 1024 },
});

router.post("/analyze",          protect, upload.single("file"), analyzePrescription);
router.get("/medicine/:name",    protect, getMedicineInfo);

module.exports = router;
