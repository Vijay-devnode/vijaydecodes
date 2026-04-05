"use client";

import { useMemo, useRef, useState } from "react";
import styles from "./roadmap.module.css";

const dsaNodes = [
  { id: "basics", label: "Learn the basics", x: 33, y: 2, w: 18, h: 6 },
  { id: "sorting", label: "Learn Important Sorting Techniques", x: 10, y: 16, w: 20, h: 6 },
  { id: "arrays", label: "Solve Problems on Arrays", x: 36, y: 16, w: 20, h: 6 },
  { id: "binary-search", label: "Binary Search", x: 63, y: 16, w: 16, h: 6 },
  { id: "strings", label: "Strings", x: 6, y: 32, w: 14, h: 6 },
  { id: "linked-list", label: "Learn LinkedList", x: 24, y: 32, w: 16, h: 6 },
  { id: "recursion", label: "Recursion", x: 44, y: 32, w: 14, h: 6 },
  { id: "bit", label: "Bit Manipulation", x: 62, y: 32, w: 14, h: 6 },
  { id: "stacks-queues", label: "Stack and Queues", x: 14, y: 48, w: 16, h: 6 },
  { id: "sliding-two-pointer", label: "Sliding Window & Two Pointer", x: 34, y: 48, w: 20, h: 6 },
  { id: "heaps", label: "Heaps", x: 58, y: 48, w: 12, h: 6 },
  { id: "greedy", label: "Greedy Algorithms", x: 38, y: 62, w: 16, h: 6 },
  { id: "binary-trees", label: "Binary Trees", x: 9, y: 76, w: 18, h: 6 },
  { id: "bst", label: "Binary Search Trees", x: 30, y: 76, w: 18, h: 6 },
  { id: "graphs", label: "Graphs", x: 51, y: 76, w: 14, h: 6 },
  { id: "dp", label: "Dynamic Programming", x: 68, y: 76, w: 20, h: 6 },
  { id: "tries", label: "Tries", x: 42, y: 90, w: 14, h: 6 }
];

const dsaLinks = [
  ["basics", "sorting"],
  ["basics", "arrays"],
  ["basics", "binary-search"],
  ["sorting", "strings"],
  ["arrays", "linked-list"],
  ["arrays", "recursion"],
  ["binary-search", "bit"],
  ["strings", "stacks-queues"],
  ["linked-list", "stacks-queues"],
  ["recursion", "sliding-two-pointer"],
  ["bit", "heaps"],
  ["stacks-queues", "greedy"],
  ["sliding-two-pointer", "greedy"],
  ["heaps", "greedy"],
  ["greedy", "binary-trees"],
  ["greedy", "bst"],
  ["heaps", "graphs"],
  ["binary-trees", "bst"],
  ["binary-trees", "tries"],
  ["bst", "graphs"],
  ["graphs", "dp"],
  ["dp", "tries"]
];

const systemDesignNodes = [
  { id: "sd-basics", label: "Basics", x: 35, y: 2, w: 18, h: 6 },
  { id: "load-balancing", label: "Load Balancing", x: 8, y: 16, w: 18, h: 6 },
  { id: "datastores", label: "DataStores", x: 31, y: 16, w: 16, h: 6 },
  { id: "consistency", label: "Consistency vs. Availability", x: 52, y: 16, w: 24, h: 6 },
  { id: "message-queues", label: "Message Queues", x: 8, y: 30, w: 18, h: 6 },
  { id: "caching", label: "Caching", x: 31, y: 30, w: 14, h: 6 },
  { id: "microservices", label: "Microservices", x: 50, y: 30, w: 16, h: 6 },
  { id: "devops", label: "DevOps Concepts", x: 70, y: 30, w: 18, h: 6 },
  { id: "api-gateways", label: "API Gateways", x: 12, y: 45, w: 16, h: 6 },
  { id: "auth", label: "Authentication Mechanisms", x: 34, y: 45, w: 24, h: 6 },
  { id: "tradeoffs", label: "System Design Tradeoffs", x: 60, y: 45, w: 22, h: 6 },
  { id: "practice", label: "Practice Problems", x: 29, y: 62, w: 18, h: 6 },
  { id: "additional-resources", label: "Additional Resources", x: 52, y: 62, w: 22, h: 6 }
];

const systemDesignLinks = [
  ["sd-basics", "load-balancing"],
  ["sd-basics", "datastores"],
  ["sd-basics", "consistency"],
  ["load-balancing", "message-queues"],
  ["datastores", "caching"],
  ["consistency", "microservices"],
  ["consistency", "devops"],
  ["message-queues", "api-gateways"],
  ["caching", "auth"],
  ["microservices", "tradeoffs"],
  ["devops", "tradeoffs"],
  ["api-gateways", "practice"],
  ["auth", "practice"],
  ["tradeoffs", "practice"],
  ["tradeoffs", "additional-resources"],
  ["practice", "additional-resources"]
];

