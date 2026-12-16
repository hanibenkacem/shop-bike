import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios";
import ProductCard from "../components/ProductCard";
import MainLayout from "../layouts/MainLayout";
import { getErrorMessage } from "../utils/dialog";

/* ── SIMPLE & CLEAN STYLES ── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');

  .cp-wrap {
    min-height: 100vh;
    background: #f6f5f3;
    font-family: 'Cairo', sans-serif;
    direction: rtl;
    color: #111;
  }
  .cp-wrap *, .cp-wrap *::before, .cp-wrap *::after { box-sizing: border-box; }

  .cp-container { max-width: 1200px; margin: 0 auto; padding: 24px 20px 80px; }

  /* ── Simple title ── */
  .cp-head { margin-bottom: 18px; }
  .cp-head h1 { font-size: clamp(1.5rem, 4vw, 2rem); font-weight: 900; margin: 0; }
  .cp-head p { margin: 0; color: #737373; }

  /* ── Filter bar ── */
  .cp-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 24px;
  }
  .cp-search {
    flex: 1;
    min-width: 220px;
    border: 1px solid #e8e8e8;
    border-radius: 10px;
    padding: 10px 14px;
    font-family: 'Cairo', sans-serif;
    font-size: 1rem;
    background: #fff;
  }
  .cp-search:focus { outline: none; border-color: #F5420A; }

  .cp-sorts { display: flex; gap: 6px; overflow-x: auto; }
  .cp-chip {
    white-space: nowrap;
    border: 1px solid #e8e8e8;
    background: #fff;
    border-radius: 10px;
    padding: 8px 14px;
    font-family: 'Cairo', sans-serif;
    font-weight: 700;
    cursor: pointer;
  }
  .cp-chip.is-active { background: #111; border-color: #111; color: #fff; }

  /* ── Grid ── */
  .cp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 20px;
  }

  .cp-skeleton {
    background: #e9e7e4;
    border-radius: 10px;
    aspect-ratio: 3 / 5;
    animation: cp-pulse 1.6s infinite;
  }
  @keyframes cp-pulse { 50% { opacity: 0.5; } }

  .cp-empty {
    grid-column: 1 / -1;
    text-align: center;
    padding: 70px 20px;
    background: #fff;
    border-radius: 16px;
    border: 1px dashed #d4d4d4;
  }
  .cp-empty h2 { margin: 0 0 8px; }
  .cp-empty p { color: #737373; margin: 0 0 22px; }
  .cp-btn {
    display: inline-block;
    padding: 10px 24px;
    background: #F5420A;
    color: #fff;
    border: none;
    border-radius: 10px;
    font-family: 'Cairo', sans-serif;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
  }

  /* two bikes per row on phones */
  @media (max-width: 600px) {
    .cp-container { padding: 16px 10px 60px; }
    .cp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .cp-grid .pc-body { padding: 10px; gap: 6px; }
    .cp-grid .pc-title { font-size: 0.85rem; }
    .cp-grid .pc-price-amount { font-size: 1.05rem; }
    .cp-grid .pc-cta { display: none; }
    .cp-sorts { width: 100%; }
    .cp-chip { flex: 1; font-size: 0.8rem; padding: 8px; }
  }
`;

const sortOptions = [
  { value: "price-asc", label: "الأقل سعراً" },
  { value: "price-desc", label: "الأعلى سعراً" },
  { value: "default", label: "الأحدث" },
];

export default function CategoryProducts() {
  const { categorySlug } = useParams();
  const categoryId = categorySlug.split("-")[0];
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("price-asc");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    // ignore a late response if the user already switched category
    let ignore = false;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      setSearch("");
      try {
        const res = await API.get(`/products/category/${categoryId}`);
        if (!ignore) setProducts(res.data);
      } catch (err) {
        console.error(err);
        if (!ignore) {
          setProducts([]);
          setError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      ignore = true;
    };
  }, [categoryId, retry]);

  const getFilteredAndSorted = () => {
    let arr = [...products];

    // 1. Filter by search query
    const query = search.trim().toLowerCase();
    if (query) {
      arr = arr.filter((p) =>
        (p.name || p.title || "").toLowerCase().includes(query)
      );
    }

    // 2. Sort
    if (sort === "price-asc") arr.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") arr.sort((a, b) => b.price - a.price);

    return arr;
  };

  const filtered = getFilteredAndSorted();
  const title = (!loading && products[0]?.category_name) || "الدراجات";

  const renderProducts = () => {
    if (loading) {
      return Array.from({ length: 8 }).map((_, i) => <div key={i} className="cp-skeleton" />);
    }

    if (error) {
      return (
        <div className="cp-empty">
          <h2>حدث خطأ</h2>
          <p>{error}</p>
          <button className="cp-btn" onClick={() => setRetry((n) => n + 1)}>
            إعادة المحاولة
          </button>
        </div>
      );
    }

    if (filtered.length === 0) {
      return (
        <div className="cp-empty">
          <h2>{search ? `لا توجد نتائج لـ "${search}"` : "لا توجد دراجات حالياً"}</h2>
          <p>{search ? "جرّب كلمة بحث مختلفة" : "يرجى التحقق لاحقاً"}</p>
          {search ? (
            <button className="cp-btn" onClick={() => setSearch("")}>
              مسح البحث
            </button>
          ) : (
            <Link to="/" className="cp-btn">
              العودة للرئيسية
            </Link>
          )}
        </div>
      );
    }

    return filtered.map((product) => <ProductCard key={product.id} product={product} />);
  };

  return (
    <MainLayout>
      <style>{css}</style>
      <div className="cp-wrap">
        <main className="cp-container">
          <header className="cp-head">
            <h1>{title}</h1>
            <p>{loading ? "جارٍ التحميل..." : `${filtered.length} دراجة`}</p>
          </header>

          <div className="cp-toolbar">
            <input
              type="search"
              className="cp-search"
              placeholder="ابحث عن دراجة..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="cp-sorts">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`cp-chip${sort === option.value ? " is-active" : ""}`}
                  aria-pressed={sort === option.value}
                  onClick={() => setSort(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cp-grid">{renderProducts()}</div>
        </main>
      </div>
    </MainLayout>
  );
}