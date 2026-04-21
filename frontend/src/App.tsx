import { BrowserRouter, NavLink, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { Users, FileText } from "lucide-react";
import { UsersPage } from "./pages/UsersPage";
import { PostsPage } from "./pages/PostsPage";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="layout">
          <aside className="sidebar">
            <div className="sidebar-logo">
              <span className="logo-icon">⚡</span>
              <span className="logo-text">DummyApp</span>
            </div>
            <nav className="sidebar-nav">
              <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? "nav-item-active" : ""}`}>
                <Users size={16} /> Users
              </NavLink>
              <NavLink to="/posts" className={({ isActive }) => `nav-item ${isActive ? "nav-item-active" : ""}`}>
                <FileText size={16} /> Posts
              </NavLink>
            </nav>
            <div className="sidebar-footer">
              <a 
                href="http://localhost:8000/docs" 
                target="_blank" 
                rel="noopener noreferrer"
                className="docs-link"
              >
                API Docs ↗
              </a>
            </div>
          </aside>
          <main className="content">
            <Routes>
              <Route path="/" element={<Navigate to="/users" replace />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/posts" element={<PostsPage />} />
            </Routes>
          </main>
        </div>
        <Toaster position="top-right" toastOptions={{ style: { background: "#1e1e2e", color: "#cdd6f4", border: "1px solid #313244" } }} />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
