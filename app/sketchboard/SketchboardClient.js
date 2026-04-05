"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const canvasWidth = 1500;
const canvasHeight = 900;
const defaultViewport = { x: 28, y: 92 };
const pencilStrokeWidth = 3;
const eraserRadius = 16;
const zoomLevels = [70, 85, 100, 115, 130];
const menuBackgrounds = ["#0b0d14", "#10131d", "#151514", "#161a25", "#1f2230"];

const tools = [
  { id: "hand", label: "Hand", triggerKeys: ["h"], shortcut: null },
  { id: "select", label: "Select", triggerKeys: ["1", "v"], shortcut: "1" },
  { id: "rectangle", label: "Rectangle", triggerKeys: ["2", "r"], shortcut: "2" },
  { id: "diamond", label: "Diamond", triggerKeys: ["3", "d"], shortcut: "3" },
  { id: "ellipse", label: "Ellipse", triggerKeys: ["4", "e"], shortcut: "4" },
  { id: "arrow", label: "Arrow", triggerKeys: ["5", "a"], shortcut: "5" },
  { id: "line", label: "Line", triggerKeys: ["6", "l"], shortcut: "6" },
  { id: "pencil", label: "Pencil", triggerKeys: ["7", "p"], shortcut: "7" },
  { id: "text", label: "Text", triggerKeys: ["8", "t"], shortcut: "8" },
  { id: "image", label: "Image", triggerKeys: ["9", "i"], shortcut: "9" },
  { id: "eraser", label: "Eraser", triggerKeys: ["0", "x"], shortcut: "0" }
];
const strokePalette = [
  { id: "stroke-white", color: "#f3f5ff" },
  { id: "stroke-red", color: "#f87171" },
  { id: "stroke-green", color: "#34a853" },
  { id: "stroke-blue", color: "#60a5fa" },
  { id: "stroke-amber", color: "#d97706" },
  { id: "stroke-divider", divider: true },
  { id: "stroke-muted", color: "#d1d5db" }
];
const fillPalette = [
  { id: "fill-none-left", color: "transparent", transparent: true },
  { id: "fill-maroon", color: "#7f1d1d" },
  { id: "fill-green", color: "#065f46" },
  { id: "fill-blue", color: "#0f4f82" },
  { id: "fill-amber", color: "#5f4500" },
  { id: "fill-divider", divider: true },
  { id: "fill-none-right", color: "transparent", transparent: true }
];
const strokeWidthOptions = [
  { id: "thin", value: 2 },
  { id: "mid", value: 3 },
  { id: "thick", value: 5 }
];
const strokeStyleOptions = ["solid", "dashed", "dotted"];
const sloppinessOptions = ["smooth", "normal", "rougher"];
const resizeHandles = ["nw", "ne", "sw", "se"];

function ToolIcon({ id }) {
  switch (id) {
    case "hand":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 11V5.7a1.7 1.7 0 0 1 3.4 0V11" />
          <path d="M11.4 11V4.7a1.7 1.7 0 0 1 3.4 0v6.7" />
          <path d="M14.8 11V6.7a1.7 1.7 0 0 1 3.4 0v6.6" />
          <path d="M8 11V8.9a1.7 1.7 0 0 0-3.4 0v4.4c0 3.7 2.9 6.7 6.6 6.7h2.1a6 6 0 0 0 5.9-4.9l.8-4.2a1.7 1.7 0 0 0-3.3-.7l-.5 2.1" />
        </svg>
      );
    case "select":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 4l12 8-5 1.4L13.8 20 10 21l-1.8-6.8L5 4z" />
        </svg>
      );
    case "rectangle":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="2" />
        </svg>
      );
    case "diamond":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4l7 8-7 8-7-8 7-8z" />
        </svg>
      );
    case "ellipse":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="8" ry="5.5" />
        </svg>
      );
    case "arrow":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 12h14" />
          <path d="M14 6l6 6-6 6" />
        </svg>
      );
    case "line":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 17 19 7" />
        </svg>
      );
    case "pencil":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20l4.2-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" />
          <path d="M13.8 7.2l3 3" />
        </svg>
      );
    case "text":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16" />
          <path d="M12 7v10" />
          <path d="M8 17h8" />
        </svg>
      );
    case "image":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="m6 17 4-4 3 3 2-2 3 3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 16l7.6-9a2 2 0 0 1 2.9-.2l5.5 5.5a2 2 0 0 1 0 2.8L15.1 20H8.5z" />
          <path d="M14 20h6" />
        </svg>
      );
  }
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function lines(text) {
  return String(text).split("\n");
}

function isFormField(element) {
  const tag = element?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function createShape(config) {
  return {
    id: config.id ?? uid(),
    type: config.type,
    name: config.name,
    left: config.left,
    top: config.top,
    width: config.width,
    height: config.height,
    rotation: config.rotation ?? 0,
    fill: config.fill,
    stroke: config.stroke ?? "#3c2c1d",
    text: config.text ?? "",
    strokeStyle: config.strokeStyle ?? "solid",
    strokeWidth: config.strokeWidth ?? 2,
    sloppiness: config.sloppiness ?? "normal",
    edgeStyle: config.edgeStyle ?? "round",
    opacity: config.opacity ?? 100,
    src: config.src ?? ""
  };
}

function createDemoShapes() {
  return [
    createShape({
      id: "demo-sticky",
      type: "sticky",
      name: "sticky note",
      left: 72,
      top: 140,
      width: 220,
      height: 148,
      fill: "transparent",
      stroke: "#adc7ff",
      text: ""
    }),
    createShape({
      id: "demo-bubble",
      type: "bubble",
      name: "speech bubble",
      left: 362,
      top: 108,
      width: 256,
      height: 156,
      rotation: -2,
      fill: "transparent",
      text: ""
    }),
    createShape({
      id: "demo-arrow",
      type: "arrow",
      name: "arrow",
      left: 300,
      top: 280,
      width: 250,
      height: 24,
      rotation: -11,
      fill: "transparent",
      text: ""
    }),
    createShape({
      id: "demo-ellipse",
      type: "ellipse",
      name: "ellipse",
      left: 608,
      top: 292,
      width: 200,
      height: 124,
      rotation: 5,
      fill: "transparent",
      text: ""
    })
  ];
}

function presetsForTool(toolId) {
  switch (toolId) {
    case "rectangle":
      return { type: "bubble", name: "rectangle", width: 220, height: 130, fill: "transparent", text: "" };
    case "ellipse":
      return { type: "ellipse", name: "ellipse", width: 200, height: 124, fill: "transparent", text: "" };
    case "diamond":
      return { type: "diamond", name: "diamond", width: 144, height: 144, fill: "transparent", text: "" };
    case "arrow":
      return { type: "arrow", name: "arrow", width: 250, height: 24, fill: "transparent", text: "" };
    case "line":
      return { type: "arrow", name: "line", width: 230, height: 18, fill: "transparent", text: "" };
    case "text":
      return { type: "text", name: "text", width: 220, height: 92, fill: "transparent", stroke: "#d7ddff", text: "" };
    case "image":
      return { type: "image", name: "image", width: 220, height: 148, fill: "transparent", stroke: "#7a8fb7", text: "", src: "" };
    case "note":
      return { type: "sticky", name: "sticky note", width: 220, height: 148, fill: "transparent", stroke: "#adc7ff", text: "" };
    default:
      return null;
  }
}

function pointToSegmentDistance(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) {
    return Math.hypot(point.x - a.x, point.y - a.y);
  }
  const t = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return Math.hypot(point.x - px, point.y - py);
}

