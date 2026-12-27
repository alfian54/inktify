const Chapter = require("../models/Chapter");
const Story = require("../models/Story");
const sanitizeContent = require("../utils/sanitizeContent");

const createChapter = async (req, res) => {
  try {
    const { storyId, title, content, status } = req.body;

    const story = await Story.findById(storyId);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }
    if (story.authorId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    const last = await Chapter.findOne({ storyId })
      .sort("-order")
      .select("order");
    const order = (last?.order ?? 0) + 1;
    const chapter = new Chapter({
      storyId,
      title,
      content: sanitizeContent(content),
      order: order,
      status,
    });
    await chapter.save();
    res.status(201).json(chapter);
  } catch (error) {
    console.error("createChapter error:", error);
    res.status(400).json({ message: error.message });
  }
};

const getChaptersByStory = async (req, res) => {
  try {
    const { storyId } = req.params;
    const story = await Story.findById(storyId);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }
    // not populated here, so authorId is the id itself
    const isOwner = req.user && story.authorId.toString() === req.user.id;
    if (story.status === "draft" && !isOwner) {
      return res.status(404).json({ message: "Story not found" });
    }

    const filter = isOwner ? { storyId } : { storyId, status: "published" };
    const chapters = await Chapter.find(filter)
      .select("-content")
      .sort("order");
    res.status(200).json(chapters);
  } catch (error) {
    console.error("getChaptersByStory error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getChapterById = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: "Chapter not found" });
    }
    const story = await Story.findById(chapter.storyId);
    const isOwner =
      req.user && story && story.authorId.toString() === req.user.id;

    // the public sees only published chapters of non-draft stories
    if (
      !isOwner &&
      (chapter.status !== "published" || !story || story.status === "draft")
    ) {
      return res.status(404).json({ message: "Chapter not found" });
    }

    res.status(200).json(chapter);
  } catch (error) {
    console.error("getChapterById error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateChapter = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { title, content, status } = req.body;
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: "Chapter not found" });
    }
    const story = await Story.findById(chapter.storyId);
    if (!story || story.authorId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    chapter.title = title ?? chapter.title;
    if (content !== undefined) {
      chapter.content = sanitizeContent(content);
    }
    if (status === "published" && chapter.status !== "published") {
      chapter.publishedAt = new Date();
    }
    chapter.status = status ?? chapter.status;
    await chapter.save();
    res.status(200).json(chapter);
  } catch (error) {
    console.error("updateChapter error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteChapter = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const chapter = await Chapter.findById(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: "Chapter not found" });
    }
    const story = await Story.findById(chapter.storyId);
    if (!story || story.authorId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await chapter.deleteOne();
    res.status(200).json({ message: "Chapter deleted successfully" });
  } catch (error) {
    console.error("deleteChapter error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createChapter,
  getChaptersByStory,
  getChapterById,
  updateChapter,
  deleteChapter,
};
