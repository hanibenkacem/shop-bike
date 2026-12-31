import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import MainLayout from "../layouts/MainLayout";

/* ═══════════════════════════════════════════════
   STORE CONFIG – edit once
═══════════════════════════════════════════════ */
const SOCIAL = {
  instagram: "https://www.instagram.com/worldbikesetif",
  tiktok: "https://www.tiktok.com/@issam.cycle",
  facebook: "https://www.facebook.com/groups/1439452979687628/user/100056417477627/",
};

const SHOPS = [
  { name: "World Bike 1", mapUrl: "https://maps.app.goo.gl/ddCJXD9acyNx6KuYA", coords: "36.2072173, 5.4465243" },
  { name: "World Bike 2", mapUrl: "https://maps.app.goo.gl/HbmHcPMqdAJec6eJ6", coords: "36.2063963, 5.4178767" },
];

/* Change if your product route is different */
const productRoute = (id) => `/product/${id}`;
/* Must match the CategoryProducts route in your router */
const categoryRoute = (id) => `/category/${id}`;

const TRUST = [
  { icon: "🚚", title: "توصيل لكل الولايات", text: "شحن سريع وآمن إلى باب بيتك" },
  { icon: "✅", title: "منتج أصلي 100%", text: "نضمن جودة وأصالة كل قطعة" },
  { icon: "🔧", title: "خدمة ما بعد البيع", text: "صيانة ونصائح من مختصين" },
  { icon: "💬", title: "رد فوري", text: "تواصل معنا مباشرة عبر واتساب" },
];

const STEPS = [
  { n: "1", title: "اختر المنتج", text: "تصفح واختر ما يناسبك" },
  { n: "2", title: "راسلنا على واتساب", text: "اضغط زر الطلب وأرسل الرسالة الجاهزة" },
  { n: "3", title: "أكّد طلبك", text: "نؤكد التفاصيل والتوصيل معك" },
  { n: "4", title: "استلم واستمتع", text: "الدفع عند الاستلام حسب الاتفاق" },
];

