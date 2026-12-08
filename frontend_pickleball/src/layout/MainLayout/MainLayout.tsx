import { Box } from "@mui/material";
import type { ReactNode } from "react";
import Header from "../Header/Header";
import Footer from "../Footer/Footer";

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1}}>
        {children}
      </Box>
      <Footer />
      {/* ChatWidget được render một lần trong Routers.tsx để không bị unmount khi chuyển trang */}
    </Box>
  );
};

export default MainLayout;