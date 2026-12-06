import React, { useEffect, useMemo } from 'react';
import { ArrowRight, MapPin, Play, X } from 'lucide-react';
import { NETWORK_EDGES, NETWORK_NODES } from '../data/marketNetworkData';
import { NetworkNode } from '../types/trading';
import { Authentic3DLogo } from './Authentic3DLogo';
import { RealWorldBrandLogo } from './RealWorldBrandLogo';

interface NodeDetailDrawerProps {
  node: NetworkNode | null;
  onClose: () => void;
  onSimulateFromNode: (node: NetworkNode) => void;
  onSelectNode?: (node: NetworkNode) => void;
}

export const NodeDetailDrawer: React.FC<NodeDetailDrawerProps> = ({
  node,
  onClose,
  onSimulateFromNode,
  onSelectNode,
}) => {
  useEffect(() => {
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [node, onClose]);

  const connectedRoutes = useMemo(() => {
    if (!node) return [];
    const nodeMap = new Map(NETWORK_NODES.map((n) => [n.id, n]));
    return NETWORK_EDGES.filter((e) => e.from === node.id || e.to === node.id).map((edge) => {
      const isOutgoing = edge.from === node.id;
      const peerId = isOutgoing ? edge.to : edge.from;
      const peerNode = nodeMap.get(peerId);
      const isDashed = edge.style.startsWith('dashed');
      return {
        edge,
        isOutgoing,
        isDashed,
        peerNode,
      };
    });
  }, [node]);

  if (!node) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="node-detail-title"
      className="fixed inset-0 z-50 pointer-events-none flex items-end sm:items-center justify-end"
    >
      <div
        className="pointer-events-auto w-full sm:max-w-md h-[56vh] sm:h-full bg-white/98 backdrop-blur-sm border-t sm:border-t-0 sm:border-l border-slate-200 shadow-2xl flex flex-col overflow-hidden rounded-t-3xl sm:rounded-none"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/60">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-white flex items-center justify-center shadow-sm shrink-0">
              <Authentic3DLogo kind={node.logoKind} size={52} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
                <span>{node.code}</span>
                <span aria-hidden="true">·</span>
                <span>Latensi {node.latencyLabel}</span>
              </div>
              <h2
                id="node-detail-title"
                className="text-lg font-bold text-slate-900 leading-snug mt-0.5"
              >
                {node.title}
              </h2>
              {node.location && (
                <p className="text-xs text-slate-600 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span>{node.location}</span>
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail entitas"
            className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div>
            <h3 className="text-xs font-bold text-slate-900 mb-1.5">
              Penjelasan Lengkap untuk Pemula
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{node.summary}</p>
          </div>

          {connectedRoutes.length > 0 && (
            <div
              data-testid="connected-routes-list"
              className="pt-4 border-t border-slate-100"
            >
              <h3 className="text-xs font-bold text-slate-900 mb-1">
                Jalur Panah Terhubung di Peta ({connectedRoutes.length})
              </h3>
              <p className="text-[11px] text-slate-500 mb-2.5">
                Jalur terkait (termasuk garis putus-putus) sedang disorot langsung di kanvas kiri.
              </p>
              <div className="space-y-2">
                {connectedRoutes.map(({ edge, isOutgoing, isDashed, peerNode }) => (
                  <button
                    key={edge.id}
                    type="button"
                    onClick={() => peerNode && onSelectNode?.(peerNode)}
                    className="w-full text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-orange-50/50 hover:border-orange-300 px-3 py-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="text-slate-900 inline-flex items-center gap-1.5 min-w-0 truncate">
                        <span className="font-mono text-orange-700 shrink-0">
                          {isOutgoing ? 'Keluar →' : '← Masuk'}
                        </span>
                        <span className="truncate">{peerNode?.shortLabel ?? edge.to}</span>
                      </span>
                      <span
                        className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                          isDashed
                            ? 'bg-slate-200/80 text-slate-800 border border-dashed border-slate-400'
                            : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {isDashed ? 'Panah Putus-Putus' : 'Panah Solid'}
                      </span>
                    </div>
                    {edge.label && (
                      <div className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-1">
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{edge.label}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {node.mainFunctions.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 mb-2">
                Fungsi Utama di Pasar Finansial
              </h3>
              <ul className="space-y-2">
                {node.mainFunctions.map((fn, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span className="font-mono text-xs font-bold text-orange-600 mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="leading-relaxed">{fn}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {node.realWorldExamples.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 mb-2.5">
                {node.realWorldExamples.length} Contoh Nyata di Industri Global &amp; Indonesia
              </h3>
              <div className="space-y-2.5">
                {node.realWorldExamples.map((ex) => (
                  <div
                    key={ex.name}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex items-start gap-3"
                  >
                    <RealWorldBrandLogo brandKey={ex.brandKey} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{ex.name}</span>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {ex.countryOrScope}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {ex.roleNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-900 mb-1.5">
              Cara Kerja di Jaringan Trading
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">{node.mechanismDetail}</p>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-orange-800 mb-1.5">
              Peran di Bilateral vs Multilateral
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {node.bilateralVsMultilateralNote}
            </p>
          </div>

          {node.keyMetrics.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 mb-2.5">
                Karakteristik Teknis
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {node.keyMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                  >
                    <div className="text-[11px] text-slate-500">{m.label}</div>
                    <div className="text-xs font-bold text-slate-900 font-mono tabular-nums mt-0.5">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-3">
          {node.canSimulateOrder ? (
            <button
              type="button"
              onClick={() => onSimulateFromNode(node)}
              className="w-full min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Simulasikan Order dari {node.shortLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Kembali ke Peta Jaringan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
