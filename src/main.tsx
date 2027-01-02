//アプリの起点（Appを画面に描画し、全体で使う設定で包む）

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* BrowserRouter：URLのパスに応じてルーティングするための仕組み */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
