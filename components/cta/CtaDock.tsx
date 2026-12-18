"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { useContent } from "@/components/cms/ContentProvider";
import { openLead } from "./LeadModal";

/** CTAs persistentes en toda la web: aparecen al scrollear y se esconden cerca del footer. */
export function CtaDock() {
  const pathname = usePathname();
  const { ctas } = useContent();
  const [show, setShow] = useState(false);

  useEffect(() => {
    let footerVisible = false;
    const footer = document.querySelector("footer");
    const io = footer
      ? new IntersectionObserver(([e]) => {
          footerVisible = e.isIntersecting;
          update();
        })
      : null;
    if (footer) io!.observe(footer);
    function update() {
      setShow(window.scrollY > 420 && !footerVisible);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      io?.disconnect();
    };
  }, [pathname]);

  const isFicha = pathname.includes("/propiedad/");
  if (pathname === "/" || pathname.startsWith("/ficha-pdf")) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className={`no-print fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6 ${isFicha ? "max-lg:hidden" : ""}`}
        >
          <div className="flex items-center gap-1 rounded-full bg-ink/90 p-1.5 shadow-[0_20px_50px_-15px_rgb(0_0_0/0.5)] ring-1 ring-white/10 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => openLead("buscar")}
              className="group inline-flex h-11 items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-white transition-colors hover:bg-white/10 sm:px-5 sm:text-sm"
            >
              <Icon name="search" size={16} className="text-naranja" />
              <span className="max-sm:hidden">{ctas.buscar.boton}</span>
              <span className="hidden max-sm:inline">Buscar propiedad</span>
            </button>
            <button
              type="button"
              onClick={() => openLead("tasar")}
              className="relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-full bg-naranja px-4 text-[13px] font-semibold text-ink transition-colors hover:bg-white sm:px-5 sm:text-sm"
            >
              <span aria-hidden="true" className="absolute inset-0 -translate-x-full animate-[shine_4.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/45 to-transparent" />
              <Icon name="coin" size={16} className="relative" />
              <span className="relative max-sm:hidden">{ctas.tasar.boton}</span>
              <span className="relative hidden max-sm:inline">Tasá hoy</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
