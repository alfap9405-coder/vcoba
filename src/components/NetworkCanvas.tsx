import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  Smartphone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CANVAS_HEIGHT,
  CANVAS_STAGE_PRESETS,
  CANVAS_WIDTH,
  CANVAS_ZONES,
  NETWORK_EDGES,
  NETWORK_NODES,
} from '../data/marketNetworkData';
import {
  FlowMode,
  MarketRolePillar,
  NetworkEdge,
  NetworkNode,
  SimulationPacket,
} from '../types/trading';
import { clampZoom, transformPanDelta } from '../utils/matchingEngine';
import { Authentic3DLogo } from './Authentic3DLogo';

interface NetworkCanvasProps {
  flowMode: FlowMode;
  rolePillar?: MarketRolePillar;
  selectedNodeId: string | null;
  onSelectNode: (node: NetworkNode) => void;
  activePacket: SimulationPacket | null;
  bestBid: number | null;
  bestAsk: number | null;
  spread: number | null;
}

function buildRoundedOrthogonalPath(
  waypoints: Array<{ x: number; y: number }>,
  radius = 8
): string {
  if (waypoints.length === 0) return '';
  if (waypoints.length === 1) return `M ${waypoints[0].x} ${waypoints[0].y}`;
  if (waypoints.length === 2) {
    return `M ${waypoints[0].x} ${waypoints[0].y} L ${waypoints[1].x} ${waypoints[1].y}`;
  }

  let d = `M ${waypoints[0].x} ${waypoints[0].y}`;
  for (let i = 1; i < waypoints.length - 1; i++) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    const next = waypoints[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const len2 = Math.hypot(v2x, v2y);

    if (len1 === 0 || len2 === 0) {
      d += ` L ${curr.x} ${curr.y}`;
      continue;
    }

    const r = Math.min(radius, len1 / 2, len2 / 2);
    const p1x = curr.x - (v1x / len1) * r;
    const p1y = curr.y - (v1y / len1) * r;
    const p2x = curr.x + (v2x / len2) * r;
    const p2y = curr.y + (v2y / len2) * r;

    d += ` L ${p1x} ${p1y} Q ${curr.x} ${curr.y} ${p2x} ${p2y}`;
  }
  const last = waypoints[waypoints.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function getEdgeStroke(
  edge: NetworkEdge,
  isHighlighted: boolean,
  isDimmed: boolean,
  dimOpacity = 0.16
) {
  if (isHighlighted) {
    return {
      stroke: edge.style.includes('navy') ? '#1D4ED8' : '#EA580C',
      strokeWidth: edge.style.startsWith('dashed') ? 3.9 : 3.6,
      strokeDasharray: edge.style.startsWith('dashed') ? '8 5' : undefined,
      opacity: 1,
    };
  }
  const baseOpacity = isDimmed ? dimOpacity : 0.80;
  switch (edge.style) {
    case 'solid_orange':
      return { stroke: '#EA580C', strokeWidth: 2, opacity: baseOpacity };
    case 'dashed_orange':
      return {
        stroke: '#F97316',
        strokeWidth: 1.9,
        strokeDasharray: '6 5',
        opacity: baseOpacity,
      };
    case 'solid_navy':
      return { stroke: '#1E3A5F', strokeWidth: 2, opacity: baseOpacity };
    case 'dashed_navy':
      return {
        stroke: '#334155',
        strokeWidth: 1.9,
        strokeDasharray: '6 5',
        opacity: baseOpacity,
      };
    default:
      return { stroke: '#94A3B8', strokeWidth: 1.6, opacity: baseOpacity };
  }
}

export const NetworkCanvas: React.FC<NetworkCanvasProps> = ({
  flowMode,
  rolePillar = 'all',
  selectedNodeId,
  onSelectNode,
  activePacket,
  bestBid,
  bestAsk,
  spread,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState({ width: 1200, height: 640 });
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isTiltedMobile, setIsTiltedMobile] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [zoom, setZoom] = useState(0.42);
  const [pan, setPan] = useState({ x: 16, y: 12 });
  const [isDragging, setIsDragging] = useState(false);
  const [activeStagePreset, setActiveStagePreset] = useState<string>('overview');

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
    moved: false,
  });

  const pinchRef = useRef<{
    active: boolean;
    initialDist: number;
    initialZoom: number;
  }>({
    active: false,
    initialDist: 0,
    initialZoom: 0.42,
  });

  useEffect(() => {
    const checkViewport = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileViewport(mobile);
      setIsTiltedMobile((prev) => {
        if (mobile && window.innerHeight > window.innerWidth) {
          return true;
        }
        if (!mobile) {
          return false;
        }
        return prev;
      });
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoxSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen, isTiltedMobile]);

  const effectiveViewportW = isTiltedMobile ? boxSize.height : boxSize.width;
  const effectiveViewportH = isTiltedMobile ? boxSize.width : boxSize.height;

  const fitToScreen = useCallback(() => {
    const padX = 24;
    const padY = 24;
    const rawScale = Math.min(
      (effectiveViewportW - padX) / CANVAS_WIDTH,
      (effectiveViewportH - padY) / CANVAS_HEIGHT
    );
    const nextZoom = clampZoom(rawScale);
    const contentW = CANVAS_WIDTH * nextZoom;
    const contentH = CANVAS_HEIGHT * nextZoom;
    setZoom(nextZoom);
    setPan({
      x: Math.round((effectiveViewportW - contentW) / 2),
      y: Math.round((effectiveViewportH - contentH) / 2),
    });
    setActiveStagePreset('overview');
  }, [effectiveViewportW, effectiveViewportH]);

  useEffect(() => {
    fitToScreen();
  }, [fitToScreen]);

  const focusStagePreset = (presetId: string) => {
    const preset = CANVAS_STAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset || preset.id === 'overview') {
      fitToScreen();
      return;
    }
    const targetZoom = clampZoom(preset.zoom);
    setZoom(targetZoom);
    setPan({
      x: Math.round(effectiveViewportW / 2 - preset.targetX * targetZoom),
      y: Math.round(effectiveViewportH / 2 - preset.targetY * targetZoom),
    });
    setActiveStagePreset(preset.id);
  };

  // Frame the selected node together with all connected neighbors and edge waypoints beside the drawer
  useEffect(() => {
    if (!selectedNodeId) return;
    const node = NETWORK_NODES.find((n) => n.id === selectedNodeId);
    if (!node) return;

    const connectedNodes = [node];
    const connectedEdgeWaypoints: Array<{ x: number; y: number }> = [];
    for (const edge of NETWORK_EDGES) {
      if (edge.from === selectedNodeId || edge.to === selectedNodeId) {
        const peerId = edge.from === selectedNodeId ? edge.to : edge.from;
        const peer = NETWORK_NODES.find((n) => n.id === peerId);
        if (peer) connectedNodes.push(peer);
        connectedEdgeWaypoints.push(...edge.waypoints);
      }
    }

    const xs = [
      ...connectedNodes.map((n) => n.x),
      ...connectedNodes.map((n) => n.x + n.width),
      ...connectedEdgeWaypoints.map((p) => p.x),
    ];
    const ys = [
      ...connectedNodes.map((n) => n.y),
      ...connectedNodes.map((n) => n.y + n.height),
      ...connectedEdgeWaypoints.map((p) => p.y),
    ];

    const minX = Math.min(...xs) - 56;
    const minY = Math.min(...ys) - 48;
    const maxX = Math.max(...xs) + 56;
    const maxY = Math.max(...ys) + 48;

    const boxW = Math.max(400, maxX - minX);
    const boxH = Math.max(300, maxY - minY);
    const availW =
      effectiveViewportW >= 768
        ? Math.max(420, effectiveViewportW - 464)
        : effectiveViewportW;
    const availH = effectiveViewportH;

    const fitScale = Math.min(
      (availW - 32) / boxW,
      (availH - 32) / boxH,
      0.56
    );
    const targetZoom = clampZoom(fitScale);
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setZoom(targetZoom);
    setPan({
      x: Math.round(availW / 2 - centerX * targetZoom),
      y: Math.round(availH / 2 - centerY * targetZoom),
    });

    containerRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
  }, [selectedNodeId, effectiveViewportW, effectiveViewportH]);

  const handleZoomBy = (delta: number) => {
    setZoom((prev) => {
      const next = clampZoom(prev + delta);
      const ratio = next / prev;
      const centerX = effectiveViewportW / 2;
      const centerY = effectiveViewportH / 2;
      setPan((p) => ({
        x: Math.round(centerX - (centerX - p.x) * ratio),
        y: Math.round(centerY - (centerY - p.y) * ratio),
      }));
      return next;
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.1 : -0.1;
    handleZoomBy(step);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (e.target as HTMLElement).closest('button[data-canvas-control="true"]')
    ) {
      return;
    }
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const rawDx = e.clientX - dragRef.current.startX;
    const rawDy = e.clientY - dragRef.current.startY;
    if (Math.hypot(rawDx, rawDy) > 4) {
      dragRef.current.moved = true;
    }
    const delta = transformPanDelta(rawDx, rawDy, isTiltedMobile);
    setPan({
      x: dragRef.current.originPanX + delta.x,
      y: dragRef.current.originPanY + delta.y,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchRef.current = {
        active: true,
        initialDist: dist,
        initialZoom: zoom,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current.active) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (pinchRef.current.initialDist > 0) {
        const scaleFactor = dist / pinchRef.current.initialDist;
        setZoom(clampZoom(pinchRef.current.initialZoom * scaleFactor));
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchRef.current.active = false;
    }
  };

  const activeNodeSet = useMemo(
    () => new Set(activePacket?.pathNodeIds ?? []),
    [activePacket]
  );
  const activeEdgeSet = useMemo(
    () => new Set(activePacket?.edgeIds ?? []),
    [activePacket]
  );

  const selectedConnectionSets = useMemo(() => {
    const edgeIds = new Set<string>();
    const nodeIds = new Set<string>();
    if (!selectedNodeId) return { edgeIds, nodeIds };
    nodeIds.add(selectedNodeId);
    for (const edge of NETWORK_EDGES) {
      if (edge.from === selectedNodeId || edge.to === selectedNodeId) {
        edgeIds.add(edge.id);
        nodeIds.add(edge.from);
        nodeIds.add(edge.to);
      }
    }
    return { edgeIds, nodeIds };
  }, [selectedNodeId]);

  const isNodeMatchesMode = useCallback(
    (node: NetworkNode) => {
      const flowOk =
        flowMode === 'all' ||
        node.flowScope === 'all' ||
        node.flowScope === flowMode;
      const roleOk = rolePillar === 'all' || node.rolePillar === rolePillar;
      return flowOk && roleOk;
    },
    [flowMode, rolePillar]
  );

  const isEdgeMatchesMode = useCallback(
    (edge: NetworkEdge) => {
      const flowOk =
        flowMode === 'all' ||
        edge.flowScope === 'all' ||
        edge.flowScope === flowMode;
      const roleOk =
        rolePillar === 'all' ||
        !edge.rolePillar ||
        edge.rolePillar === rolePillar;
      return flowOk && roleOk;
    },
    [flowMode, rolePillar]
  );

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 bg-[#F4F5F7] flex flex-col'
          : 'relative rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden'
      }
    >
      {/* Interactive Canvas Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4 border-b border-slate-200 bg-white z-20">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
          <span className="text-xs font-semibold text-slate-900 whitespace-nowrap mr-1">
            Fokus Lapisan:
          </span>
          {CANVAS_STAGE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              data-canvas-control="true"
              onClick={() => focusStagePreset(preset.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeStagePreset === preset.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-canvas-control="true"
            onClick={() => handleZoomBy(-0.15)}
            aria-label="Perkecil tampilan jaringan"
            className="min-h-[36px] min-w-[36px] px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <span
            data-testid="zoom-level-readout"
            className="font-mono tabular-nums text-xs font-semibold text-slate-700 px-2 min-w-[52px] text-center"
          >
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            data-canvas-control="true"
            onClick={() => handleZoomBy(0.15)}
            aria-label="Perbesar tampilan jaringan"
            className="min-h-[36px] min-w-[36px] px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            data-canvas-control="true"
            onClick={fitToScreen}
            aria-label="Reset posisi dan skala jaringan"
            className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Pas Layar</span>
          </button>

          <button
            type="button"
            data-canvas-control="true"
            onClick={() => setIsTiltedMobile((v) => !v)}
            aria-pressed={isTiltedMobile}
            aria-label="Ubah mode layar miring lanskap"
            className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              isTiltedMobile
                ? 'border-orange-500 bg-orange-600 text-white'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
            }`}
          >
            <Smartphone
              className={`w-3.5 h-3.5 ${isTiltedMobile ? 'rotate-90' : ''} transition-transform`}
            />
            <span>
              {isTiltedMobile
                ? 'Miring Aktif'
                : isMobileViewport
                  ? 'Mode Miring'
                  : 'Lanskap Miring'}
            </span>
          </button>

          <button
            type="button"
            data-canvas-control="true"
            onClick={() => setIsFullscreen((v) => !v)}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Buka layar penuh'}
            className="min-h-[36px] min-w-[36px] px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main Pan & Zoom Viewport */}
      <div
        ref={containerRef}
        data-testid="network-canvas-viewport"
        data-tilted={isTiltedMobile ? 'true' : 'false'}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative w-full overflow-hidden network-grid-bg select-none touch-none ${
          isFullscreen ? 'flex-1' : 'h-[540px] sm:h-[580px] lg:h-[620px]'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        <div
          style={
            isTiltedMobile
              ? {
                  width: boxSize.height,
                  height: boxSize.width,
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  transform: 'translate(-50%, -50%) rotate(90deg)',
                  transformOrigin: 'center center',
                }
              : {
                  width: '100%',
                  height: '100%',
                  position: 'relative',
                }
          }
        >
          {/* Zoom & Pan Layer */}
          <div
            style={{
              width: CANVAS_WIDTH,
              height: CANVAS_HEIGHT,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0',
            }}
            className="relative"
          >
            {/* Architectural Zone Backdrops (9 Columns + Top Bilateral Strip) */}
            {CANVAS_ZONES.map((zone) => {
              const borderStyle = zone.dashed ? 'border-2 border-dashed' : 'border';
              const toneCls =
                zone.tone === 'orange'
                  ? 'border-orange-300 bg-orange-50/30 text-orange-900'
                  : zone.tone === 'navy'
                    ? 'border-[#1E3A5F]/30 bg-slate-50/60 text-[#1E3A5F]'
                    : 'border-slate-300/80 bg-white/45 text-slate-800';
              return (
                <div
                  key={zone.id}
                  style={{
                    left: zone.x,
                    top: zone.y,
                    width: zone.width,
                    height: zone.height,
                  }}
                  className={`absolute rounded-2xl transition-opacity ${borderStyle} ${toneCls}`}
                >
                  <div className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="truncate">{zone.title}</span>
                    {zone.badge && (
                      <span className="font-mono text-[10px] opacity-70 shrink-0">
                        {zone.badge}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* SVG Orthogonal Edges & Animated Simulation Packets */}
            <svg
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
              className="absolute inset-0 pointer-events-none"
            >
              <defs>
                <marker
                  id="arrow-orange"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#EA580C" />
                </marker>
                <marker
                  id="arrow-navy"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#1E3A5F" />
                </marker>
                <marker
                  id="arrow-gray"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5"
                  markerHeight="5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#94A3B8" />
                </marker>
              </defs>

              {NETWORK_EDGES.map((edge, edgeIdx) => {
                const pathD = buildRoundedOrthogonalPath(edge.waypoints);
                const matchesMode = isEdgeMatchesMode(edge);
                const isPacketEdge = activeEdgeSet.has(edge.id);
                const isSelectedEdge = selectedConnectionSets.edgeIds.has(edge.id);
                const isHighlighted = isPacketEdge || isSelectedEdge;
                const hasSelectionDim =
                  (activeEdgeSet.size > 0 || selectedConnectionSets.edgeIds.size > 0) &&
                  !isHighlighted;
                const dimOpacity = selectedConnectionSets.edgeIds.size > 0 ? 0.14 : 0.34;
                const styleProps = getEdgeStroke(
                  edge,
                  isHighlighted,
                  !matchesMode || hasSelectionDim,
                  dimOpacity
                );

                const markerId = edge.style.includes('navy')
                  ? 'url(#arrow-navy)'
                  : edge.style.includes('gray')
                    ? 'url(#arrow-gray)'
                    : 'url(#arrow-orange)';

                const midIdx = Math.floor(edge.waypoints.length / 2);
                const labelPt = edge.labelPos ?? {
                  x: edge.waypoints[midIdx].x,
                  y: edge.waypoints[midIdx].y - 10,
                };
                const showLabel =
                  Boolean(edge.label) &&
                  (isHighlighted ||
                    (matchesMode && !hasSelectionDim));

                const isFastEdge =
                  edge.id.includes('fpga') ||
                  edge.id.includes('hft') ||
                  edge.id.includes('clob') ||
                  edge.id.includes('match') ||
                  edge.id.includes('mdf');
                const isPostTrade =
                  edge.id.includes('rtgs') ||
                  edge.id.includes('csd') ||
                  edge.id.includes('ccp') ||
                  edge.id.includes('traderepo') ||
                  edge.id.includes('oversight');
                const ambientDur = isFastEdge ? '1.6s' : isPostTrade ? '3.0s' : '2.3s';
                const staggerBegin = `-${((edgeIdx * 0.43) % 3.1).toFixed(2)}s`;

                const pulseColor = isPacketEdge
                  ? activePacket?.side === 'BUY'
                    ? '#059669'
                    : '#EA580C'
                  : edge.style.includes('navy')
                    ? '#1D4ED8'
                    : edge.style.includes('gray')
                      ? '#64748B'
                      : '#EA580C';

                return (
                  <g key={edge.id}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={styleProps.stroke}
                      strokeWidth={styleProps.strokeWidth}
                      strokeDasharray={styleProps.strokeDasharray}
                      opacity={styleProps.opacity}
                      markerEnd={markerId}
                    />
                    {showLabel && edge.label && (
                      <g transform={`translate(${labelPt.x}, ${labelPt.y})`}>
                        <rect
                          x={-Math.max(
                            54,
                            Math.round(edge.label.length * 3.0 + 12)
                          )}
                          y="-9"
                          width={Math.max(
                            108,
                            Math.round(edge.label.length * 6.0 + 24)
                          )}
                          height="17"
                          rx="4"
                          fill={isHighlighted ? '#FFF7ED' : '#FFFFFF'}
                          stroke={isHighlighted ? '#EA580C' : '#E2E8F0'}
                          strokeWidth={isHighlighted ? '1.3' : '1'}
                        />
                        <text
                          textAnchor="middle"
                          y="2.5"
                          fontSize="9"
                          fontWeight="600"
                          fill={isHighlighted ? '#9A3412' : '#334155'}
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}

                    {(matchesMode || isHighlighted) && (
                      <circle
                        r={isHighlighted ? 7.5 : 4}
                        fill={pulseColor}
                        stroke="#FFFFFF"
                        strokeWidth={isHighlighted ? 2.2 : 1.2}
                        opacity={isHighlighted ? 1 : hasSelectionDim ? 0.32 : 0.9}
                      >
                        <animateMotion
                          dur={isHighlighted ? '1.7s' : ambientDur}
                          begin={isHighlighted ? '0s' : staggerBegin}
                          repeatCount="indefinite"
                          path={pathD}
                        />
                      </circle>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Interactive Node Cards with Authentic 3D Logos */}
            {NETWORK_NODES.map((node) => {
              const matchesMode = isNodeMatchesMode(node);
              const isSelected = selectedNodeId === node.id;
              const isConnectedNeighbor =
                !isSelected && selectedConnectionSets.nodeIds.has(node.id);
              const isInActivePath = activeNodeSet.has(node.id);

              const isFilledOrange = node.visualStyle === 'filled_orange';
              const isFilledNavy = node.visualStyle === 'filled_navy';
              const isOutlinedNavy = node.visualStyle === 'outlined_navy';

              let cardClasses =
                'bg-white border-2 border-[#EA580C] text-slate-900 hover:bg-orange-50/40';
              if (isFilledOrange) {
                cardClasses =
                  'bg-[#EA580C] border-2 border-[#C2410C] text-white hover:bg-orange-700';
              } else if (isFilledNavy) {
                cardClasses =
                  'bg-[#1E3A5F] border-2 border-[#0F172A] text-white hover:bg-slate-900';
              } else if (isOutlinedNavy) {
                cardClasses =
                  'bg-white border-2 border-[#1E3A5F] text-slate-900 hover:bg-slate-50';
              }

              const isInvertedLogo = isFilledOrange || isFilledNavy;

              return (
                <button
                  key={node.id}
                  type="button"
                  data-testid={`node-${node.id}`}
                  onClick={() => {
                    if (!dragRef.current.moved) onSelectNode(node);
                  }}
                  style={{
                    left: node.x,
                    top: node.y,
                    width: node.width,
                    height: node.height,
                  }}
                  className={`group absolute rounded-xl px-2 py-1.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer shadow-sm ${cardClasses} ${
                    isSelected
                      ? 'ring-4 ring-sky-500 scale-[1.03] z-20'
                      : isConnectedNeighbor
                        ? 'ring-3 ring-sky-400/80 z-20'
                        : 'z-10'
                  } ${
                    isInActivePath ? 'ring-4 ring-emerald-400 shadow-lg z-20' : ''
                  } ${!matchesMode ? 'opacity-25' : 'opacity-100'}`}
                >
                  <Authentic3DLogo
                    kind={node.logoKind}
                    size={node.height >= 108 ? 44 : 36}
                    inverted={isInvertedLogo}
                  />
                  <span
                    className={`mt-1 text-[11px] font-bold leading-tight line-clamp-1 ${
                      isInvertedLogo ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {node.shortLabel}
                  </span>
                  <span
                    className={`text-[9px] leading-tight line-clamp-1 ${
                      isInvertedLogo ? 'text-white/85' : 'text-slate-500'
                    }`}
                  >
                    {node.id === 'clob_core' &&
                    bestBid !== null &&
                    bestAsk !== null
                      ? `Bid ${bestBid.toFixed(1)} · Ask ${bestAsk.toFixed(1)} (Spr ${spread?.toFixed(2)})`
                      : node.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {isTiltedMobile && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-medium whitespace-nowrap">
            Tampilan Miring Aktif · Geser & Zoom +/- untuk eksplorasi
          </div>
        )}
      </div>

      {/* Multi-Directional Legend Footer */}
      <div className="px-4 py-2 border-t border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-[#EA580C] inline-block" />
            <span>Alur Order / B-Book / Co-Lo HFT</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-[#1E3A5F] inline-block" />
            <span>Bank / ECN / Kliring CCP / Custody</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-500 inline-block" />
            <span>Siaran Harga (MDF), Margin Call &amp; Audit</span>
          </span>
        </div>
        <div className="font-mono tabular-nums text-slate-500">
          {NETWORK_NODES.length} Entitas · {NETWORK_EDGES.length} Alur 4-Arah
        </div>
      </div>
    </div>
  );
};
