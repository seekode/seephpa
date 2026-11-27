import React, { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { ARCH_EDGES, ARCH_NODES } from '../data/architectureData';
import { ArchEdge, ArchNode, NodeId, ScenarioStep } from '../types';
import { NODE_ICONS } from './nodeIcons';
import { HelloKittyBow, HelloKittyHead } from './HelloKittyArt';

interface ArchitectureCanvasProps {
  selectedNodeId: NodeId | null;
  activeStep: ScenarioStep | null;
  scenarioAccentColor?: string;
  isLightMode: boolean;
  isKittyMode: boolean;
  manualZoomOffset: number;
  onWheelZoom: (delta: number) => void;
  panOffset: { x: number; y: number };
  onPanChange: (offset: { x: number; y: number }) => void;
  onSelectNode: (nodeId: NodeId) => void;
  onCanvasBackgroundClick: () => void;
}

const DIAGRAM_WIDTH = 1970;
const DIAGRAM_HEIGHT = 1020;
const NODE_HALF_W = 98;
const NODE_HALF_H = 50;

function getEdgeGeometry(edge: ArchEdge, nodesMap: Record<NodeId, ArchNode>) {
  const from = nodesMap[edge.from];
  const to = nodesMap[edge.to];

  // Sweeping HTTP return curve: Controller -> Utilisateur
  if (edge.isReturnHttp) {
    const startX = from.x - 42;
    const startY = from.y + NODE_HALF_H + 4;
    const endX = to.x;
    const endY = to.y + NODE_HALF_H + 6;
    const path = `M ${startX} ${startY} C ${startX - 240} 755, ${endX + 240} 755, ${endX} ${endY}`;
    return {
      path,
      reversePath: `M ${endX} ${endY} C ${endX + 240} 755, ${startX - 240} 755, ${startX} ${startY}`,
      labelX: (startX + endX) / 2,
      labelY: 710,
    };
  }

  // Diagonal dashed global helper: Utils -> Controller
  if (edge.id === 'utils-global-controller') {
    const startX = from.x + NODE_HALF_W - 4;
    const startY = from.y + 28;
    const endX = to.x - NODE_HALF_W + 8;
    const endY = to.y - 30;
    const midX = (startX + endX) / 2;
    const midY = (startY + endY) / 2;
    const path = `M ${startX} ${startY} Q ${midX + 18} ${midY - 14} ${endX} ${endY}`;
    return {
      path,
      reversePath: `M ${endX} ${endY} Q ${midX + 18} ${midY - 14} ${startX} ${startY}`,
      labelX: midX + 6,
      labelY: midY - 10,
    };
  }

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const isHorizontal = Math.abs(dx) >= Math.abs(dy);

  let startX = from.x;
  let startY = from.y;
  let endX = to.x;
  let endY = to.y;

  if (isHorizontal) {
    const sign = dx >= 0 ? 1 : -1;
    startX = from.x + sign * (NODE_HALF_W + 5);
    endX = to.x - sign * (NODE_HALF_W + 8);
  } else {
    const sign = dy >= 0 ? 1 : -1;
    startY = from.y + sign * (NODE_HALF_H + 5);
    endY = to.y - sign * (NODE_HALF_H + 8);
  }

  const labelX = (startX + endX) / 2;
  // Place horizontal arrow labels cleanly above the arrow shaft with generous breathing room
  const labelY = isHorizontal ? (startY + endY) / 2 - 22 : (startY + endY) / 2;

  return {
    path: `M ${startX} ${startY} L ${endX} ${endY}`,
    reversePath: `M ${endX} ${endY} L ${startX} ${startY}`,
    labelX,
    labelY,
  };
}

export const ArchitectureCanvas: React.FC<ArchitectureCanvasProps> = ({
  selectedNodeId,
  activeStep,
  scenarioAccentColor,
  isLightMode,
  isKittyMode,
  manualZoomOffset,
  onWheelZoom,
  panOffset,
  onPanChange,
  onSelectNode,
  onCanvasBackgroundClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? Math.max(520, window.innerHeight - 64) : 820,
  }));
  const [hoveredNodeId, setHoveredNodeId] = useState<NodeId | null>(null);
  const directPanRef = useRef(false);
  const ignoreWheelUntilRef = useRef(0);
  const wheelPanTimeoutRef = useRef<number | null>(null);
  const panOffsetRef = useRef(panOffset);
  panOffsetRef.current = panOffset;
  const dragState = useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      setViewport({
        width: el.clientWidth || window.innerWidth,
        height: el.clientHeight || window.innerHeight,
      });
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const nodesMap = useMemo(() => {
    return ARCH_NODES.reduce((acc, node) => {
      acc[node.id] = node;
      return acc;
    }, {} as Record<NodeId, ArchNode>);
  }, []);

  const focusedNodeId: NodeId | null = activeStep ? activeStep.focusNode : selectedNodeId;
  const hasRightPanel = Boolean(focusedNodeId);

  // Compute camera transform (scale, x, y)
  const camera = useMemo(() => {
    const cw = viewport.width;
    const ch = viewport.height;

    const fitScale = Math.min((cw - 40) / DIAGRAM_WIDTH, (ch - 105) / DIAGRAM_HEIGHT, 1.02);

    if (!focusedNodeId) {
      const scale = Math.max(0.38, Math.min(1.75, fitScale + manualZoomOffset));
      const x = (cw - DIAGRAM_WIDTH * scale) / 2 + panOffset.x;
      const y = (ch - DIAGRAM_HEIGHT * scale) / 2 - 4 + panOffset.y;
      return { scale, x, y };
    }

    const focusNode = nodesMap[focusedNodeId];

    // Bias camera slightly toward involved neighbor nodes so active flow edges remain framed
    let targetDiagramX = focusNode.x;
    let targetDiagramY = focusNode.y;

    if (activeStep && activeStep.involvedNodes.length > 1) {
      const others = activeStep.involvedNodes.map((id) => nodesMap[id]);
      const avgX = others.reduce((s, n) => s + n.x, 0) / others.length;
      const avgY = others.reduce((s, n) => s + n.y, 0) / others.length;
      const dx = Math.max(-185, Math.min(185, (avgX - focusNode.x) * 0.34));
      const dy = Math.max(-140, Math.min(140, (avgY - focusNode.y) * 0.34));
      targetDiagramX = focusNode.x + dx;
      targetDiagramY = focusNode.y + dy;
    }

    // Reserve right side for the wider detail/scenario popup on screens >= 840px
    const isDesktopSidePanel = cw >= 840;
    const panelWidth = isDesktopSidePanel
      ? cw >= 1536
        ? 730
        : cw >= 1280
          ? 680
          : cw >= 1024
            ? 610
            : 520
      : 0;
    const availableWidth = Math.max(320, cw - panelWidth);
    const baseFocusScale = isDesktopSidePanel
      ? Math.max(fitScale * 1.38, 0.86)
      : Math.max(fitScale * 1.1, 0.68);
    const scale = Math.max(0.42, Math.min(1.75, Math.min(baseFocusScale, 1.18) + manualZoomOffset));

    const screenCenterX = availableWidth * 0.5;
    const screenCenterY = isDesktopSidePanel ? ch * 0.48 : ch * 0.23;

    const x = screenCenterX - targetDiagramX * scale + panOffset.x;
    const y = screenCenterY - targetDiagramY * scale + panOffset.y;

    return { scale, x, y };
  }, [viewport, focusedNodeId, activeStep, nodesMap, manualZoomOffset, panOffset]);

  // Imperative motion values for silky camera glides on node/step switches + 1:1 instant drag/trackpad pan
  const camX = useMotionValue(camera.x);
  const camY = useMotionValue(camera.y);
  const camScale = useMotionValue(camera.scale);
  const hasMountedRef = useRef(false);
  const prevTargetKeyRef = useRef<string | null>(null);
  const targetKey = `${focusedNodeId ?? 'overview'}::${activeStep?.stepNumber ?? ''}`;

  useEffect(() => {
    const focusChanged = prevTargetKeyRef.current !== targetKey;
    prevTargetKeyRef.current = targetKey;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      camX.jump(camera.x);
      camY.jump(camera.y);
      camScale.jump(camera.scale);
      return;
    }

    // Only jump instantaneously when actively dragging or panning on the same focus target
    if (directPanRef.current && !focusChanged) {
      camX.jump(camera.x);
      camY.jump(camera.y);
      camScale.jump(camera.scale);
      return;
    }

    // Any node click, switch between nodes, scenario step, or Recadrer glides smoothly
    directPanRef.current = false;
    if (focusChanged) {
      ignoreWheelUntilRef.current = performance.now() + 240;
    }

    const opts = { duration: 0.62, ease: [0.22, 1, 0.36, 1] as const };
    const cx = animate(camX, camera.x, opts);
    const cy = animate(camY, camera.y, opts);
    const cs = animate(camScale, camera.scale, opts);

    return () => {
      cx.stop();
      cy.stop();
      cs.stop();
    };
  }, [camera.x, camera.y, camera.scale, targetKey, camX, camY, camScale]);

  // Determine which edges and nodes are highlighted
  const { highlightedEdges, highlightedNodes } = useMemo(() => {
    if (activeStep) {
      return {
        highlightedEdges: new Set(activeStep.activeEdges),
        highlightedNodes: new Set([activeStep.focusNode, ...activeStep.involvedNodes]),
      };
    }

    const activeNode = selectedNodeId || hoveredNodeId;
    if (activeNode) {
      const edges = new Set<string>();
      const nodes = new Set<NodeId>([activeNode]);

      for (const e of ARCH_EDGES) {
        if (e.from === activeNode || e.to === activeNode) {
          edges.add(e.id);
          nodes.add(e.from);
          nodes.add(e.to);
        }
      }
      if (activeNode === 'utils') {
        nodes.add('controller');
        nodes.add('model');
        nodes.add('views');
      }
      return { highlightedEdges: edges, highlightedNodes: nodes };
    }

    return { highlightedEdges: new Set<string>(), highlightedNodes: new Set<NodeId>() };
  }, [activeStep, selectedNodeId, hoveredNodeId]);

  const isFiltering = Boolean(activeStep || selectedNodeId || hoveredNodeId);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-node-bubble="true"]')) {
      return;
    }
    dragState.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: panOffset.x,
      originY: panOffset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.dragging) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragState.current.moved = true;
      directPanRef.current = true;
      onPanChange({
        x: dragState.current.originX + dx,
        y: dragState.current.originY + dy,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.dragging) return;
    const wasMoved = dragState.current.moved;
    dragState.current.dragging = false;
    directPanRef.current = false;

    if (!wasMoved && !(e.target as HTMLElement).closest('[data-node-bubble="true"]')) {
      onCanvasBackgroundClick();
    }
  };

  // Native non-passive wheel listener for smooth 2-finger trackpad panning (X & Y) + pinch-to-zoom (ctrlKey)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();

      // Ignore brief trailing trackpad momentum right after clicking a node to focus
      if (performance.now() < ignoreWheelUntilRef.current) {
        return;
      }

      // Trackpad pinch-to-zoom (or Ctrl/Cmd + wheel)
      if (e.ctrlKey || e.metaKey) {
        directPanRef.current = true;
        const zoomDelta = -e.deltaY * 0.008;
        onWheelZoom(Math.max(-0.15, Math.min(0.15, zoomDelta)));
        if (wheelPanTimeoutRef.current !== null) {
          window.clearTimeout(wheelPanTimeoutRef.current);
        }
        wheelPanTimeoutRef.current = window.setTimeout(() => {
          directPanRef.current = false;
        }, 120);
        return;
      }

      // Two-finger trackpad scroll (left/right & up/down) -> pan canvas 1:1
      directPanRef.current = true;
      onPanChange({
        x: panOffsetRef.current.x - e.deltaX,
        y: panOffsetRef.current.y - e.deltaY,
      });

      if (wheelPanTimeoutRef.current !== null) {
        window.clearTimeout(wheelPanTimeoutRef.current);
      }
      wheelPanTimeoutRef.current = window.setTimeout(() => {
        directPanRef.current = false;
      }, 120);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelPanTimeoutRef.current !== null) {
        window.clearTimeout(wheelPanTimeoutRef.current);
      }
    };
  }, [onPanChange, onWheelZoom]);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`relative w-full h-full overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing transition-colors duration-300 ${
        isKittyMode
          ? 'bg-canvas-grid-kitty'
          : isLightMode
            ? 'bg-canvas-grid-light'
            : 'bg-canvas-grid-dark'
      }`}
      aria-label="Schéma interactif de l'architecture PHP MVC"
    >
      {isKittyMode && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Giant soft Hello Kitty watermarks in corners */}
          <HelloKittyHead className="absolute -top-6 -left-6 w-40 h-36 opacity-25 -rotate-12" />
          <HelloKittyHead className="absolute top-12 right-10 w-32 h-28 opacity-25 rotate-12" />
          <HelloKittyHead className="absolute bottom-14 left-10 w-28 h-24 opacity-20 rotate-6" />

          {/* Playful Hello Kitty peeking from the bottom-right edge */}
          <div className="hidden lg:flex items-end gap-2 absolute bottom-12 right-8 opacity-90 drop-shadow-md">
            <div className="mb-10 px-3 py-1.5 rounded-2xl rounded-br-sm bg-white border-2 border-pink-400 text-xs font-extrabold text-pink-600 shadow-sm">
              PHP MVC Kawaii ! 🎀
            </div>
            <HelloKittyHead className="w-24 h-20 -rotate-6" />
          </div>

          {/* Floating cute bows & hearts */}
          <HelloKittyBow className="absolute top-24 left-1/3 w-9 h-6 opacity-35 -rotate-12" />
          <HelloKittyBow className="absolute bottom-24 right-1/3 w-8 h-5 opacity-35 rotate-12" />
          <span className="absolute top-1/2 left-6 text-2xl opacity-45">💗</span>
          <span className="absolute top-1/3 right-6 text-2xl opacity-45">🌸</span>
        </div>
      )}
      <motion.div
        style={{
          x: camX,
          y: camY,
          scale: camScale,
          width: DIAGRAM_WIDTH,
          height: DIAGRAM_HEIGHT,
          transformOrigin: '0 0',
        }}
        className="relative will-change-transform"
      >
        {/* Architectural Layer Background Zones */}
        <div
          className={`absolute rounded-3xl border pointer-events-none transition-opacity duration-300 ${
            isKittyMode
              ? 'bg-white/45 border-2 border-pink-400/75 shadow-sm shadow-pink-300/30'
              : isLightMode
                ? 'bg-amber-500/[0.04] border-amber-500/20'
                : 'bg-amber-400/[0.025] border-amber-400/15'
          } ${hasRightPanel ? 'opacity-50' : 'opacity-100'}`}
          style={{ left: 425, top: 430, width: 685, height: 185 }}
        >
          <span
            className={`absolute -top-3.5 left-6 px-3 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
              isKittyMode
                ? 'bg-pink-500 text-white border border-pink-600 shadow-xs'
                : isLightMode
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-slate-900 text-amber-300/90 border border-amber-500/30'
            }`}
          >
            {isKittyMode ? '🎀 Entrée & Routage HTTP' : 'Entrée & Routage HTTP'}
          </span>
        </div>

        <div
          className={`absolute rounded-3xl border border-dashed pointer-events-none transition-opacity duration-300 ${
            isKittyMode
              ? 'bg-white/45 border-2 border-rose-400/80 shadow-sm shadow-pink-300/30'
              : isLightMode
                ? 'bg-teal-500/[0.05] border-teal-500/30'
                : 'bg-teal-400/[0.03] border-teal-400/25'
          } ${selectedNodeId === 'utils' ? 'ring-2 ring-teal-400/40' : ''}`}
          style={{ left: 845, top: 85, width: 260, height: 180 }}
        >
          <span
            className={`absolute -top-3.5 left-5 px-3 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
              isKittyMode
                ? 'bg-rose-500 text-white border border-rose-600 shadow-xs'
                : isLightMode
                  ? 'bg-teal-100 text-teal-800 border border-teal-300'
                  : 'bg-slate-900 text-teal-300 border border-teal-500/30'
            }`}
          >
            {isKittyMode ? '💗 Portée globale' : 'Portée globale (partout)'}
          </span>
        </div>

        <div
          className={`absolute rounded-3xl border pointer-events-none transition-opacity duration-300 ${
            isKittyMode
              ? 'bg-white/45 border-2 border-pink-400/75 shadow-sm shadow-pink-300/30'
              : isLightMode
                ? 'bg-emerald-500/[0.04] border-emerald-500/20'
                : 'bg-emerald-400/[0.025] border-emerald-400/15'
          } ${hasRightPanel ? 'opacity-55' : 'opacity-100'}`}
          style={{ left: 1265, top: 85, width: 680, height: 180 }}
        >
          <span
            className={`absolute -top-3.5 left-6 px-3 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
              isKittyMode
                ? 'bg-pink-500 text-white border border-pink-600 shadow-xs'
                : isLightMode
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-slate-900 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {isKittyMode ? '🍓 Couche Données (PDO & SQL)' : 'Couche Données (PDO & SQL)'}
          </span>
        </div>

        <div
          className={`absolute rounded-3xl border pointer-events-none transition-opacity duration-300 ${
            isKittyMode
              ? 'bg-white/45 border-2 border-pink-400/75 shadow-sm shadow-pink-300/30'
              : isLightMode
                ? 'bg-pink-500/[0.04] border-pink-500/20'
                : 'bg-pink-400/[0.025] border-pink-400/15'
          } ${hasRightPanel ? 'opacity-55' : 'opacity-100'}`}
          style={{ left: 1265, top: 775, width: 680, height: 185 }}
        >
          <span
            className={`absolute -top-3.5 left-6 px-3 py-0.5 rounded-full text-xs font-semibold tracking-wide uppercase ${
              isKittyMode
                ? 'bg-rose-500 text-white border border-rose-600 shadow-xs'
                : isLightMode
                  ? 'bg-pink-100 text-pink-800 border border-pink-300'
                  : 'bg-slate-900 text-pink-300 border border-pink-500/30'
            }`}
          >
            {isKittyMode ? '🌸 Couche Présentation (Views & Templates)' : 'Couche Présentation (Views & src/templates/)'}
          </span>
        </div>

        {/* SVG Connections Layer */}
        <svg
          width={DIAGRAM_WIDTH}
          height={DIAGRAM_HEIGHT}
          className="absolute inset-0 pointer-events-none overflow-visible"
        >
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 1.5 L 9 5 L 0 8.5 z"
                fill={isLightMode ? '#64748b' : '#64748b'}
              />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7.5"
              markerHeight="7.5"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 1 L 9.5 5 L 0 9 z"
                fill={scenarioAccentColor || '#818cf8'}
              />
            </marker>
            <filter id="glow-edge" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {ARCH_EDGES.map((edge) => {
            const geom = getEdgeGeometry(edge, nodesMap);
            const isHighlighted = highlightedEdges.has(edge.id);
            const isDimmed = isFiltering && !isHighlighted;
            const activeStrokeColor = isKittyMode
              ? '#ec4899'
              : scenarioAccentColor || nodesMap[edge.from].color;

            const baseStroke = isKittyMode ? '#f472b6' : isLightMode ? '#94a3b8' : '#334155';
            const strokeColor = isHighlighted ? activeStrokeColor : baseStroke;

            const direction = activeStep?.edgeDirection ?? (edge.bidirectional ? 'both' : 'forward');
            const showForwardOrb =
              isHighlighted && (direction === 'forward' || direction === 'both' || !edge.bidirectional);
            const showReverseOrb =
              isHighlighted && edge.bidirectional && (direction === 'reverse' || direction === 'both');

            const pillWidth = edge.label.length * 7.4 + 24;

            return (
              <g
                key={edge.id}
                className="transition-opacity duration-300"
                style={{ opacity: isDimmed ? 0.18 : 1 }}
              >
                {/* Soft base track */}
                <path
                  d={geom.path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 3.4 : edge.dashed ? 2 : 2.4}
                  strokeDasharray={
                    edge.dashed ? '7 7' : edge.isReturnHttp && !isHighlighted ? '9 7' : undefined
                  }
                  markerEnd="url(#arrow-muted)"
                  markerStart={edge.bidirectional ? 'url(#arrow-muted)' : undefined}
                  opacity={isHighlighted ? 0.35 : 0.82}
                />

                {/* Animated active overlay stroke */}
                {isHighlighted && (
                  <path
                    d={
                      edge.bidirectional && direction === 'reverse'
                        ? geom.reversePath
                        : geom.path
                    }
                    fill="none"
                    stroke={activeStrokeColor}
                    strokeWidth={3.6}
                    strokeDasharray="10 6"
                    className="animate-dash-flow"
                    markerEnd="url(#arrow-active)"
                    markerStart={edge.bidirectional ? 'url(#arrow-active)' : undefined}
                    filter="url(#glow-edge)"
                  />
                )}

                {/* Subtle ambient flow on primary edges when idle */}
                {!isFiltering && !edge.dashed && (
                  <path
                    d={geom.path}
                    fill="none"
                    stroke={isLightMode ? '#6366f1' : '#818cf8'}
                    strokeWidth={1.8}
                    strokeDasharray="5 12"
                    className="animate-dash-flow-slow"
                    opacity={0.35}
                  />
                )}

                {/* Traveling data orbs when highlighted */}
                {showForwardOrb && (
                  <circle r="5.5" fill={activeStrokeColor} filter="url(#glow-edge)">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path={geom.path} />
                  </circle>
                )}

                {showReverseOrb && (
                  <circle r="5.5" fill="#f8fafc" stroke={activeStrokeColor} strokeWidth="2">
                    <animateMotion
                      dur="1.5s"
                      begin="0.65s"
                      repeatCount="indefinite"
                      path={geom.reversePath}
                    />
                  </circle>
                )}

                {/* Edge pill label */}
                <g transform={`translate(${geom.labelX}, ${geom.labelY})`}>
                  <rect
                    x={-pillWidth / 2}
                    y={-13}
                    width={pillWidth}
                    height={26}
                    rx={13}
                    fill={
                      isKittyMode
                        ? isHighlighted
                          ? '#fdf2f8'
                          : 'rgba(255, 255, 255, 0.95)'
                        : isHighlighted
                          ? isLightMode
                            ? '#ffffff'
                            : '#0f172a'
                          : isLightMode
                            ? 'rgba(248, 250, 252, 0.96)'
                            : 'rgba(15, 23, 42, 0.92)'
                    }
                    stroke={
                      isKittyMode
                        ? isHighlighted
                          ? '#db2777'
                          : '#f9a8d4'
                        : isHighlighted
                          ? activeStrokeColor
                          : isLightMode
                            ? '#cbd5e1'
                            : '#334155'
                    }
                    strokeWidth={isHighlighted ? 1.6 : 1.1}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="12"
                    fontWeight={isHighlighted ? 700 : 500}
                    fill={
                      isKittyMode
                        ? isHighlighted
                          ? '#831843'
                          : '#be185d'
                        : isHighlighted
                          ? isLightMode
                            ? '#0f172a'
                            : '#f8fafc'
                          : isLightMode
                            ? '#475569'
                            : '#94a3b8'
                    }
                  >
                    {edge.label}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Interactive Node Bubbles */}
        {ARCH_NODES.map((node) => {
          const Icon = NODE_ICONS[node.id];
          const isPrimaryFocus = focusedNodeId === node.id;
          const isHighlighted = highlightedNodes.has(node.id);
          const isDimmed = isFiltering && !isHighlighted;

          return (
            <motion.button
              key={node.id}
              type="button"
              data-node-bubble="true"
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node.id);
              }}
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId(null)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              style={{
                left: node.x - NODE_HALF_W,
                top: node.y - NODE_HALF_H,
                width: NODE_HALF_W * 2,
                height: NODE_HALF_H * 2,
                borderColor: isKittyMode
                  ? isPrimaryFocus
                    ? '#db2777'
                    : '#f472b6'
                  : isPrimaryFocus
                    ? node.color
                    : isHighlighted
                      ? `${node.color}99`
                      : undefined,
                boxShadow: isKittyMode
                  ? isPrimaryFocus
                    ? '0 0 0 4px rgba(236,72,153,0.28), 0 18px 35px -8px rgba(236,72,153,0.45)'
                    : '0 8px 20px -6px rgba(244,114,182,0.32)'
                  : isPrimaryFocus
                    ? `0 0 0 4px ${node.color}33, 0 18px 38px -8px ${node.color}55`
                    : isHighlighted
                      ? `0 10px 25px -8px ${node.color}35`
                      : undefined,
              }}
              className={`absolute rounded-2xl border px-3.5 py-3 text-left transition-all duration-300 cursor-pointer flex items-center gap-3 ${
                isKittyMode
                  ? 'bg-white/95 border-pink-300 hover:border-pink-400 shadow-md'
                  : isLightMode
                    ? 'bg-white/95 border-slate-300 hover:border-slate-400 shadow-md'
                    : 'bg-slate-900/95 border-slate-700/90 hover:border-slate-500 shadow-xl'
              } ${isDimmed ? 'opacity-25 saturate-50' : 'opacity-100'}`}
            >
              {/* Cute Hello Kitty SVG bow perched on every bubble in Kitty mode */}
              {isKittyMode && !(activeStep && isPrimaryFocus) && (
                <HelloKittyBow className="absolute -top-3.5 -left-3 w-8 h-5 pointer-events-none select-none -rotate-12 drop-shadow-sm" />
              )}

              {/* Animated Pulse Ring on Active Focus */}
              {isPrimaryFocus && (
                <span
                  className="absolute -inset-1.5 rounded-[20px] animate-ping pointer-events-none opacity-25"
                  style={{ border: `2px solid ${isKittyMode ? '#ec4899' : node.color}` }}
                />
              )}

              {/* Top Category Pill */}
              <span
                style={{
                  backgroundColor: isKittyMode
                    ? '#fce7f3'
                    : isLightMode
                      ? `${node.color}20`
                      : `${node.color}1f`,
                  color: isKittyMode ? '#9d174d' : isLightMode ? '#0f172a' : node.color,
                  borderColor: isKittyMode ? '#f9a8d4' : `${node.color}55`,
                }}
                className="absolute -top-2.5 right-3 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-wide border shadow-sm"
              >
                {node.badge}
              </span>

              {/* Scenario Active Step Indicator on Focused Node */}
              {activeStep && isPrimaryFocus && (
                <span
                  style={{ backgroundColor: isKittyMode ? '#ec4899' : scenarioAccentColor || node.color }}
                  className={`absolute -top-3 -left-2 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold shadow-md ${
                    isKittyMode ? 'text-white' : 'text-slate-950'
                  }`}
                >
                  {isKittyMode ? `🎀 Étape ${activeStep.stepNumber}` : `Étape ${activeStep.stepNumber}`}
                </span>
              )}

              {/* Icon Bubble */}
              <div
                style={{
                  backgroundColor: isKittyMode ? '#fdf2f8' : `${node.color}1e`,
                  borderColor: isKittyMode ? '#f472b6' : `${node.color}4d`,
                }}
                className="w-11 h-11 rounded-xl border-2 flex items-center justify-center shrink-0"
              >
                {isKittyMode && node.id === 'user' ? (
                  <HelloKittyHead className="w-9 h-8" />
                ) : (
                  <Icon className="w-5 h-5" style={{ color: isKittyMode ? '#e11d48' : node.color }} />
                )}
              </div>

              {/* Node Title & Subtitle */}
              <div className="min-w-0 flex-1">
                <div
                  className={`font-bold text-[15px] leading-tight ${
                    isKittyMode
                      ? 'text-pink-950'
                      : isLightMode
                        ? 'text-slate-900'
                        : 'text-slate-100'
                  }`}
                >
                  {node.label}
                </div>
                <div
                  className={`text-[11.5px] leading-snug mt-0.5 line-clamp-2 ${
                    isKittyMode
                      ? 'text-pink-700/80'
                      : isLightMode
                        ? 'text-slate-600'
                        : 'text-slate-400'
                  }`}
                >
                  {node.subtitle}
                </div>
              </div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
};
