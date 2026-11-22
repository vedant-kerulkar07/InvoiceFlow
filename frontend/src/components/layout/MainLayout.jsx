
import { Outlet } from "react-router-dom";

import Topbar from "../common/Topbar";
import Footer from "../common/Footer";
import InvoiceAssistant from "../ai/InvoiceAssistant";

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Topbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      {/* Floating AI assistant across dashboard pages */}
      <InvoiceAssistant />
    </div>
  );
};

export default MainLayout;
