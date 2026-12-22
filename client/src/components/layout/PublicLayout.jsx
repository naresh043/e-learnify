import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar";
import Footer from "../common/Footer";

export default function PublicLayout({ variant = "default" }) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <Navbar variant={variant} />
      <main style={{ flex: 1, width: "100%" }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
