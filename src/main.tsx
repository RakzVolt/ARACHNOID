import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import GameShell from "./components/GameShell";
import { bootEngine } from "./boot";

// Engine mencari elemen lewat ID, jadi markup harus sudah ada di DOM sebelum skripnya jalan.
const root = createRoot(document.body);
flushSync(() => {
  root.render(
    <StrictMode>
      <GameShell />
    </StrictMode>,
  );
});

bootEngine().catch((err: unknown) => {
  console.error(err);
  document.body.className = "err";
});
