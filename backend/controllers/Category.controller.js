
const db = require("../db/db");
const { clearCache: clearProductCache } = require("./Product.controller");

// Categories are cached for 5 minutes
const CACHE_TTL = 5 * 60 * 1000;
let cache = null;

const clearCache = () => {
  cache = null;
  clearProductCache();
};

// Generate Arabic/English compatible slugs
const slugify = (text) => {
  return text
    .toString()
    .trim()
    .toLowerCase()
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
};

// GET categories
exports.getCategories = async (req, res) => {
  try {
    if (!cache || cache.expires < Date.now()) {
      const [rows] = await db.query(
        "SELECT * FROM categories ORDER BY id DESC"
      );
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
    const { name } = req.body;
    const image = req.file ? req.file.path : null;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const slug = slugify(name);

    if (!slug) {
      return res.status(400).json({
        message: "Invalid category name",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM categories WHERE slug = ?",
      [slug]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Cette catégorie existe déjà",
      });
    }

    await db.query(
      "INSERT INTO categories (name, slug, image) VALUES (?, ?, ?)",
      [name.trim(), slug, image]
    );

    clearCache();

    res.status(201).json({
      message: "Category created successfully",
    });
  } catch (error) {
    console.error("Create category error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Cette catégorie existe déjà",
      });
    }

    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE category
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, image } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const slug = slugify(name);

    if (!slug) {
      return res.status(400).json({
        message: "Invalid category name",
      });
    }

    const [existing] = await db.query(
      "SELECT id FROM categories WHERE slug = ? AND id != ?",
      [slug, id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Cette catégorie existe déjà",
      });
    }

    await db.query(
      `UPDATE categories
       SET name = ?, slug = ?, image = COALESCE(?, image)
       WHERE id = ?`,
      [name.trim(), slug, image || null, id]
    );

    clearCache();

    res.json({ message: "Category updated successfully" });
  } catch (error) {
    console.error("Update category error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Cette catégorie existe déjà",
      });
    }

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
