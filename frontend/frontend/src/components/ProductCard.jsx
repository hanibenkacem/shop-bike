import { Link } from "react-router-dom";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');

  .pc-link {
    display: block;
    text-decoration: none;
    color: inherit;
    font-family: 'Cairo', sans-serif;
    direction: rtl;
    height: 100%;
  }

  .pc-card {
    position: relative;
    background: #111111;
    border: 1px solid #222222;
    border-radius: 10px;
    overflow: hidden;
    height: 100%;
    display: flex;
    flex-direction: column;
    transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
  }

  .pc-link:hover .pc-card {
    border-color: rgba(245, 66, 10, 0.55);
    box-shadow: 0 14px 30px rgba(0, 0, 0, 0.25);
    transform: translateY(-5px);
  }

  /* top accent bar animates in on hover */
  .pc-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, #F5420A, #FFB800);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.35s ease;
    z-index: 5;
  }

  .pc-link:hover .pc-card::before {
    transform: scaleX(1);
  }

  /* ── IMAGE ── */
  .pc-img-wrap {
    position: relative;
    overflow: hidden;
    background: #0d0d0d;
    aspect-ratio: 4 / 3;
    flex-shrink: 0;
  }

  /* both layers are absolute, so the photo's own size never stretches the box */
  .pc-img,
  .pc-img-bg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }

  /* blurred copy fills the empty space around the photo */
  .pc-img-bg {
    object-fit: cover;
    filter: blur(18px) brightness(0.5);
    transform: scale(1.15);
  }

  /* the real photo: always shown in full */
  .pc-img {
    object-fit: contain;
  }

  /* category chip on image */
  .pc-chip {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 3;
    background: rgba(245, 66, 10, 0.92);
    color: white;
    font-size: 11px;
    font-weight: 900;
    padding: 4px 10px;
    border-radius: 3px;
  }

  /* no image fallback */
  .pc-no-img {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #777;
  }

  .pc-no-img-icon { font-size: 3rem; opacity: 0.4; }
  .pc-no-img-text { font-size: 12px; font-weight: 700; }

  /* ── BODY ── */
  .pc-body {
    padding: 18px 18px 20px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
  }

  .pc-title {
    font-size: 1rem;
    font-weight: 800;
    color: #f0ede8;
    line-height: 1.4;
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .pc-sep {
    height: 1px;
    background: linear-gradient(90deg, #252525, transparent);
    margin: 2px 0;
  }

  /* ── FOOTER ROW ── */
  .pc-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: auto;
  }

  .pc-price {
    display: flex;
    align-items: baseline;
    gap: 5px;
  }

  .pc-price-amount {
    font-size: 1.45rem;
    font-weight: 900;
    color: #F5420A;
    line-height: 1;
  }

  .pc-price-currency {
    font-size: 0.72rem;
    font-weight: 800;
    color: #6b6b6b;
    letter-spacing: 1.5px;
  }

  .pc-cta {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #1a1a1a;
    border: 1px solid #2a2a2a;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #6b6b6b;
    font-size: 14px;
    flex-shrink: 0;
    transition: background 0.25s, border-color 0.25s, color 0.25s, transform 0.25s;
  }

  .pc-link:hover .pc-cta {
    background: #F5420A;
    border-color: #F5420A;
    color: white;
    transform: rotate(-45deg);
  }
`;

// inject styles once, and refresh them when this file changes during development
if (typeof document !== "undefined") {
  let tag = document.getElementById("pc-styles");
  if (!tag) {
    tag = document.createElement("style");
    tag.id = "pc-styles";
    document.head.appendChild(tag);
  }
  tag.textContent = css;
}

export default function ProductCard({ product }) {
  const formattedPrice = Number(product.price).toLocaleString("fr-DZ");
  const imageUrl = product.images?.[0]?.image_url;
  const categoryName = product.category_name || product.category?.name;

  return (
    <Link to={`/product/${product.id}`} className="pc-link">
      <div className="pc-card">
        {/* ── IMAGE ── */}
        <div className="pc-img-wrap">
          {imageUrl ? (
            <>
              <img src={imageUrl} alt="" aria-hidden="true" className="pc-img-bg" loading="lazy" />
              <img src={imageUrl} alt={product.title} className="pc-img" loading="lazy" />
              {categoryName && <span className="pc-chip">{categoryName}</span>}
            </>
          ) : (
            <div className="pc-no-img">
              <span className="pc-no-img-icon">🚲</span>
              <span className="pc-no-img-text">لا توجد صورة</span>
            </div>
          )}
        </div>

        {/* ── BODY ── */}
        <div className="pc-body">
          <h2 className="pc-title">{product.title}</h2>
          <div className="pc-sep" />
          <div className="pc-footer">
            <div className="pc-price">
              <span className="pc-price-amount">{formattedPrice}</span>
              <span className="pc-price-currency">DA</span>
            </div>
            <div className="pc-cta">↗</div>
          </div>
        </div>
      </div>
    </Link>
  );
}