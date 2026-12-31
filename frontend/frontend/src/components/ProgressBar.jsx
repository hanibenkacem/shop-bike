import { useSyncExternalStore } from "react";
import { subscribe, getProgress } from "../utils/progress";

const css = `
  .pb-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0,0,0,0.45);
    font-family: 'Cairo', sans-serif;
    direction: rtl;
  }
  .pb-card {
    width: 100%;
    max-width: 360px;
    background: #fff;
    color: #111;
    border-radius: 16px;
    padding: 20px 22px;
  }
  .pb-head { display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 10px; }
  .pb-track { height: 10px; background: #eee; border-radius: 20px; overflow: hidden; }
  .pb-fill { height: 100%; background: #F5420A; border-radius: 20px; transition: width 0.2s linear; }
`;

export default function ProgressBar() {
  const { visible, percent } = useSyncExternalStore(subscribe, getProgress);
  if (!visible) return null;

  return (
    <div className="pb-overlay">
      <style>{css}</style>
      <div className="pb-card">
        <div className="pb-head">
          <span>{percent === 100 ? "تم بنجاح" : "جارٍ التنفيذ..."}</span>
          <span dir="ltr">{percent}%</span>
        </div>
        <div
          className="pb-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="pb-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </div>
  );
}