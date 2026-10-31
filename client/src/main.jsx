import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Toaster } from "react-hot-toast";
import { registerSW } from "virtual:pwa-register";
import App from "./App.jsx";
import { VisitProvider } from "./context/VisitContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";


import "./index.css";

registerSW({ immediate: true });

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <VisitProvider>
          <App />
          <Toaster position="bottom-center" />
        </VisitProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);