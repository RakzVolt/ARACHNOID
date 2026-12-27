import type { CSSProperties } from "react";

export default function RotLayer() {
  return (
    <div id="rot">
      {" "}
      <div>
        <svg viewBox="0 0 32 32" width="72" height="72" style={{ display: "block", margin: "0 auto 14px", animation: "rotp 1.6s ease-in-out infinite" } as CSSProperties}>
          <rect x="9" y="3" width="14" height="26" rx="3.5" fill="none" stroke="#fff" strokeWidth="2.4" />
          <path d="M14 25h4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        {"Putar layar ke mode landscape"}
        <br />
        <small style={{ fontWeight: "400", opacity: ".7" } as CSSProperties}>
          {"Game ini hanya untuk landscape"}
        </small>
      </div>
      {" "}
    </div>
  );
}
