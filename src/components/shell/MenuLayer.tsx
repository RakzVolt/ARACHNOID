import type { CSSProperties } from "react";

export default function MenuLayer() {
  return (
    <div id="menu">
      {" "}
      <div className="view">
        {" "}
        <div>
          {" "}
          <h1>
            {"ARACHNOID"}
          </h1>
          {" "}
          <p>
            {"Robot laba-laba di dungeon"}
          </p>
          {" "}
          <span id="ps" className="chip tc" style={{ marginTop: "8px" } as CSSProperties}>
            {"Atraksi · Berjalan"}
          </span>
          {" "}
        </div>
        {" "}
        <div id="kv" />
        {" "}
      </div>
      {" "}
      <div className="panel">
        {" "}
        <div className="grab" />
        {" "}
        <div id="pc" />
        {" "}
      </div>
      {" "}
      <div className="ft">
        {" "}
        <button id="go">
          <i data-i="portal" />
          {"Masuk dunia"}
        </button>
        {" "}
      </div>
      {" "}
    </div>
  );
}