function pointNearStroke(point, stroke, threshold) {
  if (!stroke?.points?.length) {
    return false;
  }
  if (stroke.points.length === 1) {
    return Math.hypot(point.x - stroke.points[0].x, point.y - stroke.points[0].y) <= threshold;
  }
  for (let i = 1; i < stroke.points.length; i += 1) {
    if (pointToSegmentDistance(point, stroke.points[i - 1], stroke.points[i]) <= threshold + (stroke.width ?? pencilStrokeWidth) / 2) {
      return true;
    }
  }
  return false;
}

function pointInsideShapeBounds(point, shape) {
  return point.x >= shape.left && point.x <= shape.left + shape.width && point.y >= shape.top && point.y <= shape.top + shape.height;
}

function getMinDimensions(type) {
  switch (type) {
    case "arrow":
      return { width: 120, height: 18 };
    case "diamond":
      return { width: 90, height: 90 };
    case "ellipse":
      return { width: 100, height: 70 };
    case "text":
      return { width: 60, height: 28 };
    default:
      return { width: 80, height: 60 };
  }
}

export default function SketchboardPage() {
  const boardRef = useRef(null);
  const viewportRef = useRef(defaultViewport);
  const zoomRef = useRef(100);
  const hintTimerRef = useRef(null);
  const menuRef = useRef(null);
  const importInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const pendingImagePointRef = useRef(null);
  const textEditorRef = useRef(null);

  const [activeTool, setActiveTool] = useState("select");
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [viewport, setViewport] = useState(defaultViewport);
  const [isCanvasPanning, setIsCanvasPanning] = useState(false);
  const [hint, setHint] = useState("Select a shape to edit stroke, fill, width, edges, opacity, and layers.");
  const [hintVisible, setHintVisible] = useState(false);
  const [autosaveLabel, setAutosaveLabel] = useState("Autosaved");
  const [canvasBackground, setCanvasBackground] = useState("#0b0d14");
  const [uiTheme, setUiTheme] = useState("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLanguage, setMenuLanguage] = useState("English");
  const [history, setHistory] = useState({ past: [], present: createDemoShapes(), future: [] });
  const [strokes, setStrokes] = useState([]);
  const [selectedShapeId, setSelectedShapeId] = useState(null);
  const [editingShapeId, setEditingShapeId] = useState(null);

  const shapes = history.present;
  const selectedShape = useMemo(() => shapes.find((shape) => shape.id === selectedShapeId) ?? null, [selectedShapeId, shapes]);
  const effectiveTool = spaceHeld ? "hand" : activeTool;

  const getCanvasPoint = (clientX, clientY) => {
    if (!boardRef.current) {
      return null;
    }
    const rect = boardRef.current.getBoundingClientRect();
    const scale = zoom / 100;
    return {
      x: clamp((clientX - rect.left - viewport.x) / scale, 0, canvasWidth),
      y: clamp((clientY - rect.top - viewport.y) / scale, 0, canvasHeight)
    };
  };

  const showHint = (message, duration = 1400) => {
    window.clearTimeout(hintTimerRef.current);
    setHint(message);
    setHintVisible(true);
    hintTimerRef.current = window.setTimeout(() => setHintVisible(false), duration);
  };

  const applyTheme = (nextTheme) => {
    setUiTheme(nextTheme);
    if (nextTheme === "light") {
      setCanvasBackground("#f7f8fc");
      showHint("Switched to light mode.");
    } else {
      setCanvasBackground("#0b0d14");
      showHint("Switched to dark mode.");
    }
  };

  const commitShapes = (updater, nextSelectedId = selectedShapeId) => {
    setHistory((current) => {
      const nextPresent = typeof updater === "function" ? updater(current.present) : updater;
      return { past: [...current.past, current.present], present: nextPresent, future: [] };
    });
    setSelectedShapeId(nextSelectedId);
  };

  const updateSelectedShape = (patch) => {
    if (!selectedShapeId) {
      return;
    }

    setHistory((current) => ({
      ...current,
      present: current.present.map((shape) =>
        shape.id === selectedShapeId
          ? {
              ...shape,
              ...patch
            }
          : shape
      )
    }));
  };

  const updateShapeText = (shapeId, nextText) => {
    setHistory((current) => ({
      ...current,
      present: current.present.map((shape) => (shape.id === shapeId ? { ...shape, text: nextText } : shape))
    }));
  };

  const moveSelectedShapeLayer = (action) => {
    if (!selectedShapeId) {
      return;
    }

    setHistory((current) => {
      const index = current.present.findIndex((shape) => shape.id === selectedShapeId);
      if (index < 0) {
        return current;
      }

      const next = [...current.present];
      const [item] = next.splice(index, 1);
      let insertAt = index;

      if (action === "forward") {
        insertAt = Math.min(next.length, index + 1);
      } else if (action === "backward") {
        insertAt = Math.max(0, index - 1);
      } else if (action === "front") {
        insertAt = next.length;
      } else if (action === "back") {
        insertAt = 0;
      }

      next.splice(insertAt, 0, item);
      return {
        past: [...current.past, current.present],
        present: next,
        future: []
      };
    });
  };

  const handleUndo = () => {
    setHistory((current) => {
      if (!current.past.length) {
        return current;
      }
      const previous = current.past[current.past.length - 1];
      return { past: current.past.slice(0, -1), present: previous, future: [current.present, ...current.future] };
    });
  };

  const handleRedo = () => {
    setHistory((current) => {
      if (!current.future.length) {
        return current;
      }
      const next = current.future[0];
      return { past: [...current.past, current.present], present: next, future: current.future.slice(1) };
    });
  };

  const shiftZoom = (direction) => {
    setZoom((current) => {
      const exactIndex = zoomLevels.indexOf(current);
      const fallbackIndex = zoomLevels.reduce((bestIndex, level, index) => {
        if (Math.abs(level - current) < Math.abs(zoomLevels[bestIndex] - current)) {
          return index;
        }
        return bestIndex;
      }, 0);
      const baseIndex = exactIndex === -1 ? fallbackIndex : exactIndex;
      const nextIndex = clamp(baseIndex + direction, 0, zoomLevels.length - 1);
      return zoomLevels[nextIndex];
    });
  };

  const getVisibleCenter = () => {
    const board = boardRef.current;
    const scale = zoomRef.current / 100;
    if (!board) {
      return { x: canvasWidth / 2, y: canvasHeight / 2 };
    }

    const rect = board.getBoundingClientRect();
    return {
      x: clamp((rect.width / 2 - viewportRef.current.x) / scale, 0, canvasWidth),
      y: clamp((rect.height / 2 - viewportRef.current.y) / scale, 0, canvasHeight)
    };
  };

  const createShapeAtPoint = (preset, point, overrides = {}) => {
    const width = overrides.width ?? preset.width;
    const height = overrides.height ?? preset.height;
    const left = clamp(point.x - width / 2, -2000, canvasWidth + 2000 - width);
    const top = clamp(point.y - height / 2, -2000, canvasHeight + 2000 - height);
    return createShape({ ...preset, ...overrides, width, height, left, top });
  };

  const addTextAtCenter = () => {
    const preset = presetsForTool("text");
    if (!preset) {
      return;
    }
    const shape = createShapeAtPoint(preset, getVisibleCenter(), {
      fill: "transparent",
      stroke: "#d7ddff",
      text: ""
    });
    commitShapes((current) => [...current, shape], shape.id);
    setEditingShapeId(shape.id);
    setActiveTool("select");
    showHint("Text box added. Start typing.");
  };

  const addFlowchartAtCenter = () => {
    const center = getVisibleCenter();
    const leftNode = createShape({
      type: "bubble",
      name: "flow block",
      width: 200,
      height: 110,
      left: clamp(center.x - 280, -2000, canvasWidth + 2000 - 200),
      top: clamp(center.y - 55, -2000, canvasHeight + 2000 - 110),
      fill: "transparent",
      stroke: "#d7ddff",
      text: "",
      edgeStyle: "round",
      strokeWidth: 2
    });
    const rightNode = createShape({
      type: "diamond",
      name: "decision",
      width: 150,
      height: 150,
      left: clamp(center.x + 80, -2000, canvasWidth + 2000 - 150),
      top: clamp(center.y - 75, -2000, canvasHeight + 2000 - 150),
      fill: "transparent",
      stroke: "#d7ddff",
      text: "",
      strokeWidth: 2
    });
    const connector = createShape({
      type: "arrow",
      name: "connector",
      width: 170,
      height: 18,
      left: clamp(center.x - 70, -2000, canvasWidth + 2000 - 170),
      top: clamp(center.y - 9, -2000, canvasHeight + 2000 - 18),
      fill: "transparent",
      stroke: "#d7ddff",
      text: "",
      strokeWidth: 2
    });
    commitShapes((current) => [...current, leftNode, connector, rightNode], rightNode.id);
    setActiveTool("select");
    showHint("Flowchart starter added.");
  };

  useEffect(() => {
    viewportRef.current = viewport;
  }, [viewport]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    setSelectedShapeId((current) => {
      if (current && shapes.some((shape) => shape.id === current)) {
        return current;
      }
      return shapes[0]?.id ?? null;
    });
  }, [shapes]);

  useEffect(() => {
    if (!editingShapeId || !shapes.some((shape) => shape.id === editingShapeId)) {
      setEditingShapeId(null);
    }
  }, [editingShapeId, shapes]);

  useEffect(() => {
    if (!editingShapeId) {
      return undefined;
    }
    const frame = window.requestAnimationFrame(() => {
      const field = textEditorRef.current;
      if (!field) {
        return;
      }
      field.focus();
      const length = field.value?.length ?? 0;
      field.setSelectionRange(length, length);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [editingShapeId]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("sketchboard-state");
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.shapes)) {
        return;
      }
      setHistory({ past: [], present: parsed.shapes, future: [] });
      setStrokes(Array.isArray(parsed.strokes) ? parsed.strokes : []);
      setSelectedShapeId(parsed.selectedShapeId ?? parsed.shapes[0]?.id ?? null);
      setZoom(parsed.zoom ?? 100);
      setViewport({ x: parsed.viewport?.x ?? defaultViewport.x, y: parsed.viewport?.y ?? defaultViewport.y });
      setCanvasBackground(parsed.canvasBackground ?? "#0b0d14");
      setUiTheme(parsed.uiTheme === "light" ? "light" : "dark");
      setAutosaveLabel("Restored");
      window.setTimeout(() => setAutosaveLabel("Autosaved"), 1200);
    } catch {
      setAutosaveLabel("Autosaved");
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "sketchboard-state",
      JSON.stringify({ shapes, strokes, selectedShapeId, zoom, viewport, canvasBackground, uiTheme })
    );
  }, [shapes, strokes, selectedShapeId, zoom, viewport, canvasBackground, uiTheme]);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    return () => window.removeEventListener("pointerdown", handlePointerDown);
  }, [menuOpen]);

  useEffect(() => {
    if (selectedShapeId) {
      setMenuOpen(false);
    }
  }, [selectedShapeId]);

  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      const modifier = event.ctrlKey || event.metaKey;
      const editingField = isFormField(document.activeElement);

      if (event.code === "Space" && !editingField) {
        event.preventDefault();
        setSpaceHeld(true);
        return;
      }

      if (!modifier && !editingField) {
        if (event.key === "Enter") {
          event.preventDefault();
          addTextAtCenter();
          return;
        }
        const nextTool = tools.find((tool) => tool.triggerKeys?.includes(event.key.toLowerCase()));
        if (nextTool) {
          event.preventDefault();
          setActiveTool(nextTool.id);
          return;
        }
      }

      if (modifier && event.key === "Enter" && !editingField) {
        event.preventDefault();
        addFlowchartAtCenter();
        return;
      }

      if (modifier && event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
        return;
      }

      if ((modifier && event.key.toLowerCase() === "y") || (modifier && event.shiftKey && event.key.toLowerCase() === "z")) {
        event.preventDefault();
        handleRedo();
      }
    };

    const onKeyUp = (event) => {
      if (event.code === "Space") {
        setSpaceHeld(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const handleShapePointerDown = (event, shapeId) => {
    if (!boardRef.current) {
      return;
    }

    const shape = shapes.find((item) => item.id === shapeId);
    if (!shape) {
      return;
    }

    event.stopPropagation();
    event.preventDefault();
    setSelectedShapeId(shapeId);
    if (editingShapeId && editingShapeId !== shapeId) {
      setEditingShapeId(null);
    }

    if (effectiveTool === "eraser") {
      commitShapes((current) => current.filter((item) => item.id !== shapeId), null);
      setEditingShapeId(null);
      return;
    }

    if (effectiveTool !== "select") {
      setActiveTool("select");
      showHint("Shape selected. You can now resize, rotate, and style it.");
      return;
    }

    const target = event.currentTarget;
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const scale = zoom / 100;
    const startLeft = shape.left;
    const startTop = shape.top;
    const snapshot = shapes;

    target.setPointerCapture?.(pointerId);

    const move = (moveEvent) => {
      const deltaX = (moveEvent.clientX - startX) / scale;
      const deltaY = (moveEvent.clientY - startY) / scale;

      setHistory((current) => ({
        ...current,
        present: current.present.map((item) =>
          item.id === shapeId
            ? { ...item, left: clamp(startLeft + deltaX, -2000, canvasWidth + 2000 - item.width), top: clamp(startTop + deltaY, -2000, canvasHeight + 2000 - item.height) }
            : item
        )
      }));
    };

    const finish = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", finish);
      target.removeEventListener("pointercancel", finish);
      target.releasePointerCapture?.(pointerId);
      setHistory((current) => ({ past: [...current.past, snapshot], present: current.present, future: [] }));
    };

    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", finish);
    target.addEventListener("pointercancel", finish);
  };

  const handleRotatePointerDown = (event, shapeId) => {
    event.stopPropagation();
    event.preventDefault();

    if (!boardRef.current) {
      return;
    }

    const target = event.currentTarget;
    const initialShape = shapes.find((shape) => shape.id === shapeId);
    if (!initialShape) {
      return;
    }

    const rect = boardRef.current.getBoundingClientRect();
    const scale = zoom / 100;
    const centerX = rect.left + viewport.x + (initialShape.left + initialShape.width / 2) * scale;
    const centerY = rect.top + viewport.y + (initialShape.top + initialShape.height / 2) * scale;
    let lastPointerAngle = Math.atan2(event.clientY - centerY, event.clientX - centerX) * (180 / Math.PI);
    let accumulatedRotation = initialShape.rotation;
    const snapshot = shapes;

    target.setPointerCapture?.(event.pointerId);

    const move = (moveEvent) => {
      const pointerAngle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX) * (180 / Math.PI);
      let delta = pointerAngle - lastPointerAngle;

      if (delta > 180) {
        delta -= 360;
      } else if (delta < -180) {
        delta += 360;
      }

      accumulatedRotation += delta;
      lastPointerAngle = pointerAngle;

      setHistory((current) => ({
        ...current,
        present: current.present.map((shape) =>
          shape.id === shapeId
            ? {
                ...shape,
                rotation: accumulatedRotation
              }
            : shape
        )
      }));
    };

    const finish = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", finish);
      target.removeEventListener("pointercancel", finish);
      target.releasePointerCapture?.(event.pointerId);
      setHistory((current) => ({
        past: [...current.past, snapshot],
        present: current.present,
        future: []
      }));
    };

    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", finish);
    target.addEventListener("pointercancel", finish);
  };

  const handleResizePointerDown = (event, shapeId, handle) => {
    event.stopPropagation();
    event.preventDefault();

    const target = event.currentTarget;
    const initialShape = shapes.find((shape) => shape.id === shapeId);
    if (!initialShape) {
      return;
    }

    const startX = event.clientX;
    const startY = event.clientY;
    const scale = zoom / 100;
    const min = getMinDimensions(initialShape.type);
    const snapshot = shapes;

    target.setPointerCapture?.(event.pointerId);

    const move = (moveEvent) => {
      const deltaX = (moveEvent.clientX - startX) / scale;
      const deltaY = (moveEvent.clientY - startY) / scale;
      let nextLeft = initialShape.left;
      let nextTop = initialShape.top;
      let nextWidth = initialShape.width;
      let nextHeight = initialShape.height;

      if (handle.includes("e")) {
        nextWidth = Math.max(min.width, initialShape.width + deltaX);
      }
      if (handle.includes("s")) {
        nextHeight = Math.max(min.height, initialShape.height + deltaY);
      }
      if (handle.includes("w")) {
        nextWidth = Math.max(min.width, initialShape.width - deltaX);
        nextLeft = initialShape.left + (initialShape.width - nextWidth);
      }
      if (handle.includes("n")) {
        nextHeight = Math.max(min.height, initialShape.height - deltaY);
        nextTop = initialShape.top + (initialShape.height - nextHeight);
      }

      setHistory((current) => ({
        ...current,
        present: current.present.map((shape) =>
          shape.id === shapeId
            ? {
                ...shape,
                left: nextLeft,
                top: nextTop,
                width: nextWidth,
                height: nextHeight
              }
            : shape
        )
      }));
    };

    const finish = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", finish);
      target.removeEventListener("pointercancel", finish);
      target.releasePointerCapture?.(event.pointerId);
      setHistory((current) => ({
        past: [...current.past, snapshot],
        present: current.present,
        future: []
      }));
    };

    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", finish);
    target.addEventListener("pointercancel", finish);
  };

  const handleBoardPointerDown = (event) => {
    const point = getCanvasPoint(event.clientX, event.clientY);
    if (!point) {
      return;
    }

    const target = event.currentTarget;

    if (effectiveTool === "hand") {
      const startX = event.clientX;
      const startY = event.clientY;
      const initial = viewportRef.current;
      setIsCanvasPanning(true);
      target.setPointerCapture?.(event.pointerId);

      const move = (moveEvent) => {
        setViewport({ x: initial.x + (moveEvent.clientX - startX), y: initial.y + (moveEvent.clientY - startY) });
      };
      const finish = () => {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerup", finish);
        target.removeEventListener("pointercancel", finish);
        setIsCanvasPanning(false);
      };

      target.addEventListener("pointermove", move);
      target.addEventListener("pointerup", finish);
      target.addEventListener("pointercancel", finish);
      return;
    }

    if (effectiveTool === "pencil") {
      const strokeId = uid();
      setSelectedShapeId(null);
      setStrokes((current) => [...current, { id: strokeId, points: [point], color: "#3c2c1d", width: pencilStrokeWidth }]);
      target.setPointerCapture?.(event.pointerId);

      const move = (moveEvent) => {
        const next = getCanvasPoint(moveEvent.clientX, moveEvent.clientY);
        if (!next) {
          return;
        }
        setStrokes((current) =>
          current.map((stroke) => (stroke.id === strokeId ? { ...stroke, points: [...stroke.points, next] } : stroke))
        );
      };

      const finish = () => {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerup", finish);
        target.removeEventListener("pointercancel", finish);
      };

      target.addEventListener("pointermove", move);
      target.addEventListener("pointerup", finish);
      target.addEventListener("pointercancel", finish);
      return;
    }

    if (effectiveTool === "eraser") {
      const snapshot = shapes;
      const initialShapes = shapes;
      const initialStrokes = strokes;
      let changed = false;

      const eraseAt = (nextPoint) => {
        if (!changed) {
          changed =
            initialShapes.some((shape) => pointInsideShapeBounds(nextPoint, shape)) ||
            initialStrokes.some((stroke) => pointNearStroke(nextPoint, stroke, eraserRadius));
        }

        setStrokes((current) => current.filter((stroke) => !pointNearStroke(nextPoint, stroke, eraserRadius)));
        setHistory((current) => ({
          ...current,
          present: current.present.filter((shape) => !pointInsideShapeBounds(nextPoint, shape))
        }));
      };

      setSelectedShapeId(null);
      setEditingShapeId(null);
      eraseAt(point);

      target.setPointerCapture?.(event.pointerId);
      const move = (moveEvent) => {
        const next = getCanvasPoint(moveEvent.clientX, moveEvent.clientY);
        if (!next) {
          return;
        }
        eraseAt(next);
      };
      const finish = () => {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerup", finish);
        target.removeEventListener("pointercancel", finish);
        target.releasePointerCapture?.(event.pointerId);
        if (changed) {
          setHistory((current) => ({ past: [...current.past, snapshot], present: current.present, future: [] }));
        }
      };

      target.addEventListener("pointermove", move);
      target.addEventListener("pointerup", finish);
      target.addEventListener("pointercancel", finish);
      return;
    }

    if (effectiveTool === "select") {
      setSelectedShapeId(null);
      setEditingShapeId(null);
      return;
    }

    if (effectiveTool === "text") {
      const preset = presetsForTool("text");
      if (!preset) {
        return;
      }
      const left = clamp(point.x - preset.width / 2, 0, canvasWidth - preset.width);
      const top = clamp(point.y - preset.height / 2, 0, canvasHeight - preset.height);
      const shape = createShape({ ...preset, left, top, fill: "transparent", stroke: "#d7ddff", text: "" });
      commitShapes((current) => [...current, shape], shape.id);
      setEditingShapeId(shape.id);
      setActiveTool("select");
      showHint("Type your text.");
      return;
    }

    if (effectiveTool === "image") {
      pendingImagePointRef.current = point;
      imageInputRef.current?.click();
      return;
    }

    setEditingShapeId(null);
    const preset = presetsForTool(effectiveTool);
    if (!preset) {
      return;
    }

    const left = clamp(point.x - preset.width / 2, 0, canvasWidth - preset.width);
    const top = clamp(point.y - preset.height / 2, 0, canvasHeight - preset.height);
    const shape = createShape({ ...preset, left, top });
    commitShapes((current) => [...current, shape], shape.id);
    showHint(`Added ${preset.name}.`);
  };

  const clearBoard = () => {
    setStrokes([]);
    commitShapes([], null);
    setEditingShapeId(null);
  };

  const resetBoard = () => {
    const demo = createDemoShapes();
    setStrokes([]);
    commitShapes(demo, demo[0]?.id ?? null);
    setEditingShapeId(null);
    setZoom(100);
    setViewport(defaultViewport);
  };

  const saveBoardToFile = () => {
    const payload = {
      version: 1,
      shapes,
      strokes,
      selectedShapeId,
      zoom,
      viewport,
      canvasBackground,
      uiTheme
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sketchboard-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showHint("Board saved.");
  };

  const handleOpenBoardClick = () => {
    importInputRef.current?.click();
  };

  const handleOpenBoardFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.shapes)) {
        showHint("Invalid file format.");
        return;
      }
      setHistory({ past: [], present: parsed.shapes, future: [] });
      setStrokes(Array.isArray(parsed.strokes) ? parsed.strokes : []);
      setSelectedShapeId(parsed.selectedShapeId ?? parsed.shapes[0]?.id ?? null);
      setEditingShapeId(null);
      setZoom(typeof parsed.zoom === "number" ? parsed.zoom : 100);
      setViewport({
        x: typeof parsed.viewport?.x === "number" ? parsed.viewport.x : defaultViewport.x,
        y: typeof parsed.viewport?.y === "number" ? parsed.viewport.y : defaultViewport.y
      });
      if (typeof parsed.canvasBackground === "string") {
        setCanvasBackground(parsed.canvasBackground);
      }
      if (parsed.uiTheme === "light" || parsed.uiTheme === "dark") {
        setUiTheme(parsed.uiTheme);
      }
      showHint("Board loaded.");
    } catch {
      showHint("Could not open file.");
    }
  };

  const handleImageFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    const anchor = pendingImagePointRef.current ?? getVisibleCenter();
    pendingImagePointRef.current = null;

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      showHint("Please choose an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === "string" ? reader.result : "";
      if (!src) {
        showHint("Could not read image.");
        return;
      }

      const image = new window.Image();
      image.onload = () => {
        const maxWidth = 420;
        const maxHeight = 300;
        const minWidth = 72;
        const minHeight = 72;
        const naturalWidth = Math.max(1, image.naturalWidth || 1);
        const naturalHeight = Math.max(1, image.naturalHeight || 1);
        const fitScale = Math.min(maxWidth / naturalWidth, maxHeight / naturalHeight, 1);
        let width = Math.max(minWidth, Math.round(naturalWidth * fitScale));
        let height = Math.max(minHeight, Math.round(naturalHeight * fitScale));

        const ratio = naturalWidth / naturalHeight;
        const currentRatio = width / height;
        if (Math.abs(currentRatio - ratio) > 0.01) {
          if (currentRatio > ratio) {
            width = Math.max(minWidth, Math.round(height * ratio));
          } else {
            height = Math.max(minHeight, Math.round(width / ratio));
          }
        }

        const left = clamp(anchor.x - width / 2, 0, canvasWidth - width);
        const top = clamp(anchor.y - height / 2, 0, canvasHeight - height);
        const shapeName = file.name ? file.name.replace(/\.[^.]+$/, "") : "image";
        const shape = createShape({
          type: "image",
          name: shapeName || "image",
          left,
          top,
          width,
          height,
          fill: "transparent",
          stroke: "#7a8fb7",
          text: "",
          src
        });

        commitShapes((current) => [...current, shape], shape.id);
        setActiveTool("select");
        showHint("Image added.");
      };
      image.onerror = () => {
        showHint("Could not load image.");
      };
      image.src = src;
    };
    reader.onerror = () => {
      showHint("Could not read image file.");
    };
    reader.readAsDataURL(file);
  };

  const exportBoardImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    ctx.fillStyle = canvasBackground;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const drawRoundedRect = (x, y, w, h, radius) => {
      const r = Math.max(0, Math.min(radius, Math.min(w, h) / 2));
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    strokes.forEach((stroke) => {
      if (!stroke.points?.length) {
        return;
      }
      ctx.save();
      ctx.strokeStyle = stroke.color ?? "#3c2c1d";
      ctx.lineWidth = stroke.width ?? pencilStrokeWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
      ctx.restore();
    });

    shapes.forEach((shape) => {
      const centerX = shape.left + shape.width / 2;
      const centerY = shape.top + shape.height / 2;
      const rotation = (shape.rotation ?? 0) * (Math.PI / 180);

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation);
      ctx.globalAlpha = Math.max(0, Math.min(1, (shape.opacity ?? 100) / 100));
      ctx.strokeStyle = shape.stroke ?? "#3c2c1d";
      ctx.lineWidth = shape.strokeWidth ?? 2;
      if (shape.strokeStyle === "dashed") {
        ctx.setLineDash([8, 6]);
      } else if (shape.strokeStyle === "dotted") {
        ctx.setLineDash([2, 5]);
      } else {
        ctx.setLineDash([]);
      }

      const x = -shape.width / 2;
      const y = -shape.height / 2;
      const radius = shape.edgeStyle === "sharp" ? 2 : 18;

      if (shape.type === "ellipse") {
        ctx.beginPath();
        ctx.ellipse(0, 0, shape.width / 2, shape.height / 2, 0, 0, Math.PI * 2);
      } else if (shape.type === "diamond") {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(x + shape.width, 0);
        ctx.lineTo(0, y + shape.height);
        ctx.lineTo(x, 0);
        ctx.closePath();
      } else if (shape.type === "arrow") {
        ctx.beginPath();
        ctx.moveTo(x + 8, 0);
        ctx.lineTo(x + shape.width - 14, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + shape.width - 14, -7);
        ctx.lineTo(x + shape.width - 2, 0);
        ctx.lineTo(x + shape.width - 14, 7);
        ctx.stroke();
        ctx.restore();
        return;
      } else {
        drawRoundedRect(x, y, shape.width, shape.height, radius);
      }

      if (shape.fill && shape.fill !== "transparent") {
        ctx.fillStyle = shape.fill;
        ctx.fill();
      }
      ctx.stroke();
      ctx.restore();
    });

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `sketchboard-${Date.now()}.png`;
    link.click();
    showHint("Image exported.");
  };

  const findOnCanvas = () => {
    const query = window.prompt("Find shape by name");
    if (!query) {
      return;
    }
    const lower = query.toLowerCase();
    const found = shapes.find((shape) => `${shape.name ?? ""} ${shape.text ?? ""}`.toLowerCase().includes(lower));
    if (!found) {
      showHint("No matching shape found.");
      return;
    }
    const board = boardRef.current;
    if (board) {
      const rect = board.getBoundingClientRect();
      const scale = zoom / 100;
      setViewport({
        x: rect.width / 2 - (found.left + found.width / 2) * scale,
        y: rect.height / 2 - (found.top + found.height / 2) * scale
      });
    }
    setSelectedShapeId(found.id);
    setActiveTool("select");
    showHint(`Found ${found.name}.`);
  };

  return (
    <div className={`app-shell sketchboard-screen theme-${uiTheme}`}>
      <header className="topbar panel">
        <div className="brand">
          <div className="logo" aria-hidden="true" />
          <div className="brand-copy">
            <h1>Sketchboard</h1>
            <p>Hand-drawn thinking space for ideas, wireframes, and quick flows.</p>
          </div>
        </div>

        <div className="topbar-utilities">
          <button className="ghost-btn" onClick={handleUndo} disabled={!history.past.length}>Undo</button>
          <button className="ghost-btn" onClick={handleRedo} disabled={!history.future.length}>Redo</button>
          <button className="ghost-btn" onClick={resetBoard}>Reset</button>
        </div>

        <div className="topbar-actions">
          <button className="pill-btn" onClick={clearBoard}>Clear</button>
          <button className="pill-btn primary" onClick={() => showHint("Pick a tool and click on the board to create shapes.")}>Start drawing</button>
        </div>
      </header>

      <main className="board-wrap">
        <div className={`hint ${hintVisible ? "show" : ""}`}>{hint}</div>
        <div className="board-top-hint">
          <kbd>Enter</kbd>
          <span>to add text,</span>
          <kbd>Ctrl + ↵</kbd>
          <span>to create a flowchart</span>
        </div>

        <div className="board-menu-anchor" ref={menuRef}>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="menu-file-input"
            onChange={handleOpenBoardFile}
          />
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            className="menu-file-input"
            onChange={handleImageFileChange}
          />
          <button
            type="button"
            className="shape-editor-action shape-editor-menu board-menu-button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label="Open menu"
            title="Menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <span />
            <span />
            <span />
          </button>
          {menuOpen ? (
            <div className="shape-editor-dropdown board-menu-dropdown board-menu-panel" role="menu" aria-label="Sketchboard menu">
              <div className="menu-group">
                <button type="button" role="menuitem" className="shape-editor-menu-item with-shortcut" onClick={handleOpenBoardClick}>
                  <span className="menu-item-label">Open</span>
                  <span className="menu-shortcut">Ctrl+O</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item"
                  onClick={() => {
                    saveBoardToFile();
                    setMenuOpen(false);
                  }}
                >
                  Save to...
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item with-shortcut"
                  onClick={() => {
                    exportBoardImage();
                    setMenuOpen(false);
                  }}
                >
                  <span className="menu-item-label">Export image...</span>
                  <span className="menu-shortcut">Ctrl+Shift+E</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item"
                  onClick={() => {
                    showHint("Live collaboration will be available soon.");
                    setMenuOpen(false);
                  }}
                >
                  Live collaboration...
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item with-shortcut accent"
                  onClick={() => {
                    showHint("Command palette: use 1-0 for tools, Ctrl+Z/Ctrl+Y for history.");
                    setMenuOpen(false);
                  }}
                >
                  <span className="menu-item-label">Command palette</span>
                  <span className="menu-shortcut">Ctrl+/</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item with-shortcut"
                  onClick={() => {
                    findOnCanvas();
                    setMenuOpen(false);
                  }}
                >
                  <span className="menu-item-label">Find on canvas</span>
                  <span className="menu-shortcut">Ctrl+F</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item with-shortcut"
                  onClick={() => {
                    showHint("Help: Space+drag to pan, Enter adds text, Ctrl+Enter adds flowchart.");
                    setMenuOpen(false);
                  }}
                >
                  <span className="menu-item-label">Help</span>
                  <span className="menu-shortcut">?</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item reset"
                  onClick={() => {
                    resetBoard();
                    setMenuOpen(false);
                  }}
                >
                  Reset the canvas
                </button>
              </div>

              <div className="menu-divider" />

              <div className="menu-group">
                <button
                  type="button"
                  role="menuitem"
                  className="shape-editor-menu-item with-shortcut"
                  onClick={() => {
                    showHint("Preferences panel coming soon.");
                    setMenuOpen(false);
                  }}
                >
                  <span className="menu-item-label">Preferences</span>
                  <span className="menu-shortcut">›</span>
                </button>
              </div>

              <div className="menu-subtitle">Theme</div>
              <div className="menu-theme-row">
                <button
                  type="button"
                  className={`menu-theme-btn ${uiTheme === "light" ? "active" : ""}`}
                  onClick={() => applyTheme("light")}
                  aria-label="Light mode"
                >
                  ☀
                </button>
                <button
                  type="button"
                  className={`menu-theme-btn ${uiTheme === "dark" ? "active" : ""}`}
                  onClick={() => applyTheme("dark")}
                  aria-label="Dark mode"
                >
                  ☾
                </button>
              </div>

              <button
                type="button"
                className="menu-language"
                onClick={() => {
                  setMenuLanguage((current) => (current === "English" ? "Hindi" : "English"));
                  showHint("Language switched.");
                }}
              >
                <span>{menuLanguage}</span>
                <span>▾</span>
              </button>

              <div className="menu-subtitle">Canvas background</div>
              <div className="menu-bg-swatches">
                {menuBackgrounds.map((background) => (
                  <button
                    key={background}
                    type="button"
                    className={`menu-bg-swatch ${canvasBackground === background ? "active" : ""}`}
                    style={{ "--swatch": background }}
                    onClick={() => setCanvasBackground(background)}
                    aria-label={`Set canvas background ${background}`}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="board-header">
          <div className="mini-cluster">
            <span className="mini-chip">Untitled board</span>
            <span className="mini-chip">{autosaveLabel}</span>
            <span className="mini-chip">{shapes.length + strokes.length} objects</span>
          </div>
          <div className="zoom-cluster">
            <button className="icon-chip" onClick={() => shiftZoom(-1)}>-</button>
            <span className="mini-chip">Hand-drawn</span>
            <span className="mini-chip">{zoom}%</span>
            <button className="icon-chip" onClick={() => shiftZoom(1)}>+</button>
          </div>
        </div>

        <div className="board-dock" aria-label="Drawing tools">
          {tools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={`dock-btn ${effectiveTool === tool.id ? "active" : ""}`}
              aria-label={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ""}`}
              title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ""}`}
              onClick={() => setActiveTool(tool.id)}
            >
              <ToolIcon id={tool.id} />
              {tool.shortcut ? <span className="dock-shortcut">{tool.shortcut}</span> : null}
            </button>
          ))}
        </div>

        <div className="board-helper">
          <span>Move canvas with</span>
          <kbd>Space</kbd>
          <span>+ drag or use the hand tool</span>
        </div>

        <section
          className={`board ${effectiveTool === "hand" ? "panning-ready" : ""} ${activeTool !== "select" && effectiveTool !== "hand" ? "drawing-ready" : ""} ${activeTool === "eraser" && effectiveTool !== "hand" ? "erasing-ready" : ""} ${isCanvasPanning ? "is-panning" : ""}`}
          ref={boardRef}
          onPointerDown={handleBoardPointerDown}
          style={{ background: canvasBackground }}
        >
          <div className="canvas-pan" style={{ transform: `translate(${viewport.x}px, ${viewport.y}px)` }}>
            <div className="canvas-layer" style={{ transform: `scale(${zoom / 100})` }}>
              <svg className="stroke-layer" viewBox={`0 0 ${canvasWidth} ${canvasHeight}`} preserveAspectRatio="none" aria-hidden="true">
                {strokes.map((stroke) => (
                  <polyline
                    key={stroke.id}
                    points={stroke.points.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke={stroke.color ?? "#3c2c1d"}
                    strokeWidth={stroke.width ?? pencilStrokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}
              </svg>

              {shapes.map((shape) => {
                const isEditingText = editingShapeId === shape.id;
                return (
                  <article
                    key={shape.id}
                    className={`shape ${shape.type} ${shape.edgeStyle ?? "round"} ${shape.sloppiness ?? "normal"} ${selectedShapeId === shape.id ? "selected" : ""}`}
                    style={{
                      left: `${shape.left}px`,
                      top: `${shape.top}px`,
                      width: `${shape.width}px`,
                      height: `${shape.height}px`,
                      "--shape-fill": shape.fill,
                      "--shape-stroke": shape.stroke,
                      "--shape-rotation": `${shape.rotation}deg`,
                      "--shape-stroke-width": `${shape.strokeWidth ?? 2}px`,
                      "--shape-border-style": shape.strokeStyle ?? "solid",
                      "--shape-opacity": `${(shape.opacity ?? 100) / 100}`
                    }}
                    onPointerDown={(event) => handleShapePointerDown(event, shape.id)}
                    onDoubleClick={() => {
                      if (shape.type === "arrow" || shape.type === "image") {
                        return;
                      }
                      setSelectedShapeId(shape.id);
                      setEditingShapeId(shape.id);
                      setActiveTool("select");
                    }}
                  >
                    {shape.type === "image" && shape.src ? (
                      <img className="shape-image" src={shape.src} alt={shape.name || "Uploaded image"} draggable={false} />
                    ) : null}
                    {isEditingText ? (
                      <textarea
                        ref={textEditorRef}
                        className="shape-text-editor"
                        value={shape.text ?? ""}
                        placeholder="Type here..."
                        onChange={(event) => updateShapeText(shape.id, event.target.value)}
                        onBlur={() => setEditingShapeId(null)}
                        onPointerDown={(event) => event.stopPropagation()}
                        onKeyDown={(event) => {
                          if (event.key === "Escape" || ((event.ctrlKey || event.metaKey) && event.key === "Enter")) {
                            event.preventDefault();
                            setEditingShapeId(null);
                          }
                        }}
                        aria-label="Shape text editor"
                      />
                    ) : null}
                    {shape.type === "sticky" && !isEditingText && (
                      <div className="shape-copy">
                        {lines(shape.text).map((line, index, array) => (
                          <span key={`${shape.id}-${index}`}>
                            {line}
                            {index < array.length - 1 ? <br /> : null}
                          </span>
                        ))}
                      </div>
                    )}
                    {shape.type === "bubble" && !isEditingText && <div className="shape-copy">{shape.text}</div>}
                    {shape.type === "ellipse" && !isEditingText && <div className="shape-copy">{shape.text}</div>}
                    {shape.type === "text" && !isEditingText && <div className="shape-copy text-shape-copy">{shape.text}</div>}
                    {shape.type === "diamond" && !isEditingText && <span className="shape-copy">{shape.text}</span>}
                    {selectedShapeId === shape.id && effectiveTool === "select" && !isEditingText ? (
                      <>
                        <button
                          type="button"
                          className="rotate-handle"
                          onPointerDown={(event) => handleRotatePointerDown(event, shape.id)}
                          aria-label="Rotate shape"
                        />
                        {resizeHandles.map((handle) => (
                          <button
                            key={handle}
                            type="button"
                            className={`resize-handle ${handle}`}
                            onPointerDown={(event) => handleResizePointerDown(event, shape.id, handle)}
                            aria-label={`Resize ${handle}`}
                          />
                        ))}
                      </>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <div className="board-note">
          {selectedShape ? `${selectedShape.name} selected` : "Canvas ready for collaboration"}
        </div>

        {selectedShape ? (
          <aside className="shape-editor shape-options panel">
              <h3>Stroke</h3>
              <div className="option-swatches">
                {strokePalette.map((item) =>
                  item.divider ? (
                    <span key={item.id} className="option-divider" aria-hidden="true" />
                  ) : (
                    <button
                      key={item.id}
                      type="button"
                      className={`swatch ${selectedShape.stroke === item.color ? "active" : ""}`}
                      style={{ "--swatch": item.color }}
                      onClick={() => updateSelectedShape({ stroke: item.color })}
                      aria-label={`Set stroke ${item.color}`}
                    />
                  )
                )}
              </div>

              <h3>Background</h3>
              <div className="option-swatches">
                {fillPalette.map((item) =>
                  item.divider ? (
                    <span key={item.id} className="option-divider" aria-hidden="true" />
                  ) : (
                    <button
                      key={item.id}
                      type="button"
                      className={`swatch ${selectedShape.fill === item.color ? "active" : ""} ${item.transparent ? "transparent" : ""}`}
                      style={{ "--swatch": item.transparent ? "#181a22" : item.color }}
                      onClick={() => updateSelectedShape({ fill: item.color })}
                      aria-label={`Set fill ${item.transparent ? "transparent" : item.color}`}
                    />
                  )
                )}
              </div>

              <h3>Stroke width</h3>
              <div className="option-rows">
                {strokeWidthOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`option-chip ${selectedShape.strokeWidth === option.value ? "active" : ""}`}
                    onClick={() => updateSelectedShape({ strokeWidth: option.value })}
                    aria-label={`Set stroke width ${option.value}`}
                  >
                    <span style={{ "--line-w": `${option.value}px` }} />
                  </button>
                ))}
              </div>

              <h3>Stroke style</h3>
              <div className="option-rows">
                {strokeStyleOptions.map((style) => (
                  <button
                    key={style}
                    type="button"
                    className={`option-chip ${selectedShape.strokeStyle === style ? "active" : ""}`}
                    onClick={() => updateSelectedShape({ strokeStyle: style })}
                    aria-label={`Set stroke style ${style}`}
                  >
                    {style === "solid" ? "—" : style === "dashed" ? "╌╌" : "┈┈"}
                  </button>
                ))}
              </div>

              <h3>Sloppiness</h3>
              <div className="option-rows">
                {sloppinessOptions.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    className={`option-chip ${selectedShape.sloppiness === mode ? "active" : ""}`}
                    onClick={() => updateSelectedShape({ sloppiness: mode })}
                    aria-label={`Set sloppiness ${mode}`}
                  >
                    {mode === "smooth" ? "∿" : mode === "normal" ? "≈" : "≋"}
                  </button>
                ))}
              </div>

              <h3>Edges</h3>
              <div className="option-rows">
                <button
                  type="button"
                  className={`option-chip ${selectedShape.edgeStyle === "round" ? "active" : ""}`}
                  onClick={() => updateSelectedShape({ edgeStyle: "round" })}
                  aria-label="Rounded edges"
                >
                  <span className="edge-icon round" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`option-chip ${selectedShape.edgeStyle === "sharp" ? "active" : ""}`}
                  onClick={() => updateSelectedShape({ edgeStyle: "sharp" })}
                  aria-label="Sharp edges"
                >
                  <span className="edge-icon sharp" aria-hidden="true" />
                </button>
              </div>

              <h3>Opacity</h3>
              <div className="opacity-row">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(selectedShape.opacity ?? 100)}
                  onChange={(event) => updateSelectedShape({ opacity: Number(event.target.value) })}
                />
                <div className="opacity-scale">
                  <span>0</span>
                  <span>100</span>
                </div>
              </div>

              <h3>Layers</h3>
              <div className="option-rows layer-buttons">
                <button type="button" className="option-chip" onClick={() => moveSelectedShapeLayer("back")} aria-label="Send to back">↓</button>
                <button type="button" className="option-chip" onClick={() => moveSelectedShapeLayer("backward")} aria-label="Send backward">↧</button>
                <button type="button" className="option-chip" onClick={() => moveSelectedShapeLayer("forward")} aria-label="Bring forward">↥</button>
                <button type="button" className="option-chip" onClick={() => moveSelectedShapeLayer("front")} aria-label="Bring to front">↑</button>
              </div>
          </aside>
        ) : null}

        <div className="board-bottom-controls">
          <div className="zoom-pad" role="group" aria-label="Zoom controls">
            <button type="button" className="zoom-btn" onClick={() => shiftZoom(-1)} aria-label="Zoom out">−</button>
            <span className="zoom-value">{zoom}%</span>
            <button type="button" className="zoom-btn" onClick={() => shiftZoom(1)} aria-label="Zoom in">+</button>
          </div>
          <div className="history-pad" role="group" aria-label="History controls">
            <button type="button" className="zoom-btn" onClick={handleUndo} disabled={!history.past.length} aria-label="Undo">↶</button>
            <button type="button" className="zoom-btn" onClick={handleRedo} disabled={!history.future.length} aria-label="Redo">↷</button>
          </div>
        </div>

        <div className="scene-menu-wrap">
          <div className="scene-menu-panel">
            <div className="scene-menu-item static"><span>Canvas background</span></div>
            <div className="scene-backgrounds">
              {menuBackgrounds.map((background) => (
                <button
                  key={background}
                  type="button"
                  className={`bg-swatch ${canvasBackground === background ? "active" : ""}`}
                  style={{ "--swatch": background }}
                  onClick={() => setCanvasBackground(background)}
                  aria-label={`Set canvas background ${background}`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}


