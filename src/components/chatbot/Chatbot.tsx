"use client";

import React, { Suspense, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import ChatLauncher from "./ChatLauncher";

// Lazy-load chat window to avoid blocking initial page render
const ChatWindow = dynamic(() => import("./ChatWindow"), {
  ssr: false,
});

function ChatbotInner() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Hide chatbot inside CMS console and offset above mobile sticky CTA on destination detail pages
  const isAdminRoute = pathname?.startsWith("/admin");
  const hasMobileStickyBar =
    Boolean(pathname?.startsWith("/destinations/")) && pathname !== "/destinations";

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setIsMinimized(false);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setIsMinimized(false);
  }, []);

  const handleMinimize = useCallback(() => {
    setIsMinimized(true);
    setIsOpen(false);
  }, []);

  const handleLauncherClick = () => {
    if (isOpen) {
      handleClose();
    } else {
      handleOpen();
    }
  };

  if (isAdminRoute) return null;

  return (
    <>
      {/* Floating Launcher — sits cleanly below open modals (z-[45]) and clears mobile destination bar */}
      <div
        className={`fixed right-4 sm:right-6 z-[45] transition-all duration-200 ${
          hasMobileStickyBar ? "bottom-20 lg:bottom-6" : "bottom-6"
        }`}
      >
        {/* Greeting tooltip — shown before first open on >= 640px screens so mobile bottom CTAs stay unobstructed */}
        {!isOpen && !isMinimized && (
          <div
            className="
              hidden sm:block
              absolute bottom-16 right-0
              bg-black border border-white/10
              text-white text-xs font-body font-medium
              px-3 py-2 rounded-xl
              shadow-xl whitespace-nowrap
              animate-in fade-in slide-in-from-bottom-2 duration-500
              pointer-events-none
            "
            role="tooltip"
          >
            👋 Need travel help?
            {/* Arrow */}
            <span className="absolute -bottom-1.5 right-5 w-3 h-3 bg-black border-r border-b border-white/10 rotate-45 block" />
          </div>
        )}

        <ChatLauncher isOpen={isOpen} onClick={handleLauncherClick} />
      </div>

      {/* Chat Window — rendered when open (lazy) */}
      {isOpen && (
        <ChatWindow
          onClose={handleClose}
          onMinimize={handleMinimize}
          offsetForMobileBar={hasMobileStickyBar}
        />
      )}
    </>
  );
}

export default function Chatbot() {
  return (
    <Suspense fallback={null}>
      <ChatbotInner />
    </Suspense>
  );
}
