const protect = require("../middleware/authMiddleware");
const optionalAuth = require("../middleware/optionalAuth");

const {
  createChapter,
  getChaptersByStory,
  getChapterById,
  updateChapter,
  deleteChapter,
} = require("../controllers/chapterController");
const router = require("express").Router();

router.post("/", protect, createChapter);
router.get("/story/:storyId", optionalAuth, getChaptersByStory);
router.get("/:chapterId", optionalAuth, getChapterById);
router.patch("/:chapterId", protect, updateChapter);
router.delete("/:chapterId", protect, deleteChapter);

module.exports = router;
