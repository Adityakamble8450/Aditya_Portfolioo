import React, { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
// import { Suspense } from 'react'
import Navbar from "./Componats/Navbar";
import Herosection from "./Componats/Herosection";
import Footer from "./Componats/Footer/Footer";
import ProjectPage from "./Componats/Pages/ProjectPage";
import LocomotiveScroll from "locomotive-scroll";
import AboutUs from "./Componats/Pages/About";
import Dashboard from "./Componats/Pages/Dashboard";

const App = () => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith("/dashboard");

  useEffect(() => {
    const isDesktop = window.innerWidth > 768; // Check if it's desktop view
    if (isDesktop && typeof Shery !== "undefined") {
      Shery.mouseFollower({
        skew: true,
        ease: "cubic-bezier(0.23, 1, 0.320, 1)",
        duration: 1,
      });
    }
  }, []);
  useEffect(() => {
    if (isDashboardRoute) {
      return undefined;
    }

    const scroll = new LocomotiveScroll();

    return () => {
      if (scroll?.destroy) {
        scroll.destroy();
      }
    };
  }, [isDashboardRoute]);

  return (
    <div className="w-full min-h-screen bg-[#030712]">
      <div className="hidden md:block border-b-2  bg-primary z-[10000] w-full top-0 h-full right-0  fixed animate"></div>

      <div className="z-[5]">
        {!isDashboardRoute ? <Navbar /> : null}
        <Routes>
          <Route path="/" element={<Herosection />} />
          <Route path="/projects" element={<ProjectPage />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
        {!isDashboardRoute ? <Footer /> : null}
      </div>
    </div>
  );
};

export default App;
