import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import AppHeader from "../components/AppHeader";

export default function AppLayout() {
  const location = useLocation();
  const noPad = location.pathname === "/ai-tutor";

  return (
    <div className="flex min-h-screen bg-page">
      <Sidebar />
      <div className="ml-[236px] flex-1 flex flex-col min-w-0">
        <AppHeader />
        <div className={noPad ? "flex-1" : "flex-1 p-6"}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}