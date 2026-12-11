const Restaurant = require("../models/restaurant.model");
const MenuItem = require("../models/menuItem.model");
const findOwnedRestaurant = require("../utils/ownership");
const { uploadMenuImage, deleteMenuImage } = require("../services/imagekit.service");

// GET /api/restaurants/:id/menu?category=Starters&isVeg=true
async function getMenu(req, res) {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    return res.status(404).json({ message: "Restaurant not found" });
  }

  const filter = { restaurant: restaurant._id };
  if (req.query.category) {
    filter.category = String(req.query.category);
  }
  if (req.query.isVeg !== undefined && req.query.isVeg !== "") {
    filter.isVeg = req.query.isVeg === "true";
  }

  const menuItems = await MenuItem.find(filter).sort({ category: 1, name: 1 });

  res.json({
    restaurant: { id: restaurant._id, name: restaurant.name },
    count: menuItems.length,
    menuItems,
  });
}

// POST /api/restaurants/:id/menu  (owner)
// Supports multipart/form-data (with optional "image" file) or JSON
async function createMenuItem(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const { name, description, category, price, isVeg, isAvailable } = req.body;

  let uploadedImage = null;
  if (req.file) {
    uploadedImage = await uploadMenuImage(req.file);
  }

  try {
    const menuItem = await MenuItem.create({
      restaurant: restaurant._id,
      name,
      description,
      category,
      price: Number(price),
      image: uploadedImage || { url: "", fileId: "" },
      isVeg,
      isAvailable,
    });

    res.status(201).json({ menuItem });
  } catch (dbErr) {
    // Roll back uploaded ImageKit file if MongoDB creation fails
    if (uploadedImage?.fileId) {
      await deleteMenuImage(uploadedImage.fileId);
    }
    throw dbErr;
  }
}

// PATCH /api/restaurants/:id/menu/:itemId  (owner)
// Uploads new image first -> updates MongoDB -> deletes old ImageKit image
async function updateMenuItem(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const menuItem = await MenuItem.findOne({
    _id: req.params.itemId,
    restaurant: restaurant._id,
  });
  if (!menuItem) {
    return res.status(404).json({ message: "Menu item not found" });
  }

  const allowedFields = ["name", "description", "category", "price", "isVeg", "isAvailable"];
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      menuItem[field] = field === "price" ? Number(req.body[field]) : req.body[field];
    }
  }

  const oldFileId = menuItem.image?.fileId || "";
  let newUploadedImage = null;

  if (req.file) {
    newUploadedImage = await uploadMenuImage(req.file);
    menuItem.image = {
      url: newUploadedImage.url,
      fileId: newUploadedImage.fileId,
    };
  }

  try {
    await menuItem.save();
  } catch (dbErr) {
    // Roll back new ImageKit upload if MongoDB save fails
    if (newUploadedImage?.fileId) {
      await deleteMenuImage(newUploadedImage.fileId);
    }
    throw dbErr;
  }

  // Delete previous image only after MongoDB update succeeded
  if (newUploadedImage && oldFileId && oldFileId !== newUploadedImage.fileId) {
    const cleanup = await deleteMenuImage(oldFileId);
    if (!cleanup.deleted) {
      return res.json({
        menuItem,
        warning: "Menu item updated, but old image deletion failed",
      });
    }
  }

  res.json({ menuItem });
}

// DELETE /api/restaurants/:id/menu/:itemId  (owner)
async function deleteMenuItem(req, res) {
  const { restaurant, error } = await findOwnedRestaurant(req.params.id, req.user.id);
  if (error) {
    return res.status(error.status).json({ message: error.message });
  }

  const menuItem = await MenuItem.findOneAndDelete({
    _id: req.params.itemId,
    restaurant: restaurant._id,
  });
  if (!menuItem) {
    return res.status(404).json({ message: "Menu item not found" });
  }

  const fileId = menuItem.image?.fileId;
  if (fileId) {
    const cleanup = await deleteMenuImage(fileId);
    if (!cleanup.deleted) {
      return res.json({
        message: "Menu item deleted, but associated image deletion failed",
      });
    }
  }

  res.json({ message: "Menu item deleted" });
}

module.exports = { getMenu, createMenuItem, updateMenuItem, deleteMenuItem };
