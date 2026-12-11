import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UtensilsCrossed, X } from "lucide-react";
import { HomePage } from "../../restaurants/HomePage";

export function SlideAuthDrawer({ title, subtitle, children }) {
  const navigate = useNavigate();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  function handleClose() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") {
        handleClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <div className="relative">
      {/* Background Home Page preview */}
      <div className="pointer-events-none select-none" aria-hidden="true">
        <HomePage />
      </div>

      {/* Dark Backdrop + Right Slide-In Panel */}
      <div
        className={`fixed inset-0 z-50 flex justify-end bg-black/50 transition-opacity duration-300 ${
          entered ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => e.stopPropagation()}
          className={`flex h-full w-full flex-col overflow-y-auto bg-white p-6 shadow-2xl transition-transform duration-300 ease-out sm:w-[480px] sm:p-10 ${
            entered ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Top Row: Close (X) left + FoodHub orange visual right */}
          <div className="flex items-start justify-between">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#1F2937] transition-colors hover:bg-orange-50 hover:text-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30 cursor-pointer"
              aria-label="Close panel"
            >
              <X className="h-6 w-6" />
            </button>

            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#F97316] to-amber-400 p-1 shadow-md">
              <img
                src="/images/hero-feast.jpg"
                alt="FoodHub"
                className="h-full w-full rounded-full object-cover"
              />
              <span className="absolute -bottom-1 -left-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#F97316] shadow-sm">
                <UtensilsCrossed className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* Heading & Switch Link */}
          <div className="mt-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1F2937]">{title}</h1>
            {subtitle && <div className="mt-1.5 text-sm text-[#6B7280]">{subtitle}</div>}
            <div className="mt-4 h-0.5 w-10 rounded-full bg-[#1F2937]" />
          </div>

          {/* Form Body */}
          <div className="mt-7 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
