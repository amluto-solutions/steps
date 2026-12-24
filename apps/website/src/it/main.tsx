import "../styles.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { startPage } from "../i18n";

import { ItGuide } from "./ItGuide";

const root = document.getElementById("root");
// The page's words first (src/i18n.tsx), or the first visit's move to the browser's language.
if (root && (await startPage("it"))) {
  createRoot(root).render(
    <StrictMode>
      <ItGuide />
    </StrictMode>,
  );
}
