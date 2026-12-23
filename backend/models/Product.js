const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name zaroori hai"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description zaroori hai"],
    },
    price: {
      type: Number,
      required: [true, "Price zaroori hai"],
      min: [0, "Price negative nahi ho sakta"],
    },
    category: {
      type: String,
      required: [true, "Category zaroori hai"],
      enum: [
        "Sofa", "Bed", "Table", "Chair", "Wardrobe", "Bridal Sets",
        "School Furniture", "Office Furniture", "Marriage Hall Furniture",
        "Restaurant Furniture", "Kids Furniture",
        "Home Gate & Door", "Home Grill", "Home Window", "Other",
      ],
    },
    trending: { type: Boolean, default: false },
    images: {
      type: [String],
      default: [],
    },
    stock: {
      type: Number,
      required: [true, "Stock zaroori hai"],
      min: [0, "Stock negative nahi ho sakta"],
      default: 0,
    },
    material: {
      type: String,
      default: "",
    },
    dimensions: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);