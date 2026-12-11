const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, default: "" },
    fileId: { type: String, default: "" },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Restaurant",
    required: true,
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  category: { type: String, trim: true, default: "Other" },
  price: { type: Number, required: true, min: 0 },
  image: { type: imageSchema, default: () => ({ url: "", fileId: "" }) },
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
});

menuItemSchema.index({ restaurant: 1, category: 1, name: 1 });
menuItemSchema.index({ name: "text" });
menuItemSchema.index({ isAvailable: 1, _id: -1 });
menuItemSchema.index({ category: 1, price: 1, _id: 1 });
menuItemSchema.index({ price: 1, _id: 1 });

const menuItemModel = mongoose.model("MenuItem", menuItemSchema);

module.exports = menuItemModel;
