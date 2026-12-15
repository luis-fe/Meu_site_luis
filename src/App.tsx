import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ToastProvider } from "./components/ui/Toast";
import { ThemeProvider } from "./theme/ThemeContext";
import { Home } from "./pages/Home";
import { BaseConhecimento } from "./pages/BaseConhecimento";
import { HqConhecimento } from "./pages/HqConhecimento";
import { HqLeitor } from "./pages/HqLeitor";

export default function App() {
  return (
    <ToastProvider>
      <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="estudos/base-conhecimento" element={<BaseConhecimento />} />
            <Route path="estudos/hq-conhecimento" element={<HqConhecimento />} />
            <Route path="estudos/hq-conhecimento/:slug" element={<HqLeitor />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </ThemeProvider>
    </ToastProvider>
  );
}
