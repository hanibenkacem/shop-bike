const db = require("../db/db");
const { clearCache: clearProductCache } = require("./Product.controller");

// categories are kept in memory for 5 minutes, or until one of them changes
const CACHE_TTL = 5 * 60 * 1000;
let cache = null;

const clearCache = () => {
  cache = null;
  clearProductCache(); // products include the category name
};

// GET categories
exports.getCategories = async (req, res) => {
  try {
    if (!cache || cache.expires < Date.now()) {
      const [rows] = await db.query("SELECT * FROM categories ORDER BY id DESC");
      cache = { rows, expires: Date.now() + CACHE_TTL };
    }
    res.json(cache.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// CREATE category
exports.createCategory = async (req, res) => {
  try {
    const { name, slug } = req.body;
    const image = req.file ? req.file.path : null; // image from cloudinary

    await db.query(
      "INSERT INTO categories (name, slug, image) VALUES (?, ?, ?)",
      [name, slug, image]
    );
    clearCache();

    res.status(201).json({ message: "Category created" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE category
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, image } = req.body;

    // COALESCE keeps the current image if none is sent
    await db.query(
      "UPDATE categories SET name = ?, image = COALESCE(?, image) WHERE id = ?",
      [name, image || null, id]
    );
    clearCache();

    res.json({ message: "Category updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
};

// DELETE category
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      "SELECT COUNT(*) AS total FROM products WHERE category_id = ?",
      [id]
    );
    if (rows[0].total > 0) {
      return res.status(400).json({
        message: "لا يمكن حذف الفئة لأنها تحتوي على منتجات",
      });
    }

    await db.query("DELETE FROM categories WHERE id = ?", [id]);
    clearCache();

    res.json({ message: "تم حذف الفئة بنجاح" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
};