const ROADMAPS = {
  dsa: { label: "DSA", nodes: dsaNodes, links: dsaLinks },
  system: { label: "System Design", nodes: systemDesignNodes, links: systemDesignLinks }
};

function connectorPath(from, to) {
  const startX = from.x + from.w / 2;
  const startY = from.y + from.h;
  const endX = to.x + to.w / 2;
  const endY = to.y;
  const dy = endY - startY;
  const c1y = startY + dy * 0.55;
  const c2y = endY - dy * 0.45;

  return `M ${startX} ${startY} C ${startX} ${c1y}, ${endX} ${c2y}, ${endX} ${endY}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export default function RoadmapPage() {
  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const [track, setTrack] = useState("dsa");
  const [nodes, setNodes] = useState(ROADMAPS.dsa.nodes);
  const [zoom, setZoom] = useState(1);
  const [viewport, setViewport] = useState({ x: 0, y: 0 });
  const [theme, setTheme] = useState("dark");

  const activeRoadmap = ROADMAPS[track];
  const links = activeRoadmap.links;
  const nodeById = useMemo(() => Object.fromEntries(nodes.map((node) => [node.id, node])), [nodes]);

  const updateZoom = (nextZoom) => {
    setZoom(clamp(nextZoom, 0.5, 2));
  };

  const selectTrack = (nextTrack) => {
    if (nextTrack === track) {
      return;
    }
    setTrack(nextTrack);
    setNodes(ROADMAPS[nextTrack].nodes);
    setZoom(1);
    setViewport({ x: 0, y: 0 });
    dragRef.current = null;
  };

  const handleWheel = (event) => {
    event.preventDefault();
    const factor = event.deltaY > 0 ? 0.92 : 1.08;
    updateZoom(zoom * factor);
  };

  const handleCanvasPointerDown = (event) => {
    if (!canvasRef.current) {
      return;
    }

    dragRef.current = {
      kind: "pan",
      startX: event.clientX,
      startY: event.clientY,
      originX: viewport.x,
      originY: viewport.y
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleNodePointerDown = (event, node) => {
    if (!canvasRef.current) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const rect = canvasRef.current.getBoundingClientRect();

    dragRef.current = {
      kind: "node",
      id: node.id,
      startX: event.clientX,
      startY: event.clientY,
      originX: node.x,
      originY: node.y,
      width: node.w,
      height: node.h,
      canvasWidth: rect.width,
      canvasHeight: rect.height,
      zoom
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }

    if (drag.kind === "pan") {
      setViewport({
        x: drag.originX + (event.clientX - drag.startX),
        y: drag.originY + (event.clientY - drag.startY)
      });
      return;
    }

    const deltaXPercent = ((event.clientX - drag.startX) / (drag.canvasWidth * drag.zoom)) * 100;
    const deltaYPercent = ((event.clientY - drag.startY) / (drag.canvasHeight * drag.zoom)) * 100;
    const nextX = Math.max(0, Math.min(100 - drag.width, drag.originX + deltaXPercent));
    const nextY = Math.max(0, Math.min(100 - drag.height, drag.originY + deltaYPercent));

    setNodes((current) =>
      current.map((item) => (item.id === drag.id ? { ...item, x: nextX, y: nextY } : item))
    );
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <main className={`${styles.page} ${theme === "light" ? styles.light : styles.dark}`}>
      <section
        ref={canvasRef}
        className={styles.canvas}
        aria-label={`${activeRoadmap.label} roadmap`}
        onWheel={handleWheel}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className={styles.controls}>
          <div className={styles.trackSwitch}>
            <button
              type="button"
              className={track === "dsa" ? styles.activeTrack : ""}
              onClick={() => selectTrack("dsa")}
            >
              DSA
            </button>
            <button
              type="button"
              className={track === "system" ? styles.activeTrack : ""}
              onClick={() => selectTrack("system")}
            >
              System Design
            </button>
          </div>
          <button type="button" onClick={() => updateZoom(zoom - 0.1)}>-</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => updateZoom(zoom + 0.1)}>+</button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setViewport({ x: 0, y: 0 });
            }}
          >
            Reset
          </button>
          <button type="button" onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}>
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>

        <div
          className={styles.viewport}
          style={{ transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${zoom})` }}
          onPointerDown={handleCanvasPointerDown}
        >
          <svg className={styles.links} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {links.map(([fromId, toId]) => {
              const from = nodeById[fromId];
              const to = nodeById[toId];

              if (!from || !to) {
                return null;
              }

              return <path key={`${fromId}-${toId}`} d={connectorPath(from, to)} />;
            })}
          </svg>

          {nodes.map((node) => (
            <article
              key={node.id}
              className={styles.node}
              style={{ left: `${node.x}%`, top: `${node.y}%`, width: `${node.w}%`, height: `${node.h}%` }}
              onPointerDown={(event) => handleNodePointerDown(event, node)}
            >
              <h2>{node.label}</h2>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
