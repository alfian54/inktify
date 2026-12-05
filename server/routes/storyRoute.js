const protect = require("../middleware/authMiddleware");
const router = require("express").Router();
const optionalAuth = require("../middleware/optionalAuth");

const {
  createStory,
  getMyStories,
  getStories,
  getStoryBySlug,
  updateStory,
  deleteStory,
} = require("../controllers/storyController");

router.post("/", protect, createStory);
router.get("/", getStories);
router.get("/mine", protect, getMyStories);
router.get("/:slug", optionalAuth, getStoryBySlug);
router.patch("/:slug", protect, updateStory);
router.delete("/:slug", protect, deleteStory);

module.exports = router;
