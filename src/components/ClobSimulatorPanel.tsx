import React from 'react';
import { ArrowRight, Play, RotateCcw, ShieldCheck, Zap } from 'lucide-react';
import {
  OrderBookEntry,
  SimulationPacket,
  TradeExecution,
} from '../types/trading';
import { computeSpreadAndMid } from '../utils/matchingEngine';
import { RealWorldBrandLogo } from './RealWorldBrandLogo';

interface ClobSimulatorPanelProps {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  trades: TradeExecution[];
  activePacket: SimulationPacket | null;
  mechanism: 'bilateral_abook' | 'bilateral_bbook';
  onChangeMechanism: (m: 'bilateral_abook' | 'bilateral_bbook') => void;
  onSubmitOrder: (e: React.FormEvent) => void;
  onResetBook: () => void;
}

export const ClobSimulatorPanel: React.FC<ClobSimulatorPanelProps> = ({
  bids,
  asks,
  trades,
  activePacket,
  mechanism,
  onChangeMechanism,
  onSubmitOrder,
  onResetBook,
}) => {
  const { bestBid, bestAsk, spread, midPrice } = computeSpreadAndMid(bids, asks);

  const maxDepthQty = Math.max(
    1,
    ...bids.map((b) => b.remainingQty),
    ...asks.map((a) => a.remainingQty)
  );

  return (
    <section
      id="simulator-clob"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      {/* Left: Streamlined Retail B-Book / A-Book Order Simulator */}
      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Simulator Pengiriman Order Ritel
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Khusus jalur ritel (B-Book &amp; A-Book) — pilih skema lalu klik satu tombol untuk mengirim order.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetBook}
              aria-label="Reset antrean order book CLOB"
              className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <form onSubmit={onSubmitOrder} className="space-y-4">
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Jalur Order Nasabah Ritel
              </span>
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => onChangeMechanism('bilateral_bbook')}
                  className={`px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mechanism === 'bilateral_bbook'
                      ? 'bg-[#EA580C] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/60 hover:text-slate-900'
                  }`}
                >
                  Ritel B-Book
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMechanism('bilateral_abook')}
                  className={`px-3 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mechanism === 'bilateral_abook'
                      ? 'bg-[#1E3A5F] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/60 hover:text-slate-900'
                  }`}
                >
                  Ritel A-Book
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-2.5 text-xs text-slate-600 leading-relaxed">
              {mechanism === 'bilateral_bbook' ? (
                <>
                  <div className="font-bold text-orange-800">
                    Skema Ritel B-Book (Dealing Desk Internal + Lapor SPA)
                  </div>
                  <p>
                    Individu Trader → Platform Ritel → IB → Retail Broker →{' '}
                    <strong className="text-slate-900">B-Book Dealing Desk</strong> →{' '}
                    <strong className="text-slate-900">Trade Repository</strong> →{' '}
                    <strong className="text-slate-900">Regulator</strong> (net skew di-hedge ke PoP/LP).
                  </p>
                  <div
                    data-testid="sim-broker-examples"
                    className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-2"
                  >
                    <span className="font-semibold text-slate-700">Contoh Broker B-Book:</span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold">
                      <RealWorldBrandLogo brandKey="plus500" size={20} />
                      <span>Plus500</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold">
                      <RealWorldBrandLogo brandKey="easymarkets" size={20} />
                      <span>easyMarkets</span>
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="font-bold text-[#1E3A5F]">
                    Skema Ritel A-Book (STP → Tier-1 LP → Post-Trade)
                  </div>
                  <p>
                    Individu Trader → Platform Ritel → IB → Retail Broker →{' '}
                    <strong className="text-slate-900">Prime-of-Prime</strong> →{' '}
                    <strong className="text-slate-900">Tier-1 LP &amp; SI</strong> →{' '}
                    <strong className="text-slate-900">FX Credit Give-Up</strong> →{' '}
                    <strong className="text-slate-900">CLS PvP &amp; RTGS</strong>.
                  </p>
                  <div
                    data-testid="sim-broker-examples"
                    className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-2"
                  >
                    <span className="font-semibold text-slate-700">Contoh Broker A-Book:</span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold">
                      <RealWorldBrandLogo brandKey="dupoin" size={20} />
                      <span>Dupoin Indonesia</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-900 font-semibold">
                      <RealWorldBrandLogo brandKey="mifx" size={20} />
                      <span>MIFX</span>
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              data-testid="submit-sim-order"
              className="w-full min-h-[48px] rounded-xl bg-[#EA580C] hover:bg-orange-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <Play className="w-4 h-4" />
              <span>Klik Pengiriman Order</span>
            </button>
          </form>
        </div>

        {/* Active Packet Telemetry Readout */}
        {activePacket ? (
          <div
            data-testid="active-packet-summary"
            className="mt-5 pt-4 border-t border-slate-200 space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-orange-600" />
                Jejak Paket Terakhir
              </span>
              <span className="font-mono tabular-nums text-slate-600">
                {activePacket.totalLatencyLabel}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {activePacket.statusLabel}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-slate-700">
              {activePacket.pathNodeIds.map((nid, idx) => (
                <React.Fragment key={`${nid}-${idx}`}>
                  <span>{nid.replace('inst_', '').replace('dc_', '')}</span>
                  {idx < activePacket.pathNodeIds.length - 1 && (
                    <ArrowRight className="w-3 h-3 text-orange-500 shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 pt-4 border-t border-slate-200 text-xs text-slate-500">
            Klik <strong>Klik Pengiriman Order</strong> untuk menjalankan order ritel (B-Book atau A-Book) di peta jaringan.
          </div>
        )}
      </div>

      {/* Right: Live CLOB Order Book & Matching Engine Execution Tape */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Central Limit Order Book (CLOB) & Matching Engine
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Kontrak Acuan Emas Berjangka (XAU/USD) · Prioritas Harga Terbaik lalu Waktu Tercepat (Price-Time Priority)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <div>
                <span className="text-slate-500">Mid: </span>
                <span className="font-bold text-slate-900">
                  {midPrice !== null ? midPrice.toFixed(2) : '-'}
                </span>
              </div>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <div>
                <span className="text-slate-500">Spread: </span>
                <span className="font-bold text-orange-600">
                  {spread !== null ? spread.toFixed(2) : '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Two-column Bid vs Ask Book */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* BIDS */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 pb-2 border-b border-slate-100">
                <span>Antrean Beli (BID)</span>
                <span className="font-mono text-slate-500">Harga · Lot</span>
              </div>
              <div className="divide-y divide-slate-100">
                {bids.slice(0, 6).map((bid, idx) => {
                  const pct = Math.min(100, Math.round((bid.remainingQty / maxDepthQty) * 100));
                  return (
                    <div
                      key={bid.id}
                      className="relative py-2 px-2 flex items-center justify-between text-xs"
                    >
                      <div
                        className="absolute inset-y-0.5 left-0 bg-emerald-500/10 rounded-r"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative flex items-center gap-2 min-w-0 pr-2">
                        <span className="font-mono tabular-nums text-[11px] text-slate-400">
                          #{idx + 1}
                        </span>
                        <span className="truncate font-medium text-slate-800">
                          {bid.senderName}
                        </span>
                      </div>
                      <div className="relative flex items-center gap-3 font-mono tabular-nums shrink-0">
                        <span className="font-bold text-emerald-700">
                          {bid.price.toFixed(2)}
                        </span>
                        <span className="w-8 text-right font-semibold text-slate-900">
                          {bid.remainingQty}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ASKS */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-orange-800 pb-2 border-b border-slate-100">
                <span>Antrean Jual (ASK)</span>
                <span className="font-mono text-slate-500">Harga · Lot</span>
              </div>
              <div className="divide-y divide-slate-100">
                {asks.slice(0, 6).map((ask, idx) => {
                  const pct = Math.min(100, Math.round((ask.remainingQty / maxDepthQty) * 100));
                  return (
                    <div
                      key={ask.id}
                      className="relative py-2 px-2 flex items-center justify-between text-xs"
                    >
                      <div
                        className="absolute inset-y-0.5 right-0 bg-orange-500/10 rounded-l"
                        style={{ width: `${pct}%` }}
                      />
                      <div className="relative flex items-center gap-2 min-w-0 pr-2">
                        <span className="font-mono tabular-nums text-[11px] text-slate-400">
                          #{idx + 1}
                        </span>
                        <span className="truncate font-medium text-slate-800">
                          {ask.senderName}
                        </span>
                      </div>
                      <div className="relative flex items-center gap-3 font-mono tabular-nums shrink-0">
                        <span className="font-bold text-orange-700">
                          {ask.price.toFixed(2)}
                        </span>
                        <span className="w-8 text-right font-semibold text-slate-900">
                          {ask.remainingQty}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Execution / Matching Engine Tape */}
        <div className="mt-5 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#1E3A5F]" />
              Log Transaksi Sah (Matching Engine & Kliring)
            </h3>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
              {trades.length} transaksi tercatat
            </span>
          </div>
          <div
            data-testid="trade-tape-list"
            className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50"
          >
            {trades.map((trd) => (
              <div
                key={trd.id}
                className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-semibold text-slate-900">{trd.buyerName}</span>
                  <span className="text-slate-400 mx-1.5">↔</span>
                  <span className="font-semibold text-slate-900">{trd.sellerName}</span>
                  <span className="text-slate-400 mx-1.5">·</span>
                  <span className="text-slate-600">{trd.venue}</span>
                </div>
                <div className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                  {trd.quantity} Lot @ {trd.price.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
