import type { CSSProperties } from "react";

export default function ErLayer() {
  return (
    <div id="er">
      {" "}
      <div>
        {" "}
        <b>
          {"Mesin 3D gagal dimuat"}
        </b>
        {" "}
        <p>
          {"Periksa koneksi internet, lalu coba lagi."}
        </p>
        {" "}
        <button onClick={() => location.reload()} className="btn" style={{ background: "var(--primary)", color: "var(--on-primary)" } as CSSProperties}>
          {" Coba lagi "}
        </button>
        {" "}
      </div>
      {" "}
    </div>
  );
}