/* ═══════════════════════════════════════════════
   STYLES
═══════════════════════════════════════════════ */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');

  :root {
    --pd-dark: #121212;
    --pd-dark-2: #1c1c1e;
    --pd-orange: #F04E23;
    --pd-orange-dark: #cf3d15;
    --pd-orange-soft: #fff1ec;
    --pd-bg: #f4f4f6;
    --pd-card: #fff;
    --pd-text: #1b1b1d;
    --pd-muted: #6b6b72;
    --pd-border: #e7e7ea;
    --pd-green: #19a45a;
    --pd-radius: 22px;
    --pd-shadow: 0 8px 30px rgba(0,0,0,.06);
  }

  .pd-wrap {
    min-height: 100vh;
    background: var(--pd-bg);
    font-family: 'Cairo', sans-serif;
    direction: rtl;
    color: var(--pd-text);
    padding: 1.2rem 1rem 6rem;
  }
  .pd-container { max-width: 1200px; margin: 0 auto; }
  .pd-wrap * { box-sizing: border-box; }

  /* breadcrumb */
  .pd-crumbs {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    font-size: .9rem; color: var(--pd-muted); margin-bottom: 1.2rem;
  }
  .pd-crumbs a { color: var(--pd-muted); text-decoration: none; font-weight: 600; transition: color .2s; }
  .pd-crumbs button { background: none; border: none; padding: 0; font: inherit; font-weight: 600; color: inherit; cursor: pointer; }
  .pd-crumbs a:hover, .pd-crumbs button:hover { color: var(--pd-orange); }
  .pd-crumbs b { color: var(--pd-text); font-weight: 700; }

  /* ───────── hero card ───────── */
  .pd-hero {
    display: grid;
    grid-template-columns: minmax(0, 540px) minmax(0, 1fr);
    align-items: start;
    gap: 2.2rem;
    background: var(--pd-card);
    border-radius: var(--pd-radius);
    box-shadow: var(--pd-shadow);
    padding: 1.8rem;
    margin-bottom: 1.6rem;
  }

  /* gallery */
  .pd-gallery { display: flex; gap: 14px; min-width: 0; }
  .pd-thumbs-col {
    display: flex; flex-direction: column; gap: 10px;
    max-height: 540px; overflow-y: auto; scrollbar-width: thin; padding: 2px;
  }
  .pd-thumb {
    width: 76px; height: 76px; flex-shrink: 0;
    border-radius: 12px; border: 2px solid var(--pd-border);
    object-fit: cover; cursor: pointer; background: #fff;
    opacity: .75; transition: .2s;
  }
  .pd-thumb:hover { opacity: 1; }
  .pd-thumb.active { border-color: var(--pd-orange); opacity: 1; box-shadow: 0 0 0 3px var(--pd-orange-soft); }
  .pd-vthumb {
    width: 76px; height: 76px; flex-shrink: 0; border-radius: 12px;
    border: 2px solid var(--pd-border); background: linear-gradient(135deg,#222,#000);
    color: #fff; display: flex; align-items: center; justify-content: center;
    font-size: 1.5rem; cursor: pointer; opacity: .75; transition: .2s;
  }
  .pd-vthumb:hover { opacity: 1; }
  .pd-vthumb.active { border-color: var(--pd-orange); opacity: 1; box-shadow: 0 0 0 3px var(--pd-orange-soft); }

  .pd-stage-wrap { flex: 1; min-width: 0; }
  .pd-stage {
    position: relative; border-radius: 18px; overflow: hidden;
    background: #fafafa; border: 1px solid var(--pd-border);
    aspect-ratio: var(--ratio, 3 / 4); display: flex; align-items: center; justify-content: center;
  }
  .pd-main-img { position: relative; width: 100%; height: 100%; object-fit: cover; display: block; cursor: zoom-in; user-select: none; }
  .pd-main-video { width: 100%; height: 100%; background: #000; display: block; }
  .pd-lens {
    position: absolute; width: 160px; height: 160px; border-radius: 50%;
    border: 3px solid var(--pd-orange); background-color: #fff; background-repeat: no-repeat;
    box-shadow: 0 6px 20px rgba(0,0,0,.3); pointer-events: none; z-index: 5;
  }
  .pd-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 6;
    width: 42px; height: 42px; border-radius: 50%; border: none;
    background: rgba(255,255,255,.95); box-shadow: 0 3px 12px rgba(0,0,0,.18);
    font-size: 1.2rem; cursor: pointer; transition: .2s; color: var(--pd-dark);
  }
  .pd-arrow:hover { background: var(--pd-orange); color: #fff; }
  .pd-arrow.prev { right: 12px; }
  .pd-arrow.next { left: 12px; }
  .pd-counter {
    position: absolute; bottom: 12px; left: 12px; z-index: 6;
    background: rgba(0,0,0,.6); color: #fff; font-size: .78rem; font-weight: 700;
    padding: 4px 12px; border-radius: 99px; direction: ltr;
  }
  .pd-hint {
    position: absolute; bottom: 12px; right: 12px; z-index: 6;
    background: rgba(255,255,255,.92); color: var(--pd-muted);
    font-size: .75rem; font-weight: 700; padding: 4px 12px; border-radius: 99px;
  }

  /* info */
  .pd-info { display: flex; flex-direction: column; gap: 1rem; min-width: 0; }
  .pd-badges { display: flex; flex-wrap: wrap; gap: 8px; }
  .pd-badge {
    font-size: .8rem; font-weight: 800; padding: 5px 14px; border-radius: 99px;
    background: var(--pd-orange-soft); color: var(--pd-orange);
  }
  .pd-badge.green { background: #e6f7ee; color: var(--pd-green); }
  .pd-badge.dark { background: var(--pd-dark); color: #fff; }

  .pd-title { font-size: 2rem; font-weight: 900; line-height: 1.35; margin: 0; }

  .pd-price-box {
    display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap;
    padding: 1rem 1.2rem; border-radius: 16px;
    background: linear-gradient(135deg, var(--pd-orange-soft), #fff);
    border: 1px solid #ffd9cc;
  }
  .pd-price { font-size: 2.4rem; font-weight: 900; color: var(--pd-orange); margin: 0; line-height: 1; }
  .pd-price small { font-size: 1.1rem; font-weight: 800; margin-right: 6px; }
  .pd-price-note { font-size: .85rem; color: var(--pd-muted); font-weight: 600; }

  .pd-chips { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; }
  .pd-chip {
    background: #f8f8fa; border: 1px solid var(--pd-border); border-radius: 14px;
    padding: 10px 14px; display: flex; align-items: center; gap: 10px;
  }
  .pd-chip-icon { font-size: 1.4rem; }
  .pd-chip-label { font-size: .75rem; color: var(--pd-muted); font-weight: 600; display: block; }
  .pd-chip-value { font-size: .98rem; font-weight: 800; }

  .pd-cta-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: .4rem; }
  .pd-cta {
    flex: 1 1 220px; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
    background: #25D366; color: #fff; padding: 16px 26px; border-radius: 16px;
    font-family: inherit; font-weight: 800; font-size: 1.1rem; text-decoration: none;
    box-shadow: 0 8px 20px rgba(37,211,102,.35); transition: .25s; border: none; cursor: pointer;
  }
  .pd-cta:hover { background: #1ebd5a; transform: translateY(-2px); }
  .pd-cta svg { width: 24px; height: 24px; fill: currentColor; }
  .pd-ghost {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    padding: 16px 20px; border-radius: 16px; background: #fff; color: var(--pd-text);
    border: 2px solid var(--pd-border); font-family: inherit; font-weight: 800; cursor: pointer; transition: .2s;
  }
  .pd-ghost:hover { border-color: var(--pd-orange); color: var(--pd-orange); }

  .pd-mini-trust {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
    padding-top: 1rem; border-top: 1px dashed var(--pd-border);
  }
  .pd-mini-trust div { display: flex; align-items: center; gap: 8px; font-size: .88rem; font-weight: 700; color: var(--pd-muted); }
  .pd-mini-trust span { font-size: 1.15rem; }

  /* ───────── generic section ───────── */
  .pd-section {
    background: var(--pd-card); border-radius: var(--pd-radius);
    box-shadow: var(--pd-shadow); padding: 2rem 2.2rem; margin-bottom: 1.6rem;
  }
  .pd-section-title {
    font-size: 1.4rem; font-weight: 900; margin: 0 0 1.4rem;
    display: flex; align-items: center; gap: 10px;
  }
  .pd-section-title::before {
    content: ""; width: 6px; height: 26px; background: var(--pd-orange); border-radius: 6px;
  }

  /* tabs */
  .pd-tabs { display: flex; gap: 8px; margin-bottom: 1.4rem; border-bottom: 2px solid var(--pd-border); }
  .pd-tab {
    padding: 10px 22px; font-family: inherit; font-weight: 800; font-size: 1rem;
    background: none; border: none; cursor: pointer; color: var(--pd-muted);
    border-bottom: 3px solid transparent; margin-bottom: -2px; transition: .2s;
  }
  .pd-tab.active { color: var(--pd-orange); border-bottom-color: var(--pd-orange); }

  .pd-desc-list { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; }
  .pd-desc-item {
    display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px;
    background: #fafafb; border-radius: 12px; border: 1px solid var(--pd-border);
    font-size: 1rem; line-height: 1.7; color: #3a3a40;
  }
  .pd-check {
    width: 22px; height: 22px; min-width: 22px; border-radius: 50%; margin-top: 3px;
    background: var(--pd-orange); color: #fff; font-size: .72rem; font-weight: 900;
    display: flex; align-items: center; justify-content: center;
  }

  .pd-table { width: 100%; border-collapse: collapse; }
  .pd-table tr:nth-child(odd) { background: #fafafb; }
  .pd-table th, .pd-table td { padding: 14px 18px; text-align: right; font-size: 1rem; }
  .pd-table th { width: 38%; color: var(--pd-muted); font-weight: 700; }
  .pd-table td { font-weight: 800; }

  /* trust grid */
  .pd-trust-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
  .pd-trust-card {
    text-align: center; padding: 1.5rem 1rem; border-radius: 18px;
    background: #fafafb; border: 1px solid var(--pd-border); transition: .25s;
  }
  .pd-trust-card:hover { transform: translateY(-4px); border-color: var(--pd-orange); box-shadow: 0 10px 24px rgba(240,78,35,.12); }
  .pd-trust-icon {
    width: 62px; height: 62px; border-radius: 50%; margin: 0 auto 12px;
    background: var(--pd-orange-soft); display: flex; align-items: center; justify-content: center; font-size: 1.8rem;
  }
  .pd-trust-card h4 { margin: 0 0 4px; font-weight: 800; font-size: 1.02rem; }
  .pd-trust-card p { margin: 0; color: var(--pd-muted); font-size: .88rem; line-height: 1.6; }

  /* steps */
  .pd-steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; counter-reset: s; }
  .pd-step { position: relative; padding: 1.3rem 1.2rem; border-radius: 18px; background: var(--pd-dark); color: #fff; }
  .pd-step-n {
    width: 38px; height: 38px; border-radius: 12px; background: var(--pd-orange);
    display: flex; align-items: center; justify-content: center; font-weight: 900; margin-bottom: 12px;
  }
  .pd-step h4 { margin: 0 0 4px; font-weight: 800; }
  .pd-step p { margin: 0; color: #b4b4bb; font-size: .88rem; line-height: 1.6; }

  /* related */
  .pd-related { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
  .pd-rel-card {
    display: flex; flex-direction: column; text-decoration: none; color: inherit;
    border-radius: 18px; overflow: hidden; border: 1px solid var(--pd-border); background: #fff; transition: .25s;
  }
  .pd-rel-card:hover { transform: translateY(-4px); box-shadow: 0 12px 26px rgba(0,0,0,.1); border-color: var(--pd-orange); }
  .pd-rel-img { width: 100%; aspect-ratio: 1/1; object-fit: cover; object-position: center 35%; background: #f1f1f3; }
  .pd-rel-body { padding: 12px 14px 16px; }
  .pd-rel-title { font-weight: 800; font-size: .98rem; line-height: 1.5; margin: 0 0 6px;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .pd-rel-price { color: var(--pd-orange); font-weight: 900; }

  /* shops */
  .pd-shops-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
  .pd-shop {
    display: flex; align-items: center; gap: 16px; padding: 18px 20px; border-radius: 18px;
    background: #fafafb; border: 1px solid var(--pd-border); text-decoration: none; color: inherit; transition: .25s;
  }
  .pd-shop:hover { border-color: var(--pd-orange); box-shadow: 0 8px 22px rgba(240,78,35,.14); transform: translateY(-3px); }
  .pd-shop-icon {
    width: 56px; height: 56px; border-radius: 16px; background: var(--pd-orange); color: #fff;
    display: flex; align-items: center; justify-content: center; font-size: 1.6rem; flex-shrink: 0;
  }
  .pd-shop-name { font-weight: 900; font-size: 1.05rem; display: block; }
  .pd-shop-coords { font-size: .78rem; color: var(--pd-muted); direction: ltr; display: block; margin: 2px 0; }
  .pd-shop-go { font-size: .85rem; font-weight: 800; color: var(--pd-orange); }

  /* social */
  .pd-social {
    background: linear-gradient(135deg, var(--pd-dark), var(--pd-dark-2));
    border-radius: var(--pd-radius); padding: 2rem 2.2rem; color: #fff;
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem;
  }
  .pd-social h3 { margin: 0 0 4px; font-size: 1.3rem; font-weight: 900; }
  .pd-social p { margin: 0; color: #a5a5ad; font-size: .92rem; }
  .pd-social-links { display: flex; gap: 12px; flex-wrap: wrap; }
  .pd-sbtn {
    display: inline-flex; align-items: center; gap: 8px; padding: 11px 20px; border-radius: 99px;
    color: #fff; text-decoration: none; font-weight: 800; font-size: .92rem; transition: .2s; white-space: nowrap;
  }
  .pd-sbtn:hover { transform: translateY(-2px); opacity: .9; }
  .pd-sbtn svg { width: 20px; height: 20px; fill: currentColor; }
  .pd-sbtn.instagram { background: linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888); }
  .pd-sbtn.tiktok { background: #000; border: 1px solid #3a3a3a; }
  .pd-sbtn.facebook { background: #1877F2; }
  .pd-sbtn.whatsapp { background: #25D366; }

  /* sticky mobile bar */
  .pd-sticky {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 50; display: none;
    background: #fff; border-top: 1px solid var(--pd-border); box-shadow: 0 -6px 24px rgba(0,0,0,.1);
    padding: 10px 14px; align-items: center; gap: 12px; direction: rtl; font-family: 'Cairo', sans-serif;
  }
  .pd-sticky-price { font-weight: 900; color: var(--pd-orange); font-size: 1.2rem; white-space: nowrap; }
  .pd-sticky a {
    flex: 1; text-align: center; background: #25D366; color: #fff; padding: 13px; border-radius: 14px;
    font-weight: 800; text-decoration: none;
  }

  /* lightbox */
  .pd-lightbox {
    position: fixed; inset: 0; z-index: 999; background: rgba(0,0,0,.92);
    display: flex; align-items: center; justify-content: center; padding: 1rem;
    animation: pdFade .2s;
  }
  @keyframes pdFade { from { opacity: 0; } to { opacity: 1; } }
  .pd-lightbox img { max-width: 94vw; max-height: 88vh; object-fit: contain; border-radius: 10px; }
  .pd-lb-btn {
    position: absolute; width: 48px; height: 48px; border-radius: 50%; border: none;
    background: rgba(255,255,255,.14); color: #fff; font-size: 1.4rem; cursor: pointer; transition: .2s;
  }
  .pd-lb-btn:hover { background: var(--pd-orange); }
  .pd-lb-close { top: 20px; left: 20px; }
  .pd-lb-prev { right: 20px; top: 50%; }
  .pd-lb-next { left: 20px; top: 50%; }

  /* skeleton */
  .pd-skel { background: linear-gradient(90deg,#ececef 25%,#f6f6f8 50%,#ececef 75%); background-size: 200% 100%; animation: pdShim 1.3s infinite; border-radius: 14px; }
  @keyframes pdShim { to { background-position: -200% 0; } }

  .pd-toast {
    position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%); z-index: 1000;
    background: var(--pd-dark); color: #fff; padding: 10px 22px; border-radius: 99px; font-weight: 700;
    font-family: 'Cairo', sans-serif; direction: rtl;
  }

  /* responsive */
  @media (max-width: 900px) {
    .pd-hero { grid-template-columns: 1fr; padding: 1.1rem; gap: 1.4rem; }
    .pd-gallery { flex-direction: column-reverse; }
    .pd-thumbs-col { flex-direction: row; max-height: none; overflow-x: auto; overflow-y: hidden; }
    .pd-title { font-size: 1.6rem; }
    .pd-price { font-size: 2rem; }
    .pd-section, .pd-social { padding: 1.4rem 1.2rem; }
    .pd-sticky { display: flex; }
    .pd-lens, .pd-hint { display: none !important; }
  }
  @media (max-width: 520px) {
    .pd-arrow { width: 36px; height: 36px; }
    .pd-desc-list { grid-template-columns: 1fr; }
    .pd-sbtn { padding: 10px 14px; font-size: .85rem; }
  }

  /* ───────── phones ───────── */
  @media (hover: none) {
    .pd-lens { display: none !important; }
    .pd-trust-card:hover, .pd-rel-card:hover, .pd-shop:hover, .pd-cta:hover, .pd-sbtn:hover { transform: none; }
  }
  @media (max-width: 600px) {
    .pd-wrap { padding: .6rem .6rem calc(92px + env(safe-area-inset-bottom)); }
    .pd-crumbs { flex-wrap: nowrap; white-space: nowrap; overflow: hidden; font-size: .8rem; margin-bottom: .6rem; }
    .pd-crumbs b { overflow: hidden; text-overflow: ellipsis; min-width: 0; }

    .pd-hero { padding: 0; gap: 0; border-radius: 18px; overflow: hidden; margin-bottom: .8rem; }
    .pd-gallery { gap: 8px; }
    .pd-stage { border: none; border-radius: 0; touch-action: pan-y pinch-zoom; }
    .pd-thumbs-col { padding: 2px 12px; gap: 8px; scrollbar-width: none; }
    .pd-thumb, .pd-vthumb { width: 58px; height: 58px; border-radius: 10px; }
    .pd-arrow { display: none; }

    .pd-info { padding: 14px; gap: .75rem; }
    .pd-title { font-size: 1.35rem; }
    .pd-badge { font-size: .72rem; padding: 3px 11px; }
    .pd-price-box { padding: .7rem .9rem; }
    .pd-price { font-size: 1.8rem; }
    .pd-chips { grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 6px; }
    .pd-chip { flex-direction: column; gap: 2px; padding: 8px 4px; text-align: center; }
    .pd-chip-icon { font-size: 1.1rem; }
    .pd-chip-value { font-size: .88rem; overflow-wrap: anywhere; }
    .pd-cta-row { flex-wrap: nowrap; }
    .pd-cta { flex: 1; padding: 14px 10px; font-size: 1rem; }
    .pd-ghost { padding: 14px; }
    .pd-mini-trust { gap: 8px 4px; }
    .pd-mini-trust div { font-size: .76rem; }

    .pd-section, .pd-social { padding: 1.1rem .9rem; border-radius: 18px; margin-bottom: .8rem; }
    .pd-section-title { font-size: 1.15rem; margin-bottom: .9rem; }
    .pd-tab { flex: 1; padding: 10px; }
    .pd-desc-item { font-size: .9rem; padding: 10px 12px; }
    .pd-table th, .pd-table td { padding: 11px 10px; font-size: .9rem; }

    .pd-trust-grid, .pd-steps { grid-template-columns: 1fr 1fr; gap: 8px; }
    .pd-trust-card { padding: .9rem .5rem; }
    .pd-trust-icon { width: 46px; height: 46px; font-size: 1.35rem; margin-bottom: 8px; }
    .pd-trust-card h4, .pd-step h4 { font-size: .86rem; }
    .pd-trust-card p, .pd-step p { font-size: .76rem; }
    .pd-step { padding: .9rem .8rem; }
    .pd-step-n { width: 30px; height: 30px; border-radius: 9px; margin-bottom: 8px; }

    /* related products: swipeable row */
    .pd-related { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 10px; scrollbar-width: none; }
    .pd-rel-card { flex: 0 0 44%; scroll-snap-align: start; }
    .pd-rel-title { font-size: .85rem; }

    .pd-shops-grid { grid-template-columns: 1fr; gap: 8px; }
    .pd-shop { padding: 12px; gap: 12px; }
    .pd-shop-icon { width: 46px; height: 46px; font-size: 1.3rem; }

    .pd-social-links { display: grid; grid-template-columns: 1fr 1fr; width: 100%; gap: 8px; }
    .pd-sbtn { justify-content: center; }

    .pd-sticky { padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); }
    .pd-toast { white-space: nowrap; }
    .pd-lightbox { padding: 0; }
    .pd-lightbox img { max-width: 100vw; border-radius: 0; }
    .pd-lb-prev, .pd-lb-next { top: auto; bottom: calc(24px + env(safe-area-inset-bottom)); }
  }
`;

/* ═══════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════ */
const Svg = ({ d }) => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d={d} /></svg>
);
const IG = () => <Svg d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.334 3.608 1.308.975.975 1.246 2.242 1.308 3.608.058 1.266.07 1.646.07 4.851s-.012 3.584-.07 4.85c-.062 1.366-.334 2.633-1.308 3.608-.975.975-2.242 1.246-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.334-3.608-1.308-.975-.975-1.246-2.242-1.308-3.608C2.175 15.584 2.163 15.204 2.163 12s.012-3.584.07-4.85c.062-1.366.334-2.633 1.308-3.608.975-.975 2.242-1.246 3.608-1.308C8.416 2.175 8.796 2.163 12 2.163zm0 3.675a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />;
const TT = () => <Svg d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.74a4.85 4.85 0 0 1-1.01-.05z" />;
const FB = () => <Svg d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />;
const WA = () => <Svg d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />;

/* ═══════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════ */
const parseDescription = (text = "") =>
  String(text || "")
    .split(/\n|(?<=\w)(?=[-•*]\s)/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const fmtPrice = (p) => {
  const n = Number(String(p).replace(/\s/g, ""));
  return Number.isFinite(n) ? n.toLocaleString("fr-FR") : p;
};

/* ═══════════════════════════════════════════════
   COMPONENT
═══════════════════════════════════════════════ */
export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [idx, setIdx] = useState(0);
  const [tab, setTab] = useState("desc");
  const [lightbox, setLightbox] = useState(false);
  const [zoomVisible, setZoomVisible] = useState(false);
  const [toast, setToast] = useState("");
  const [ratios, setRatios] = useState({}); // photo url -> width / height

  const imgRef = useRef(null);
  const lensRef = useRef(null);
  const touchStart = useRef(null);

  /* fetch product */
  useEffect(() => {
    let cancelled = false;
    setProduct(null);
    setIdx(0);
    setTab("desc");
    window.scrollTo({ top: 0, behavior: "smooth" });

    (async () => {
      try {
        const res = await API.get(`/products/${id}`);
        if (!cancelled) setProduct(res.data);
      } catch (err) {
        console.error(err);
      }
    })();

    /* related products (best-effort – silently skipped if the endpoint differs) */
    (async () => {
      try {
        const res = await API.get("/products");
        const list = Array.isArray(res.data) ? res.data : res.data?.products || [];
        if (!cancelled) setRelated(list.filter((p) => String(p.id) !== String(id)).slice(0, 4));
      } catch {
        /* ignore */
      }
    })();

    return () => { cancelled = true; };
  }, [id]);

  /* media list: images + optional video */
  const media = useMemo(() => {
    if (!product) return [];
    const list = (product.images || []).map((i) => ({ type: "image", url: i.image_url }));
    if (product.video_url) list.push({ type: "video", url: product.video_url });
    return list;
  }, [product]);

  const current = media[idx];
  const imageOnly = media.filter((m) => m.type === "image");

  const go = useCallback(
    (dir) => setIdx((i) => (media.length ? (i + dir + media.length) % media.length : 0)),
    [media.length]
  );

  /* the lightbox moves through photos only (images come first in media) */
  const goImage = useCallback(
    (dir) => setIdx((i) => (imageOnly.length ? (i + dir + imageOnly.length) % imageOnly.length : 0)),
    [imageOnly.length]
  );

  /* swipe on touch screens (RTL: swipe right = next) */
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
  };
  const swipeEnd = (e, move) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || media.length < 2) return;
    if ((window.visualViewport?.scale || 1) > 1.05) return; // user is pinch-zoomed
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) move(dx > 0 ? 1 : -1);
  };

  /* keyboard for lightbox */
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") goImage(1);
      if (e.key === "ArrowRight") goImage(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, goImage]);

  /* zoom lens */
  const handleMouseMove = (e) => {
    if (current?.type !== "image" || !imgRef.current || !lensRef.current) return;
    const img = imgRef.current;
    const lens = lensRef.current;
    const rect = img.getBoundingClientRect();
    const half = lens.offsetWidth / 2;

    /* object-fit: cover crops the photo, so work out its real size and offset */
    if (!img.naturalWidth) return;
    const scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const offX = (rect.width - w) / 2;
    const offY = (rect.height - h) / 2;

    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
    const x = clamp(e.clientX - rect.left, 0, rect.width);
    const y = clamp(e.clientY - rect.top, 0, rect.height);

    const zoom = 2.5;
    lens.style.left = `${x - half}px`;
    lens.style.top = `${y - half}px`;
    lens.style.backgroundImage = `url("${current.url}")`;
    lens.style.backgroundSize = `${w * zoom}px ${h * zoom}px`;
    lens.style.backgroundPosition = `${half - (x - offX) * zoom}px ${half - (y - offY) * zoom}px`;
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("تم نسخ الرابط ✓");
    } catch {
      showToast("تعذر نسخ الرابط");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: product.title, url: window.location.href }); } catch { /* cancelled */ }
    } else copyLink();
  };

  /* ───────── loading skeleton ───────── */
  if (!product) {
    return (
      <MainLayout>
        <style>{css}</style>
        <div className="pd-wrap">
          <div className="pd-container">
            <div className="pd-hero">
              <div className="pd-skel" style={{ aspectRatio: "3/4" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="pd-skel" style={{ height: 28, width: "30%" }} />
                <div className="pd-skel" style={{ height: 44, width: "85%" }} />
                <div className="pd-skel" style={{ height: 80 }} />
                <div className="pd-skel" style={{ height: 70 }} />
                <div className="pd-skel" style={{ height: 58 }} />
              </div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const categoryId = product.category_id ?? product.category?.id;
  const categoryName = product.category?.name || product.category_name || product.brand || "رجوع";
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/"));

  const descLines = parseDescription(product.description);
  const waLink = product.whatsapp_number
    ? `https://wa.me/${product.whatsapp_number}?text=${encodeURIComponent(
        `مرحباً، أريد طلب هذا المنتج:\n\n📌 المنتج: ${product.title}\n💰 السعر: ${fmtPrice(product.price)} DA\n\n🔗 الرابط:\n${window.location.href}`
      )}`
    : null;

  const specRows = [
    product.brand && ["العلامة التجارية", product.brand],
    product.color && ["اللون", product.color],
    product.size && ["المقاس", product.size],
    ["السعر", `${fmtPrice(product.price)} DA`],
  ].filter(Boolean);

  const chips = [
    product.brand && { icon: "🏷️", label: "العلامة", value: product.brand },
    product.color && { icon: "🎨", label: "اللون", value: product.color },
    product.size && { icon: "📏", label: "المقاس", value: product.size },
  ].filter(Boolean);

  return (
    <MainLayout>
      <style>{css}</style>

      <div className="pd-wrap">
        <div className="pd-container">

          {/* breadcrumb */}
          <nav className="pd-crumbs">
            <Link to="/">الرئيسية</Link>
            <span>›</span>
            {categoryId != null ? (
              <Link to={categoryRoute(categoryId)}>{categoryName}</Link>
            ) : (
              <button type="button" onClick={goBack}>{categoryName}</button>
            )}
            <span>›</span>
            <b>{product.title}</b>
          </nav>

          {/* ═════════ HERO ═════════ */}
          <section className="pd-hero">

            {/* gallery */}
            <div className="pd-gallery">
              {media.length > 1 && (
                <div className="pd-thumbs-col">
                  {media.map((m, i) =>
                    m.type === "image" ? (
                      <img key={i} src={m.url} alt="" className={`pd-thumb ${i === idx ? "active" : ""}`} onClick={() => setIdx(i)} />
                    ) : (
                      <div key={i} className={`pd-vthumb ${i === idx ? "active" : ""}`} onClick={() => setIdx(i)}>▶</div>
                    )
                  )}
                </div>
              )}

              <div className="pd-stage-wrap">
                <div
                  className="pd-stage"
                  style={{ "--ratio": ratios[current?.url] }}
                  onTouchStart={onTouchStart}
                  onTouchEnd={(e) => current?.type === "image" && swipeEnd(e, go)}
                  onMouseMove={handleMouseMove}
                  onMouseEnter={() => setZoomVisible(true)}
                  onMouseLeave={() => setZoomVisible(false)}
                >
                  {current?.type === "image" && (
                    <>
                      <img
                        ref={imgRef}
                        onLoad={(e) => {
                          const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                          // wide photos show whole; very tall ones are trimmed to 3:4
                          const r = Math.min(Math.max(w / h, 3 / 4), 16 / 9);
                          setRatios((old) => ({ ...old, [current.url]: r }));
                        }}
                        src={current.url}
                        alt={product.title}
                        className="pd-main-img"
                        draggable="false"
                        onClick={() => setLightbox(true)}
                      />
                      <div ref={lensRef} className="pd-lens" style={{ display: zoomVisible ? "block" : "none" }} />
                      <span className="pd-hint">🔍 اضغط للتكبير</span>
                    </>
                  )}
                  {current?.type === "video" && <video src={current.url} controls playsInline className="pd-main-video" />}
                  {!current && <span style={{ color: "#aaa" }}>لا توجد صورة</span>}

                  {media.length > 1 && (
                    <>
                      <button className="pd-arrow prev" onClick={() => go(-1)} aria-label="السابق">›</button>
                      <button className="pd-arrow next" onClick={() => go(1)} aria-label="التالي">‹</button>
                      <span className="pd-counter">{idx + 1} / {media.length}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* info */}
            <div className="pd-info">
              <div className="pd-badges">
                <span className="pd-badge green">● متوفر</span>
                {product.brand && <span className="pd-badge dark">{product.brand}</span>}
                <span className="pd-badge">توصيل متاح</span>
              </div>

              <h1 className="pd-title">{product.title}</h1>

              <div className="pd-price-box">
                <p className="pd-price">{fmtPrice(product.price)}<small>DA</small></p>
                <span className="pd-price-note">السعر بالدينار الجزائري</span>
              </div>

              {chips.length > 0 && (
                <div className="pd-chips">
                  {chips.map((c) => (
                    <div className="pd-chip" key={c.label}>
                      <span className="pd-chip-icon">{c.icon}</span>
                      <div>
                        <span className="pd-chip-label">{c.label}</span>
                        <span className="pd-chip-value">{c.value}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pd-cta-row">
                {waLink && (
                  <a href={waLink} target="_blank" rel="noreferrer" className="pd-cta">
                    <WA /> اطلب الآن عبر واتساب
                  </a>
                )}
                <button className="pd-ghost" onClick={share}>🔗 مشاركة</button>
              </div>

              <div className="pd-mini-trust">
                <div><span>🚚</span> توصيل لكل الولايات</div>
                <div><span>✅</span> منتج أصلي</div>
                <div><span>🔧</span> خدمة ما بعد البيع</div>
                <div><span>💬</span> رد سريع</div>
              </div>
            </div>
          </section>

          {/* ═════════ DETAILS TABS ═════════ */}
          {(descLines.length > 0 || specRows.length > 1) && (
            <section className="pd-section">
              <div className="pd-tabs">
                {descLines.length > 0 && (
                  <button className={`pd-tab ${tab === "desc" ? "active" : ""}`} onClick={() => setTab("desc")}>الوصف</button>
                )}
                <button className={`pd-tab ${tab === "specs" || descLines.length === 0 ? "active" : ""}`} onClick={() => setTab("specs")}>
                  المواصفات
                </button>
              </div>

              {tab === "desc" && descLines.length > 0 ? (
                <ul className="pd-desc-list">
                  {descLines.map((line, i) => (
                    <li key={i} className="pd-desc-item">
                      <span className="pd-check">✓</span>
                      {line}
                    </li>
                  ))}
                </ul>
              ) : (
                <table className="pd-table">
                  <tbody>
                    {specRows.map(([k, v]) => (
                      <tr key={k}><th>{k}</th><td>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          )}

          {/* ═════════ TRUST ═════════ */}
          <section className="pd-section">
            <h2 className="pd-section-title">لماذا World Bike؟</h2>
            <div className="pd-trust-grid">
              {TRUST.map((t) => (
                <div className="pd-trust-card" key={t.title}>
                  <div className="pd-trust-icon">{t.icon}</div>
                  <h4>{t.title}</h4>
                  <p>{t.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ═════════ HOW TO ORDER ═════════ */}
          <section className="pd-section">
            <h2 className="pd-section-title">كيف تطلب؟</h2>
            <div className="pd-steps">
              {STEPS.map((s) => (
                <div className="pd-step" key={s.n}>
                  <div className="pd-step-n">{s.n}</div>
                  <h4>{s.title}</h4>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ═════════ RELATED ═════════ */}
          {related.length > 0 && (
            <section className="pd-section">
              <h2 className="pd-section-title">منتجات قد تعجبك</h2>
              <div className="pd-related">
                {related.map((p) => (
                  <Link to={productRoute(p.id)} className="pd-rel-card" key={p.id}>
                    <img className="pd-rel-img" src={p.images?.[0]?.image_url || p.image_url || ""} alt={p.title} loading="lazy" />
                    <div className="pd-rel-body">
                      <h3 className="pd-rel-title">{p.title}</h3>
                      <span className="pd-rel-price">{fmtPrice(p.price)} DA</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* ═════════ SHOPS ═════════ */}
          <section className="pd-section">
            <h2 className="pd-section-title">📍 زورونا في المتجر</h2>
            <div className="pd-shops-grid">
              {SHOPS.map((shop) => (
                <a key={shop.name} href={shop.mapUrl} target="_blank" rel="noreferrer" className="pd-shop">
                  <div className="pd-shop-icon">🏪</div>
                  <div>
                    <span className="pd-shop-name">{shop.name}</span>
                    <span className="pd-shop-coords">{shop.coords}</span>
                    <span className="pd-shop-go">فتح في الخريطة ←</span>
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* ═════════ SOCIAL ═════════ */}
          <section className="pd-social">
            <div>
              <h3>تابعنا على منصات التواصل</h3>
              <p>آخر العروض والوصولات الجديدة</p>
            </div>
            <div className="pd-social-links">
              {SOCIAL.instagram && <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" className="pd-sbtn instagram"><IG /> Instagram</a>}
              {SOCIAL.tiktok && <a href={SOCIAL.tiktok} target="_blank" rel="noreferrer" className="pd-sbtn tiktok"><TT /> TikTok</a>}
              {SOCIAL.facebook && <a href={SOCIAL.facebook} target="_blank" rel="noreferrer" className="pd-sbtn facebook"><FB /> Facebook</a>}
              {product.whatsapp_number && (
                <a href={`https://wa.me/${product.whatsapp_number}`} target="_blank" rel="noreferrer" className="pd-sbtn whatsapp"><WA /> WhatsApp</a>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* sticky mobile order bar */}
      {waLink && (
        <div className="pd-sticky">
          <span className="pd-sticky-price">{fmtPrice(product.price)} DA</span>
          <a href={waLink} target="_blank" rel="noreferrer">📞 اطلب عبر واتساب</a>
        </div>
      )}

      {/* lightbox */}
      {lightbox && current?.type === "image" && (
        <div
          className="pd-lightbox"
          onClick={() => setLightbox(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={(e) => swipeEnd(e, goImage)}
        >
          <button className="pd-lb-btn pd-lb-close" onClick={() => setLightbox(false)}>✕</button>
          {imageOnly.length > 1 && (
            <>
              <button className="pd-lb-btn pd-lb-prev" onClick={(e) => { e.stopPropagation(); goImage(-1); }}>›</button>
              <button className="pd-lb-btn pd-lb-next" onClick={(e) => { e.stopPropagation(); goImage(1); }}>‹</button>
            </>
          )}
          <img src={current.url} alt={product.title} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {toast && <div className="pd-toast">{toast}</div>}
    </MainLayout>
  );
}