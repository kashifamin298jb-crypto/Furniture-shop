const express = require("express");
const router = express.Router();
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");

const mongoose = require("mongoose");
const Slide = mongoose.model("HeroSlide", new mongoose.Schema({ url: {type: String, required: true} }));

router.get("/slides", async (req, res, next) => {
  try { res.json(await Slide.find().sort({ _id: -1 }).lean()); }
  catch (error) { next(error); }
});
router.post("/slides", protect, adminOnly, upload.single("image"), async (req, res, next) => {
  if (!req.file) return res.status(400).json({error: "Image required"});
  try { res.status(201).json(await Slide.create({url: req.file.path})); }
  catch (error) { next(error); }
});
router.delete("/slides/:id", protect, adminOnly, async (req, res, next) => {
  try { await Slide.findByIdAndDelete(req.params.id); res.sendStatus(204); }
  catch (error) { next(error); }
});

// Public routes
router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin only routes
router.post("/upload", protect, adminOnly, upload.single("image"), (req, res) => {
  res.json({ imageUrl: req.file.path });
});
router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;