const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  createConciergeRequest,
  getMyConciergeRequests,
  getConciergeRequests,
  updateConciergeRequestStatus,
} = require("../controllers/conciergeController");

const router = express.Router();

router.post("/", protect, createConciergeRequest);
router.get("/mine", protect, getMyConciergeRequests);
router.get("/", protect, authorize("admin"), getConciergeRequests);
router.patch("/:id/status", protect, authorize("admin"), updateConciergeRequestStatus);

module.exports = router;
