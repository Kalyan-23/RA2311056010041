import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { log } from "../../logging_middleware/logger";
import { PriorityDeskPage } from "./page/PriorityDeskPage";
import { SignalsStreamPage } from "./page/SignalsStreamPage";
import { SeenRegistryProvider } from "./state/SeenRegistry";
import { pulseTheme } from "./style/theme";
import "./style/global.css";

function CampusPulseRoot() {
  React.useEffect(() => {
    log("frontend", "info", "component", "CampusPulseRoot mounted.");

    return () => {
      log("frontend", "info", "component", "CampusPulseRoot unmounted.");
    };
  }, []);

  return (
    <ThemeProvider theme={pulseTheme}>
      <CssBaseline />
      <SeenRegistryProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SignalsStreamPage />} />
            <Route path="/priority" element={<PriorityDeskPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SeenRegistryProvider>
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CampusPulseRoot />
  </React.StrictMode>,
);

