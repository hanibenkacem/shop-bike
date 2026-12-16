import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { showError, confirmAction } from "../../utils/dialog";
import AddProductModal from "../../components/admin/AddProductModal";
import EditProductModal from "../../components/admin/EditProductModal";
import Navbar from "../../components/Navbar";
import AddCategoryModal from "../../components/admin/AddCategoryModal";
import EditCategoryModal from "../../components/admin/EditCategoryModal";

/* ── STYLES ── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');

  .adm-page {
    --accent: #F5420A;
    --ink: #111111;
    --muted: #737373;
    --line: #e8e8e8;
    min-height: 100vh;
    background: #f6f5f3;
    font-family: 'Cairo', sans-serif;
    direction: rtl;
    color: var(--ink);
    padding: 28px 20px 80px;
  }
  .adm-page *, .adm-page *::before, .adm-page *::after { box-sizing: border-box; }
  .adm-inner { max-width: 1150px; margin: 0 auto; }

  /* ── Hero ── */
  .adm-hero {
    background: var(--ink);
    color: #fff;
    border-radius: 18px;
    padding: 26px 28px;
    border-top: 4px solid var(--accent);
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 20px;
  }
  .adm-hero h1 { font-size: 1.7rem; font-weight: 900; margin: 0; }
  .adm-hero p  { color: #a3a3a3; margin: 0; }
  .adm-hero-actions { display: flex; gap: 10px; flex-wrap: wrap; }

  /* ── Stats ── */
  .adm-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 14px;
    margin: 16px 0 32px;
  }
  .adm-stat { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 16px 20px; }
  .adm-stat span   { display: block; color: var(--muted); font-size: 0.85rem; }
  .adm-stat strong { display: block; font-size: 1.7rem; font-weight: 900; }

  /* ── Buttons ── */
  .adm-btn {
    font-family: 'Cairo', sans-serif;
    font-weight: 700;
    font-size: 0.9rem;
    border-radius: 9px;
    border: 1px solid transparent;
    padding: 8px 16px;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, opacity 0.2s;
  }
  .adm-btn:disabled { opacity: 0.5; cursor: wait; }
  .adm-btn-primary { background: var(--accent); color: #fff; }
  .adm-btn-primary:hover { background: #d63805; }
  .adm-btn-ghost { background: transparent; color: #fff; border-color: #3a3a3a; }
  .adm-btn-ghost:hover { border-color: #777; }
  .adm-btn-light { background: #fff; color: var(--ink); border-color: var(--line); }
  .adm-btn-light:hover { border-color: #aaa; }
  .adm-btn-danger { background: #fff1f1; color: #c81e1e; border-color: #ffcaca; }
  .adm-btn-danger:hover { background: #ffe2e2; }

  /* ── Section row ── */
  .adm-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 18px;
  }
  .adm-row h2 { font-size: 1.25rem; font-weight: 900; margin: 0; }
  .adm-row-actions { display: flex; gap: 8px; flex-wrap: wrap; }

  /* ── Category grid ── */
  .adm-cats {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 16px;
  }
  .adm-cat {
    padding: 0;
    text-align: right;
    font-family: 'Cairo', sans-serif;
    color: inherit;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 16px;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
  }
  .adm-cat:hover {
    transform: translateY(-3px);
    border-color: var(--accent);
    box-shadow: 0 10px 24px rgba(0,0,0,0.08);
  }
  .adm-cat img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; background: #eee; }
  .adm-cat-body { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 16px; }
  .adm-cat-name { font-weight: 700; }
  .adm-badge {
    background: #fff0ea;
    color: var(--accent);
    border-radius: 20px;
    padding: 2px 10px;
    font-size: 0.8rem;
    font-weight: 700;
    white-space: nowrap;
  }

  /* ── Category detail ── */
  .adm-back {
    background: none;
    border: none;
    padding: 0;
    margin-bottom: 14px;
    color: var(--accent);
    font-family: 'Cairo', sans-serif;
    font-weight: 1000;
    cursor: pointer;
  }
  .adm-back:hover { color: var(--ink); }
  .adm-cat-head { display: flex; align-items: center; gap: 14px; }
  .adm-cat-head img { width: 56px; height: 56px; border-radius: 12px; object-fit: cover; background: #eee; }
  .adm-cat-head p { margin: 0; color: var(--muted); font-size: 0.85rem; }

  .adm-toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 10px 16px;
    margin-bottom: 12px;
  }
  .adm-toolbar label { display: flex; align-items: center; gap: 8px; font-weight: 700; cursor: pointer; }
  .adm-search {
    flex: 1;
    min-width: 180px;
    font-family: 'Cairo', sans-serif;
    border: 1px solid var(--line);
    border-radius: 9px;
    padding: 8px 14px;
  }
  .adm-search:focus { outline: none; border-color: var(--accent); }
  .adm-check { width: 18px; height: 18px; accent-color: var(--accent); cursor: pointer; flex-shrink: 0; }

  /* ── Product rows ── */
  .adm-list { display: flex; flex-direction: column; gap: 10px; }
  .adm-item {
    display: flex;
    align-items: center;
    gap: 16px;
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 14px;
    padding: 10px 16px;
  }
  .adm-item.is-selected { border-color: var(--accent); background: #fff8f5; }
  .adm-thumb {
    width: 64px;
    height: 84px;
    object-fit: cover;
    object-position: center 35%;
    border-radius: 10px;
    background: #eee;
    flex-shrink: 0;
  }
  .adm-info { flex: 1; min-width: 0; }
  .adm-info h3 { margin: 0; font-size: 1rem; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .adm-info p  { margin: 0; color: var(--accent); font-weight: 900; }

  .adm-empty {
    text-align: center;
    padding: 48px 20px;
    color: var(--muted);
    background: #fff;
    border: 1px dashed #d4d4d4;
    border-radius: 14px;
    grid-column: 1 / -1;
  }

  @media (max-width: 600px) {
    .adm-page { padding: 16px 12px 60px; }
    .adm-item { flex-wrap: wrap; }
    .adm-item .adm-row-actions { width: 100%; justify-content: flex-end; }
    .adm-cats { grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .adm-cat-body { flex-direction: column; align-items: flex-start; }
  }
`;

const formatPrice = (price) => Number(price).toLocaleString("fr-DZ");

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
});

export default function Dashboard() {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("admin"));

  /* ── Data ── */
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ── View: null = categories, id = one category ── */
  const [activeId, setActiveId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);

  /* ── Modals ── */
  const [openAddProduct, setOpenAddProduct] = useState(false);
  const [openEditProduct, setOpenEditProduct] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [openAddCategory, setOpenAddCategory] = useState(false);
  const [openEditCategory, setOpenEditCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  /* ── Fetch ── */
  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      showError(err, "تعذر تحميل المنتجات");
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
      showError(err, "تعذر تحميل الفئات");
    }
  };

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()]).finally(() => setLoading(false));
  }, []);

  /* ── Derived data (always fresh after an edit) ── */
  const activeCategory = categories.find((c) => c.id === activeId) || null;
  const productsInCategory = (id) => products.filter((p) => p.category_id === id);
  const catProducts = activeCategory ? productsInCategory(activeCategory.id) : [];
  const visible = catProducts.filter((p) =>
    (p.title || "").toLowerCase().includes(search.trim().toLowerCase())
  );
  const allSelected = visible.length > 0 && visible.every((p) => selectedIds.includes(p.id));

  /* ── Navigation and selection ── */
  const openCategory = (id) => {
    setActiveId(id);
    setSearch("");
    setSelectedIds([]);
  };

  // clear the selection on search, so hidden products are never deleted by mistake
  const changeSearch = (value) => {
    setSearch(value);
    setSelectedIds([]);
  };

  const toggleSelect = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleSelectAll = () =>
    setSelectedIds(allSelected ? [] : visible.map((p) => p.id));

  /* ── Delete ── */
  const deleteProduct = async (id) => {
    if (!(await confirmAction("هل تريد حذف المنتج ؟"))) return;
    try {
      await API.delete(`/products/${id}`, authHeaders());
      setSelectedIds((prev) => prev.filter((x) => x !== id));
      await fetchProducts();
    } catch (err) {
      console.error(err);
      showError(err, "تعذر حذف المنتج");
    }
  };

  const deleteSelected = async () => {
    if (!(await confirmAction(`هل تريد حذف ${selectedIds.length} منتج ؟`))) return;
    setDeleting(true);
    const results = await Promise.allSettled(
      selectedIds.map((id) => API.delete(`/products/${id}`, authHeaders()))
    );
    setSelectedIds([]);
    await fetchProducts();
    setDeleting(false);
    const failed = results.filter((r) => r.status === "rejected");
    if (failed.length) {
      showError(failed[0].reason, `تعذر حذف ${failed.length} من المنتجات`);
    }
  };

  const deleteCategory = async (id) => {
    if (!(await confirmAction("هل تريد حذف الفئة ؟"))) return;
    try {
      await API.delete(`/categories/${id}`, authHeaders());
      openCategory(null);
      await fetchCategories();
    } catch (err) {
      console.error(err);
      showError(err, "تعذر حذف الفئة");
    }
  };

  /* ── Logout ── */
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/admin/login");
  };

  /* ── View: categories ── */
  const renderCategories = () => (
    <>
      <div className="adm-row">
        <h2>الفئات</h2>
        <button className="adm-btn adm-btn-light" onClick={() => setOpenAddCategory(true)}>
          + إضافة فئة
        </button>
      </div>

      <div className="adm-cats">
        {categories.length === 0 ? (
          <div className="adm-empty">لا توجد فئات بعد</div>
        ) : (
          categories.map((cat) => (
            <button key={cat.id} className="adm-cat" onClick={() => openCategory(cat.id)}>
              <img src={cat.image} alt="" />
              <span className="adm-cat-body">
                <span className="adm-cat-name">{cat.name}</span>
                <span className="adm-badge">{productsInCategory(cat.id).length} منتج</span>
              </span>
            </button>
          ))
        )}
      </div>
    </>
  );

  /* ── View: one category ── */
  const renderCategory = () => (
    <>
      <button className="adm-back" onClick={() => openCategory(null)}>
        → العودة إلى الفئات
      </button>

      <div className="adm-row">
        <div className="adm-cat-head">
          <img src={activeCategory.image} alt="" />
          <div>
            <h2>{activeCategory.name}</h2>
            <p>{catProducts.length} منتج في هذه الفئة</p>
          </div>
        </div>
        <div className="adm-row-actions">
          <button
            className="adm-btn adm-btn-light"
            onClick={() => {
              setSelectedCategory(activeCategory);
              setOpenEditCategory(true);
            }}
          >
            تعديل الفئة
          </button>
          <button className="adm-btn adm-btn-danger" onClick={() => deleteCategory(activeCategory.id)}>
            حذف الفئة
          </button>
        </div>
      </div>

      <div className="adm-toolbar">
        <label>
          <input
            type="checkbox"
            className="adm-check"
            checked={allSelected}
            onChange={toggleSelectAll}
            disabled={visible.length === 0}
          />
          تحديد الكل
        </label>
        <input
          type="search"
          className="adm-search"
          placeholder="ابحث في المنتجات..."
          value={search}
          onChange={(e) => changeSearch(e.target.value)}
        />
        {selectedIds.length > 0 && (
          <button className="adm-btn adm-btn-danger" onClick={deleteSelected} disabled={deleting}>
            {deleting ? "جارٍ الحذف..." : `حذف المحدد (${selectedIds.length})`}
          </button>
        )}
      </div>

      <div className="adm-list">
        {visible.length === 0 ? (
          <div className="adm-empty">
            {search ? "لا توجد نتائج" : "لا توجد منتجات في هذه الفئة بعد"}
          </div>
        ) : (
          visible.map((product) => {
            const selected = selectedIds.includes(product.id);
            return (
              <div key={product.id} className={`adm-item${selected ? " is-selected" : ""}`}>
                <input
                  type="checkbox"
                  className="adm-check"
                  checked={selected}
                  onChange={() => toggleSelect(product.id)}
                  aria-label={`تحديد ${product.title}`}
                />
                <img src={product.images?.[0]?.image_url} alt="" className="adm-thumb" loading="lazy" />
                <div className="adm-info">
                  <h3>{product.title}</h3>
                  <p>{formatPrice(product.price)} دج</p>
                </div>
                <div className="adm-row-actions">
                  <button
                    className="adm-btn adm-btn-light"
                    onClick={() => {
                      setSelectedProduct(product);
                      setOpenEditProduct(true);
                    }}
                  >
                    تعديل
                  </button>
                  <button className="adm-btn adm-btn-danger" onClick={() => deleteProduct(product.id)}>
                    حذف
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );

  return (
    <>
      <style>{css}</style>
      <Navbar />

      <div className="adm-page">
        <div className="adm-inner">
          <header className="adm-hero">
            <div>
              <h1>مرحباً {admin?.name || "Admin"}</h1>
              <p>لوحة تحكم World Bike</p>
            </div>
            <div className="adm-hero-actions">
              <button className="adm-btn adm-btn-primary" onClick={() => setOpenAddProduct(true)}>
                + إضافة منتج
              </button>
              <button className="adm-btn adm-btn-ghost" onClick={logout}>
                تسجيل الخروج
              </button>
            </div>
          </header>

          <section className="adm-stats">
            <div className="adm-stat">
              <span>المنتجات</span>
              <strong>{loading ? "—" : products.length}</strong>
            </div>
            <div className="adm-stat">
              <span>الفئات</span>
              <strong>{loading ? "—" : categories.length}</strong>
            </div>
            <div className="adm-stat">
              <span>القيمة الإجمالية للأسعار المعروضة (دج)</span>
              <strong>
                {loading ? "—" : formatPrice(products.reduce((sum, p) => sum + Number(p.price || 0), 0))}
              </strong>
            </div>
          </section>

          {loading ? (
            <div className="adm-empty">جارٍ التحميل...</div>
          ) : activeCategory ? (
            renderCategory()
          ) : (
            renderCategories()
          )}
        </div>

        {/* ── Modals ── */}
        <AddProductModal
          open={openAddProduct}
          onClose={() => setOpenAddProduct(false)}
          onSuccess={fetchProducts}
          defaultCategoryId={activeCategory?.id}
        />
        <EditProductModal
          open={openEditProduct}
          onClose={() => setOpenEditProduct(false)}
          product={selectedProduct}
          onSuccess={fetchProducts}
        />
        <AddCategoryModal
          open={openAddCategory}
          onClose={() => setOpenAddCategory(false)}
          onSuccess={fetchCategories}
        />
        <EditCategoryModal
          open={openEditCategory}
          onClose={() => setOpenEditCategory(false)}
          category={selectedCategory}
          onSuccess={fetchCategories}
        />
      </div>
    </>
  );
}