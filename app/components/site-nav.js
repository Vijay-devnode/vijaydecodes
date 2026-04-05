"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/roadmap", label: "Roadmap", icon: "roadmap" },
  { href: "/sketchboard", label: "Sketchboard", icon: "sketch" }
];

function NavIcon({ type }) {
  if (type === "home") {
    return (
      <svg className="site-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 11.5 12 5l8 6.5" />
        <path d="M7.5 10.5V19h9v-8.5" />
      </svg>
    );
  }

  if (type === "roadmap") {
    return (
      <svg className="site-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="6" cy="6" r="2" />
        <circle cx="18" cy="12" r="2" />
        <circle cx="8" cy="18" r="2" />
        <path d="M8 6h8m2 2v2m-1 3-7 4" />
      </svg>
    );
  }

  return (
    <svg className="site-nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 17 17 4l3 3L7 20H4z" />
      <path d="M14.5 6.5 17.5 9.5" />
    </svg>
  );
}

export default function SiteNav() {
  const pathname = usePathname();
  const navRef = useRef(null);
  const dragRef = useRef(null);
  const dragListenersRef = useRef({ move: null, up: null });
  const [expanded, setExpanded] = useState(false);
  const [position, setPosition] = useState({ x: 24, y: 24 });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("floating-nav-position");
      if (!saved) {
        return;
      }

      const parsed = JSON.parse(saved);
      if (typeof parsed?.x === "number" && typeof parsed?.y === "number") {
        setPosition({ x: parsed.x, y: parsed.y });
      }
    } catch {
      // Ignore invalid local storage values.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("floating-nav-position", JSON.stringify(position));
    } catch {
      // Ignore local storage write errors (private mode / quota).
    }
  }, [position]);

  const clampPosition = (nextX, nextY) => {
    const element = navRef.current;
    const width = element?.offsetWidth ?? 58;
    const height = element?.offsetHeight ?? 58;
    const maxX = Math.max(8, window.innerWidth - width - 8);
    const maxY = Math.max(8, window.innerHeight - height - 8);

    return {
      x: Math.min(Math.max(8, nextX), maxX),
      y: Math.min(Math.max(8, nextY), maxY)
    };
  };

  const handleDragStart = (event) => {
    event.preventDefault();

    if (dragListenersRef.current.move) {
      window.removeEventListener("pointermove", dragListenersRef.current.move);
    }
    if (dragListenersRef.current.up) {
      window.removeEventListener("pointerup", dragListenersRef.current.up);
      window.removeEventListener("pointercancel", dragListenersRef.current.up);
    }

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y
    };

    const onMove = (moveEvent) => {
      if (!dragRef.current || moveEvent.pointerId !== dragRef.current.pointerId) {
        return;
      }

      const next = clampPosition(
        dragRef.current.originX + (moveEvent.clientX - dragRef.current.startX),
        dragRef.current.originY + (moveEvent.clientY - dragRef.current.startY)
      );
      setPosition(next);
    };

    const onUp = (upEvent) => {
      if (!dragRef.current || upEvent.pointerId !== dragRef.current.pointerId) {
        return;
      }

      dragRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dragListenersRef.current = { move: null, up: null };
    };

    dragListenersRef.current = { move: onMove, up: onUp };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  useEffect(() => {
    const handleResize = () => {
      setPosition((current) => clampPosition(current.x, current.y));
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (dragListenersRef.current.move) {
        window.removeEventListener("pointermove", dragListenersRef.current.move);
      }
      if (dragListenersRef.current.up) {
        window.removeEventListener("pointerup", dragListenersRef.current.up);
        window.removeEventListener("pointercancel", dragListenersRef.current.up);
      }
    };
  }, []);

  return (
    <nav
      ref={navRef}
      className={`site-nav site-nav-floating ${expanded ? "expanded" : ""}`}
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      aria-label="Primary"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <button
        type="button"
        className="site-nav-toggle"
        aria-label="Move or open page navigation"
        onPointerDown={handleDragStart}
        onClick={() => setExpanded((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>

      <div className="site-nav-items">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`site-nav-link ${active ? "active" : ""}`}
              aria-label={link.label}
              title={link.label}
            >
              <NavIcon type={link.icon} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
