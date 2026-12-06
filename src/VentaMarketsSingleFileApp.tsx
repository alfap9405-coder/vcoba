/**
 * VENTA MARKETS - VM SIMULASI (Complete Single-File Application)
 * Simulasi Jaringan Trading Bilateral & Multilateral
 * 
 * Silakan salin seluruh kode di bawah ini dan tempel ke Gemini Studio / AI Studio.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================
export type FlowMode = 'all' | 'bilateral' | 'multilateral';

export type MarketRolePillar =
  | 'all'
  | 'buy_sell_pressure'
  | 'liquidity_provider'
  | 'transaction_facilitator';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'LIMIT' | 'MARKET';

export interface OrderBookEntry {
  id: string;
  senderId: string;
  senderName: string;
  side: OrderSide;
  price: number;
  quantity: number;
  remainingQty: number;
  timestamp: number;
  sequence: number;
}

export interface TradeExecution {
  id: string;
  buyOrderId: string;
  sellOrderId: string;
  buyerName: string;
  sellerName: string;
  price: number;
  quantity: number;
  timestamp: number;
  venue: string;
  mechanism: 'CLOB_PRICE_TIME' | 'BILATERAL_LP_QUOTE' | 'BILATERAL_BBOOK_INTERNAL';
}

export interface SimulationPacket {
  id: string;
  senderId: string;
  senderName: string;
  mechanism: 'bilateral_abook' | 'bilateral_bbook' | 'multilateral_clob';
  pathNodeIds: string[];
  edgeIds: string[];
  totalLatencyLabel: string;
  statusLabel: string;
  createdAt: number;
  side: OrderSide;
  orderType: OrderType;
  price: number;
  quantity: number;
}

export interface ClobState {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  trades: TradeExecution[];
  sequenceCounter: number;
}

// ==========================================
// 2. MATCHING ENGINE & SIMULATION UTILS
// ==========================================
export function createInitialClobState(): ClobState {
  const now = Date.now();
  return {
    sequenceCounter: 105,
    bids: [
      { id: 'b1', senderId: 'inst_hft', senderName: 'Jump HFT', side: 'BUY', price: 2649.8, quantity: 25, remainingQty: 25, timestamp: now - 5000, sequence: 101 },
      { id: 'b2', senderId: 'inst_market_maker', senderName: 'Citadel MM', side: 'BUY', price: 2649.5, quantity: 50, remainingQty: 50, timestamp: now - 4000, sequence: 102 },
      { id: 'b3', senderId: 'inst_hedge_fund', senderName: 'BlackRock', side: 'BUY', price: 2649.0, quantity: 100, remainingQty: 100, timestamp: now - 3000, sequence: 103 },
    ],
    asks: [
      { id: 'a1', senderId: 'inst_market_maker', senderName: 'Citadel MM', side: 'SELL', price: 2650.2, quantity: 50, remainingQty: 50, timestamp: now - 4500, sequence: 104 },
      { id: 'a2', senderId: 'inst_hft', senderName: 'XTX HFT', side: 'SELL', price: 2650.5, quantity: 30, remainingQty: 30, timestamp: now - 3500, sequence: 105 },
      { id: 'a3', senderId: 'fund_global_macro', senderName: 'Bridgewater', side: 'SELL', price: 2651.0, quantity: 75, remainingQty: 75, timestamp: now - 2500, sequence: 106 },
    ],
    trades: [
      {
        id: 'tr-99',
        buyOrderId: 'b-init',
        sellOrderId: 'a-init',
        buyerName: 'Jump HFT',
        sellerName: 'Citadel MM',
        price: 2650.0,
        quantity: 10,
        timestamp: now - 12000,
        venue: 'CLOB Matching Engine (NY4 / LD4)',
        mechanism: 'CLOB_PRICE_TIME',
      }
    ],
  };
}

export function computeSpreadAndMid(bids: OrderBookEntry[], asks: OrderBookEntry[]) {
  const bestBid = bids.length > 0 ? Math.max(...bids.map((b) => b.price)) : null;
  const bestAsk = asks.length > 0 ? Math.min(...asks.map((a) => a.price)) : null;
  const spread = bestBid !== null && bestAsk !== null ? Number((bestAsk - bestBid).toFixed(2)) : 0.2;
  const midPrice = bestBid !== null && bestAsk !== null ? Number(((bestBid + bestAsk) / 2).toFixed(2)) : 2650.0;
  return { bestBid, bestAsk, spread, midPrice };
}

export function submitOrderToClob(
  state: ClobState,
  orderParams: {
    senderId: string;
    senderName: string;
    side: OrderSide;
    orderType: OrderType;
    price: number;
    quantity: number;
    venue: string;
  }
): { nextState: ClobState; executedTrades: TradeExecution[] } {
  let bids = [...state.bids].sort((a, b) => b.price - a.price);
  let asks = [...state.asks].sort((a, b) => a.price - b.price);
  let trades = [...state.trades];
  const executedTrades: TradeExecution[] = [];

  let seq = state.sequenceCounter + 1;
  let remainingQty = orderParams.quantity;
  const now = Date.now();

  if (orderParams.side === 'BUY') {
    while (remainingQty > 0 && asks.length > 0 && asks[0].price <= (orderParams.orderType === 'MARKET' ? 999999 : orderParams.price)) {
      const topAsk = asks[0];
      const matchQty = Math.min(remainingQty, topAsk.remainingQty);
      const tradePrice = topAsk.price;

      const newTrade: TradeExecution = {
        id: `TR-${now}-${seq}`,
        buyOrderId: `ORD-${now}`,
        sellOrderId: topAsk.id,
        buyerName: orderParams.senderName,
        sellerName: topAsk.senderName,
        price: tradePrice,
        quantity: matchQty,
        timestamp: now,
        venue: orderParams.venue,
        mechanism: 'CLOB_PRICE_TIME',
      };

      executedTrades.push(newTrade);
      trades = [newTrade, ...trades].slice(0, 15);

      remainingQty -= matchQty;
      topAsk.remainingQty -= matchQty;

      if (topAsk.remainingQty <= 0) {
        asks.shift();
      }
    }

    if (remainingQty > 0 && orderParams.orderType === 'LIMIT') {
      bids.push({
        id: `ORD-${now}`,
        senderId: orderParams.senderId,
        senderName: orderParams.senderName,
        side: 'BUY',
        price: orderParams.price,
        quantity: remainingQty,
        remainingQty,
        timestamp: now,
        sequence: seq++,
      });
    }
  } else {
    // SELL order
    while (remainingQty > 0 && bids.length > 0 && bids[0].price >= (orderParams.orderType === 'MARKET' ? 0 : orderParams.price)) {
      const topBid = bids[0];
      const matchQty = Math.min(remainingQty, topBid.remainingQty);
      const tradePrice = topBid.price;

      const newTrade: TradeExecution = {
        id: `TR-${now}-${seq}`,
        buyOrderId: topBid.id,
        sellOrderId: `ORD-${now}`,
        buyerName: topBid.senderName,
        sellerName: orderParams.senderName,
        price: tradePrice,
        quantity: matchQty,
        timestamp: now,
        venue: orderParams.venue,
        mechanism: 'CLOB_PRICE_TIME',
      };

      executedTrades.push(newTrade);
      trades = [newTrade, ...trades].slice(0, 15);

      remainingQty -= matchQty;
      topBid.remainingQty -= matchQty;

      if (topBid.remainingQty <= 0) {
        bids.shift();
      }
    }

    if (remainingQty > 0 && orderParams.orderType === 'LIMIT') {
      asks.push({
        id: `ORD-${now}`,
        senderId: orderParams.senderId,
        senderName: orderParams.senderName,
        side: 'SELL',
        price: orderParams.price,
        quantity: remainingQty,
        remainingQty,
        timestamp: now,
        sequence: seq++,
      });
    }
  }

  bids.sort((a, b) => b.price - a.price);
  asks.sort((a, b) => a.price - b.price);

  return {
    nextState: {
      bids,
      asks,
      trades,
      sequenceCounter: seq,
    },
    executedTrades,
  };
}

export function buildSimulationPacket(params: {
  senderId: string;
  senderName: string;
  mechanism: 'bilateral_abook' | 'bilateral_bbook' | 'multilateral_clob';
  side: OrderSide;
  orderType: OrderType;
  price: number;
  quantity: number;
}): SimulationPacket {
  return {
    id: `PKT-${Date.now()}`,
    senderId: params.senderId,
    senderName: params.senderName,
    mechanism: params.mechanism,
    pathNodeIds:
      params.mechanism === 'bilateral_bbook'
        ? ['retail_trader', 'bilateral_broker']
        : params.mechanism === 'bilateral_abook'
        ? ['retail_trader', 'bilateral_broker', 'bilateral_lp', 'post_trade_cls']
        : ['inst_hft', 'routing_sor', 'datacenter_ny4', 'core_clob'],
    edgeIds: ['e1', 'e2'],
    totalLatencyLabel: params.mechanism === 'bilateral_bbook' ? '1.2 ms (B-Book Internal)' : params.mechanism === 'bilateral_abook' ? '35 ms (STP + LP)' : '185 microseconds (FPGA / Co-Location)',
    statusLabel: 'Dieksekusi Berhasil',
    createdAt: Date.now(),
    side: params.side,
    orderType: params.orderType,
    price: params.price,
    quantity: params.quantity,
  };
}

// ==========================================
// 3. BRAND LOGO COMPONENT
// ==========================================
export function VmBrandLogo({ variant = 'compact' }: { variant?: 'compact' | 'showcase' }) {
  if (variant === 'showcase') {
    return (
      <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 p-0.5 shadow-xl ring-2 ring-orange-500/30 shrink-0">
        <div className="absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_top_right,rgba(234,88,12,0.35),transparent_60%)] pointer-events-none" />
        <div className="relative flex flex-col items-center justify-center w-full h-full rounded-[14px] bg-slate-900 text-white font-display font-black tracking-tighter">
          <span className="text-xl text-orange-500 leading-none">VM</span>
          <span className="text-[9px] tracking-widest text-slate-400 font-sans uppercase mt-0.5">Venta</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-900 text-orange-500 font-display font-extrabold text-sm tracking-tighter shadow-sm ring-1 ring-slate-200">
      VM
    </div>
  );
}

// ==========================================
// 4. MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [flowMode, setFlowMode] = useState<FlowMode>('all');
  const [clobState, setClobState] = useState<ClobState>(() => createInitialClobState());
  const [activePacket, setActivePacket] = useState<SimulationPacket | null>(null);
  const [mechanism, setMechanism] = useState<'bilateral_abook' | 'bilateral_bbook'>('bilateral_abook');
  const retailClickCountRef = useRef(0);
  const ambientTickRef = useRef(0);

  const { bestBid, bestAsk, spread, midPrice } = useMemo(
    () => computeSpreadAndMid(clobState.bids, clobState.asks),
    [clobState.bids, clobState.asks]
  );

  // Background automated matching & quote ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      ambientTickRef.current += 1;
      const tick = ambientTickRef.current;

      setClobState((prev) => {
        const { bestBid: bBid, bestAsk: bAsk } = computeSpreadAndMid(prev.bids, prev.asks);
        const topBid = bBid ?? 2650.0;
        const topAsk = bAsk ?? 2650.2;

        if (prev.bids.length < 3 || prev.asks.length < 3) {
          const side: OrderSide = prev.bids.length < 3 ? 'BUY' : 'SELL';
          const price = side === 'BUY' ? Number((topBid - 0.1).toFixed(2)) : Number((topAsk + 0.1).toFixed(2));
          return submitOrderToClob(prev, {
            senderId: 'inst_market_maker',
            senderName: 'Citadel MM',
            side,
            orderType: 'LIMIT',
            price,
            quantity: 20,
            venue: 'CLOB Matching Engine',
          }).nextState;
        }

        const actors = [
          { id: 'inst_hft', name: 'Jump HFT', mech: 'multilateral_clob' as const },
          { id: 'inst_hedge_fund', name: 'BlackRock', mech: 'multilateral_clob' as const },
          { id: 'retail_trader', name: 'Trader Ritel', mech: 'bilateral_abook' as const },
        ];
        const actor = actors[tick % actors.length];
        const side: OrderSide = tick % 2 === 0 ? 'BUY' : 'SELL';

        if (actor.mech === 'bilateral_abook') {
          const px = side === 'BUY' ? topAsk : topBid;
          const bilTrade = {
            id: `AUTO-BIL-${Date.now()}-${tick}`,
            buyOrderId: side === 'BUY' ? 'RTL' : 'LP',
            sellOrderId: side === 'SELL' ? 'RTL' : 'LP',
            buyerName: side === 'BUY' ? 'Trader Ritel' : 'Tier-1 LP',
            sellerName: side === 'SELL' ? 'Trader Ritel' : 'Tier-1 LP',
            price: Number(px.toFixed(2)),
            quantity: 1 + (tick % 3),
            timestamp: Date.now(),
            venue: 'Bilateral STP → CLS',
            mechanism: 'BILATERAL_LP_QUOTE' as const,
          };
          return {
            ...prev,
            trades: [bilTrade, ...prev.trades].slice(0, 15),
          };
        }

        const px = side === 'BUY' ? topAsk : topBid;
        return submitOrderToClob(prev, {
          senderId: actor.id,
          senderName: actor.name,
          side,
          orderType: tick % 3 === 0 ? 'MARKET' : 'LIMIT',
          price: Number(px.toFixed(2)),
          quantity: 2 + (tick % 4),
          venue: 'CLOB Matching Engine (NY4)',
        }).nextState;
      });
    }, 2800);

    return () => window.clearInterval(timer);
  }, []);

  const runSimulationOrder = (params: {
    targetSenderId: string;
    targetMechanism: 'bilateral_abook' | 'bilateral_bbook' | 'multilateral_clob';
    targetSide: OrderSide;
    targetOrderType: OrderType;
    targetPrice: number;
    targetQuantity: number;
  }) => {
    const packet = buildSimulationPacket({
      senderId: params.targetSenderId,
      senderName: params.targetSenderId === 'retail_trader' ? 'Trader Ritel' : 'Pelaku Institusi',
      mechanism: params.targetMechanism,
      side: params.targetSide,
      orderType: params.targetOrderType,
      price: params.targetPrice,
      quantity: params.targetQuantity,
    });
    setActivePacket(packet);

    if (params.targetMechanism === 'multilateral_clob') {
      const result = submitOrderToClob(clobState, {
        senderId: params.targetSenderId,
        senderName: 'Simulated Trader',
        side: params.targetSide,
        orderType: params.targetOrderType,
        price: params.targetPrice,
        quantity: params.targetQuantity,
        venue: 'CLOB Matching Engine',
      });
      setClobState(result.nextState);
    } else {
      const fillPrice = params.targetOrderType === 'MARKET' ? (params.targetSide === 'BUY' ? (bestAsk ?? 2650.2) : (bestBid ?? 2650.0)) : params.targetPrice;
      const bilateralTrade = {
        id: `BIL-${Date.now()}`,
        buyOrderId: 'ORD-BUY',
        sellOrderId: 'ORD-SELL',
        buyerName: params.targetSide === 'BUY' ? 'Trader Ritel' : 'Tier-1 LP',
        sellerName: params.targetSide === 'SELL' ? 'Trader Ritel' : 'Tier-1 LP',
        price: Number(fillPrice.toFixed(2)),
        quantity: params.targetQuantity,
        timestamp: Date.now(),
        venue: params.targetMechanism === 'bilateral_bbook' ? 'Bilateral OTC (B-Book)' : 'Bilateral STP (A-Book)',
        mechanism: params.targetMechanism === 'bilateral_bbook' ? ('BILATERAL_BBOOK_INTERNAL' as const) : ('BILATERAL_LP_QUOTE' as const),
      };
      setClobState((prev) => ({
        ...prev,
        trades: [bilateralTrade, ...prev.trades].slice(0, 15),
      }));
    }
  };

  const handleRetailOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    retailClickCountRef.current += 1;
    const isBuy = retailClickCountRef.current % 2 === 1;
    const fillPx = isBuy ? (bestAsk ?? 2650.2) : (bestBid ?? 2650.0);
    runSimulationOrder({
      targetSenderId: 'retail_trader',
      targetMechanism: mechanism,
      targetSide: isBuy ? 'BUY' : 'SELL',
      targetOrderType: 'MARKET',
      targetPrice: fillPx,
      targetQuantity: 2,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-slate-900 font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-slate-900">
            <VmBrandLogo variant="compact" />
            <span>VM Simulasi · Venta Markets</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="hidden sm:inline">Mid Price: <strong className="text-slate-900 font-mono">${midPrice.toFixed(2)}</strong></span>
            <span className="hidden sm:inline">Spread: <strong className="text-orange-600 font-mono">{spread.toFixed(2)}</strong></span>
            <button
              onClick={() => {
                setClobState(createInitialClobState());
                setActivePacket(null);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Reset Simulasi
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-8">
        {/* Hero Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          <div className="flex items-start gap-5">
            <VmBrandLogo variant="showcase" />
            <div>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-1">Venta Markets Financial Architecture</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                Simulasi Jaringan Trading Bilateral &amp; Multilateral
              </h1>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                Platform edukasi finansial interaktif yang mensimulasikan seluruh ekosistem pasar keuangan global: dari router trader ritel B-Book/A-Book, Dealing Desk, Prime Brokerage, Co-location Data Center (NY4/LD4), Central Limit Order Book (CLOB), hingga kliring CCP &amp; Central Bank RTGS.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
            <button
              onClick={() => {
                setMechanism('bilateral_abook');
                runSimulationOrder({
                  targetSenderId: 'retail_trader',
                  targetMechanism: 'bilateral_abook',
                  targetSide: 'BUY',
                  targetOrderType: 'MARKET',
                  targetPrice: bestAsk ?? 2650.2,
                  targetQuantity: 5,
                });
              }}
              className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm text-center"
            >
              Simulasi Order A-Book STP
            </button>
            <button
              onClick={() => {
                runSimulationOrder({
                  targetSenderId: 'inst_hft',
                  targetMechanism: 'multilateral_clob',
                  targetSide: 'BUY',
                  targetOrderType: 'LIMIT',
                  targetPrice: bestAsk ?? 2650.2,
                  targetQuantity: 15,
                });
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm text-center"
            >
              Simulasi Order CLOB Multilateral
            </button>
          </div>
        </div>

        {/* Interactive CLOB Order Book & Retail Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Retail Simulator Panel */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Simulator Trader Ritel</h2>
              <p className="text-xs text-slate-500 mt-0.5">Pilih mekanisme eksekusi broker dan kirim order instan.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMechanism('bilateral_abook')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  mechanism === 'bilateral_abook'
                    ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">A-Book (STP)</div>
                <div className="text-[11px] text-slate-600 mt-1">Order diteruskan langsung ke Tier-1 Liquidity Provider.</div>
              </button>
              <button
                type="button"
                onClick={() => setMechanism('bilateral_bbook')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  mechanism === 'bilateral_bbook'
                    ? 'border-orange-500 bg-orange-50/50 ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">B-Book (Dealing Desk)</div>
                <div className="text-[11px] text-slate-600 mt-1">Posisi diserap internal oleh broker tanpa hedging eksternal.</div>
              </button>
            </div>

            <form onSubmit={handleRetailOrderSubmit} className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Instrumen: <strong>XAU/USD (Spot Gold)</strong></span>
                  <span>Leverage: <strong>1:500</strong></span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Harga Market Bid: <strong className="font-mono">${bestBid?.toFixed(2) ?? '2650.00'}</strong></span>
                  <span>Ask: <strong className="font-mono">${bestAsk?.toFixed(2) ?? '2650.20'}</strong></span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                Kirim Order Ritel (Market Order)
              </button>
            </form>

            {activePacket && (
              <div className="p-4 rounded-xl bg-orange-950 text-orange-100 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-orange-300">
                  <span>Status Packet Jaringan</span>
                  <span className="font-mono">{activePacket.totalLatencyLabel}</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {activePacket.senderName} mengirim order {activePacket.side} via {activePacket.mechanism === 'bilateral_bbook' ? 'Bilateral B-Book' : activePacket.mechanism === 'bilateral_abook' ? 'Bilateral STP A-Book' : 'Multilateral CLOB Matching Engine'}.
                </p>
              </div>
            )}
          </div>

          {/* Right: Live CLOB Order Book & Tape */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Live CLOB &amp; Matching Engine</h2>
                <p className="text-xs text-slate-500 mt-0.5">Central Limit Order Book (Price-Time Priority Matching)</p>
              </div>
              <div className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                Live Matching Active
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bids */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Bids (Buy Orders)</div>
                <div className="space-y-1 font-mono text-xs">
                  {clobState.bids.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex justify-between items-center p-2 rounded bg-emerald-50/50 border border-emerald-100">
                      <span className="text-slate-700 font-sans font-medium">{b.senderName}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-700 font-bold">${b.price.toFixed(2)}</span>
                        <span className="text-slate-500">{b.remainingQty} lot</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asks */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-rose-700 uppercase tracking-wider">Asks (Sell Orders)</div>
                <div className="space-y-1 font-mono text-xs">
                  {clobState.asks.slice(0, 5).map((a) => (
                    <div key={a.id} className="flex justify-between items-center p-2 rounded bg-rose-50/50 border border-rose-100">
                      <span className="text-slate-700 font-sans font-medium">{a.senderName}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-rose-700 font-bold">${a.price.toFixed(2)}</span>
                        <span className="text-slate-500">{a.remainingQty} lot</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Trades Tape */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tape Eksekusi Transaksi Terbaru</div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto font-mono text-xs">
                {clobState.trades.map((tr) => (
                  <div key={tr.id} className="flex items-center justify-between p-2 rounded bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-bold">{tr.mechanism}</span>
                      <span className="text-slate-700">{tr.buyerName} ⇄ {tr.sellerName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-900">${tr.price.toFixed(2)}</span>
                      <span className="text-slate-500">{tr.quantity} lot</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 py-6 text-center text-xs text-slate-500">
        <p>VM Simulasi · Venta Markets — Platform Edukasi Finansial Global</p>
      </footer>
    </div>
  );
}
