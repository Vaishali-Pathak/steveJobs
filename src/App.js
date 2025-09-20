import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const sections = [
  {
    id: "section-1",
    title: "Welcome",
    type: "text",
    content: "Welcome to our website.",
    height: 800,
    img: null,
    bg: "#ffffff",
  },
  {
    id: "section-2",
    title: "Mission",
    type: "text-image",
    content: "Our mission is to create beautiful web experiences...",
    height: 400,
    img: "https://picsum.photos/800/400?random=2",
    bg: "#f0f8ff",
  },
  {
    id: "section-3",
    title: "Gallery",
    type: "image",
    content: "We are a team of passionate developers and designers.",
    height: 640,
    img: "https://picsum.photos/800/400?random=10",
    bg: "#0089D0",
  },
  {
    id: "section-4",
    title: "About",
    type: "text",
    content: "We are a team of passionate developers and designers.",
    height: 400,
    img: null,
    bg: "#ffffff",
  },
  {
    id: "section-5",
    title: "Services",
    type: "text-image",
    content: "We provide front-end development, UI/UX design, and consulting.",
    height: 560,
    img: "https://picsum.photos/800/400?random=22",
    bg: "#1da1f2",
  },
  {
    id: "section-6",
    title: "Portfolio",
    type: "image",
    content: "",
    height: 560,
    img: "https://picsum.photos/800/400?random=6",
    bg: "#fafafa",
  },
  {
    id: "section-7",
    title: "Blog",
    type: "text-image",
    content: "Check out our latest articles.",
    height: 400,
    img: "https://picsum.photos/800/400?random=8",
    bg: "#f0f8ff",
  },
  {
    id: "section-8",
    title: "Testimonials",
    type: "text",
    content: "Our clients love our work!",
    height: 480,
    img: null,
    bg: "#1877f2",
  },
  {
    id: "section-9",
    title: "Footer",
    type: "text-image",
    content: "Thanks for visiting our website!",
    height: 500,
    img: "https://picsum.photos/800/400?random=10",
    bg: "#f0f8ff",
  },
  {
    id: "section-10",
    title: "Contact",
    type: "text",
    content: "Get in touch with us.",
    height: 320,
    img: null,
    bg: "#e0e0e0",
  },
];

function App() {
  const containerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  const [sectionProgress, setSectionProgress] = useState({});
  const [sectionProportions, setSectionProportions] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [showProgressBarDesktop, setShowProgressBarDesktop] = useState(false);
  const [showProgressBarMobile, setShowProgressBarMobile] = useState(false);
  const [activeSectionTitle, setActiveSectionTitle] = useState("");

  const progressBarHeight = 0.8 * window.innerHeight;
  const isMobile = window.innerWidth <= 768;

  // Measure section heights
  useEffect(() => {
    const measureProportions = () => {
      const heights = sections.map((sec) => {
        const el = document.getElementById(sec.id);
        return el ? el.offsetHeight : sec.height;
      });
      const total = heights.reduce((a, b) => a + b, 0);
      setSectionProportions(heights.map((h) => h / total));
    };

    window.addEventListener("load", measureProportions);
    setTimeout(measureProportions, 100);
    return () => window.removeEventListener("load", measureProportions);
  }, []);

  // Update progress on scroll (desktop only)
  useEffect(() => {
    if (isMobile) return;
    const container = containerRef.current;
    if (!container) return;

    const updateProgress = () => {
      const scrollTop = container.scrollTop;
      let progress = {};
      let cumulativeHeight = 0;

      sections.forEach((sec) => {
        const el = document.getElementById(sec.id);
        const secHeight = el ? el.offsetHeight : sec.height;

        if (scrollTop + container.clientHeight >= container.scrollHeight)
          progress[sec.id] = 100;
        else if (scrollTop >= cumulativeHeight + secHeight)
          progress[sec.id] = 100;
        else if (scrollTop > cumulativeHeight) {
          progress[sec.id] = ((scrollTop - cumulativeHeight) / secHeight) * 100;
          setActiveSectionTitle(sec.title);
        } else progress[sec.id] = 0;

        cumulativeHeight += secHeight;
      });

      setSectionProgress(progress);
    };

    const handleScrollVisibility = () => {
      setShowProgressBarDesktop(true);
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(
        () => setShowProgressBarDesktop(false),
        1200
      );
    };

    container.addEventListener("scroll", updateProgress);
    container.addEventListener("scroll", handleScrollVisibility);
    updateProgress();

    return () => {
      container.removeEventListener("scroll", updateProgress);
      container.removeEventListener("scroll", handleScrollVisibility);
    };
  }, [sectionProportions, isMobile]);

  // Drag handlers
  const handleMouseDown = (e) => setIsDragging(true);
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const bar = e.currentTarget;
    const rect = bar.getBoundingClientRect();
    const percent = Math.min(
      Math.max((e.clientY - rect.top) / rect.height, 0),
      1
    );
    const container = containerRef.current;
    if (container)
      container.scrollTo({
        top: percent * (container.scrollHeight - container.clientHeight),
        behavior: "auto",
      });
  };
  const handleMouseUp = () => setIsDragging(false);

  // Scroll to section on click
  const scrollToSection = (id) => {
    const container = containerRef.current;
    const target = document.getElementById(id);
    if (container && target)
      container.scrollTo({ top: target.offsetTop, behavior: "smooth" });
  };

  return (
    <div className="app-wrapper">
      <div className="app">
        {/* Burger menu for mobile */}
        {isMobile && (
          <button
            className="burger-menu"
            onClick={() => setShowProgressBarMobile((prev) => !prev)}
          >
            ☰
          </button>
        )}

        {/* Progress Bar */}
        <div
          className={`progress-bar ${
            showProgressBarDesktop || showProgressBarMobile ? "visible" : ""
          }`}
          tabIndex="0"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeaveCapture={handleMouseUp}
        >
          <div className="active-section-title">{activeSectionTitle}</div>

          {sections.map((sec, index) => {
            const heightRatio = sectionProportions[index] || 0;
            const isActive = (sectionProgress[sec.id] || 0) > 0;
            return (
              <div
                key={sec.id}
                className="progress-segment-container"
                style={{ height: `${heightRatio * progressBarHeight}px` }}
              >
                <span className={`segment-label ${isActive ? "active" : ""}`}>
                  {sec.title}
                </span>
                <div
                  className="progress-segment"
                  onClick={() => scrollToSection(sec.id)}
                >
                  <div
                    className="segment-fill"
                    style={{ height: `${sectionProgress[sec.id] || 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="scroll-container" ref={containerRef}>
          {sections.map((sec) => (
            <div
              key={sec.id}
              id={sec.id}
              className={`section section-${sec.type}`}
              style={{ backgroundColor: sec.bg }}
            >
              {sec.type === "text" && (
                <div className="text-block">
                  <h2>{sec.title}</h2>
                  <p>{sec.content}</p>
                </div>
              )}
              {sec.type === "image" && (
                <div
                  className="image-block"
                  style={{
                    backgroundImage: `url(${sec.img})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    height: sec.height,
                  }}
                />
              )}
              {sec.type === "text-image" && (
                <div
                  className="text-image-block"
                  style={{ height: sec.height }}
                >
                  <div className="text-left">
                    <h2>{sec.title}</h2>
                    <p>{sec.content}</p>
                  </div>
                  <div
                    className="image-right"
                    style={{
                      backgroundImage: `url(${sec.img})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
