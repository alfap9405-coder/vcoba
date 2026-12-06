import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ClobSimulatorPanel } from './components/ClobSimulatorPanel';
import { EducationHub } from './components/EducationHub';
import { NetworkCanvas } from './components/NetworkCanvas';
import { NodeDetailDrawer } from './components/NodeDetailDrawer';
import { VmBrandLogo } from './components/VmBrandLogo';
import { NETWORK_NODES, ROLE_PILLAR_LABELS } from './data/marketNetworkData';
import {
  FlowMode,
  MarketRolePillar,
  NetworkNode,
  OrderSide,
  OrderType,
  SimulationPacket,
} from './types/trading';
import {
  buildSimulationPacket,
  ClobState,
  computeSpreadAndMid,
  createInitialClobState,
  submitOrderToClob,
} from './utils/matchingEngine';

export default function App() {
  const [flowMode, setFlowMode] = useState<FlowMode>('all');
  const [rolePillar, setRolePillar] = useState<MarketRolePillar>('all');
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);

  const [clobState, setClobState] = useState<ClobState>(() => createInitialClobState());
  const [activePacket, setActivePacket] = useState<SimulationPacket | null>(null);

  // Streamlined Retail Simulator State (B-Book vs A-Book)
  const [mechanism, setMechanism] = useState<'bilateral_abook' | 'bilateral_bbook'>(
    'bilateral_abook'
  );
  const retailClickCountRef = useRef(0);
  const ambientTickRef = useRef(0);

  const { bestBid, bestAsk, spread } = useMemo(
    () => computeSpreadAndMid(clobState.bids, clobState.asks),
    [clobState.bids, clobState.asks]
  );

  // Automatic background market & post-trade tape activity
  useEffect(() => {
    const timer = window.setInterval(() => {
      ambientTickRef.current += 1;
      const tick = ambientTickRef.current;

      setClobState((prev) => {
        const { bestBid: bBid, bestAsk: bAsk } = computeSpreadAndMid(prev.bids, prev.asks);
        const topBid = bBid ?? 2650.0;
        const topAsk = bAsk ?? 2650.2;

        // Replenish Market Maker liquidity when depth gets thin
        if (prev.bids.length < 4 || prev.asks.length < 4) {
          const mmSide: OrderSide = prev.bids.length < 4 ? 'BUY' : 'SELL';
          const mmPrice =
            mmSide === 'BUY'
              ? Number((topBid - 0.1).toFixed(2))
              : Number((topAsk + 0.1).toFixed(2));
          return submitOrderToClob(prev, {
            senderId: 'inst_market_maker',
            senderName: 'Citadel / Virtu MM',
            side: mmSide,
            orderType: 'LIMIT',
            price: mmPrice,
            quantity: 14,
            venue: 'CLOB Matching Engine (ICDX / Global)',
          }).nextState;
        }

        const actors = [
          { id: 'inst_hft', name: 'Jump / XTX HFT', mech: 'multilateral_clob' as const },
          { id: 'inst_hedge_fund', name: 'BlackRock / Citadel', mech: 'multilateral_clob' as const },
          { id: 'inst_commercial_bank', name: 'Bank Mandiri / JPM FX', mech: 'multilateral_clob' as const },
          { id: 'retail_trader', name: 'Ritel A-Book (STP)', mech: 'bilateral_abook' as const },
        ];
        const actor = actors[tick % actors.length];
        const side: OrderSide = tick % 2 === 0 ? 'BUY' : 'SELL';

        if (actor.mech === 'bilateral_abook') {
          const fillPx = side === 'BUY' ? topAsk : topBid;
          const bilTrade = {
            id: `AUTO-BIL-${Date.now()}-${tick}`,
            buyOrderId: side === 'BUY' ? 'RTL-AUTO' : 'LP-AUTO',
            sellOrderId: side === 'SELL' ? 'RTL-AUTO' : 'LP-AUTO',
            buyerName: side === 'BUY' ? 'Trader Ritel' : 'Tier-1 LP (A-Book)',
            sellerName: side === 'SELL' ? 'Trader Ritel' : 'Tier-1 LP (A-Book)',
            price: Number(fillPx.toFixed(2)),
            quantity: 1 + (tick % 3),
            timestamp: Date.now(),
            venue: 'Bilateral STP → OSTTRA → CLS',
            mechanism: 'BILATERAL_LP_QUOTE' as const,
          };
          return {
            ...prev,
            trades: [bilTrade, ...prev.trades].slice(0, 14),
          };
        }

        const px = side === 'BUY' ? topAsk : topBid;
        return submitOrderToClob(prev, {
          senderId: actor.id,
          senderName: actor.name,
          side,
          orderType: tick % 3 === 0 ? 'MARKET' : 'LIMIT',
          price: Number(px.toFixed(2)),
          quantity: 2 + (tick % 5),
          venue: 'CLOB Matching Engine (NY4 / LD4)',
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
    const senderNode = NETWORK_NODES.find((n) => n.id === params.targetSenderId);
    const senderName = senderNode?.title ?? 'Pelaku Pasar';

    const packet = buildSimulationPacket({
      senderId: params.targetSenderId,
      senderName,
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
        senderName: senderNode?.shortLabel ?? senderName,
        side: params.targetSide,
        orderType: params.targetOrderType,
        price: params.targetPrice,
        quantity: params.targetQuantity,
        venue: 'CLOB Matching Engine (ICDX / Global)',
      });
      setClobState(result.nextState);
    } else {
      const fillPrice =
        params.targetOrderType === 'MARKET'
          ? params.targetSide === 'BUY'
            ? (bestAsk ?? 2650.2)
            : (bestBid ?? 2650.0)
          : params.targetPrice;

      const bilateralTrade = {
        id: `BIL-${Date.now()}`,
        buyOrderId: params.targetSide === 'BUY' ? 'RTL-ORD' : 'LP-QUOTE',
        sellOrderId: params.targetSide === 'SELL' ? 'RTL-ORD' : 'LP-QUOTE',
        buyerName:
          params.targetSide === 'BUY'
            ? senderNode?.shortLabel ?? senderName
            : params.targetMechanism === 'bilateral_bbook'
              ? 'Broker Dealing Desk (B-Book)'
              : 'Liquidity Provider (LP)',
        sellerName:
          params.targetSide === 'SELL'
            ? senderNode?.shortLabel ?? senderName
            : params.targetMechanism === 'bilateral_bbook'
              ? 'Broker Dealing Desk (B-Book)'
              : 'Liquidity Provider (LP)',
        price: Number(fillPrice.toFixed(2)),
        quantity: Math.max(1, Math.round(params.targetQuantity)),
        timestamp: Date.now(),
        venue:
          params.targetMechanism === 'bilateral_bbook'
            ? 'Bilateral OTC (Internal B-Book)'
            : 'Bilateral STP (Broker → LP)',
        mechanism:
          params.targetMechanism === 'bilateral_bbook'
            ? ('BILATERAL_BBOOK_INTERNAL' as const)
            : ('BILATERAL_LP_QUOTE' as const),
      };
      setClobState((prev) => ({
        ...prev,
        trades: [bilateralTrade, ...prev.trades].slice(0, 14),
      }));
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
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

  const handleSimulateFromNode = (node: NetworkNode) => {
    const targetMech =
      node.defaultRoutingTarget === 'bilateral' ? 'bilateral_abook' : 'multilateral_clob';
    if (targetMech !== 'multilateral_clob') {
      setMechanism(targetMech);
    }
    setSelectedNode(null);
    runSimulationOrder({
      targetSenderId: node.id,
      targetMechanism: targetMech,
      targetSide: 'BUY',
      targetOrderType: 'LIMIT',
      targetPrice: bestAsk ?? 2650.2,
      targetQuantity: 10,
    });
  };

  const handleSelectNodeAndScroll = (node: NetworkNode) => {
    setSelectedNode(node);
  };

  const scrollToSimulator = () => {
    document.getElementById('simulator-clob')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F5F7] text-slate-900">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#peta-jaringan"
            className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <VmBrandLogo variant="compact" />
            <span>VM Simulasi</span>
          </a>

          {/* Zone 2: 4-5 Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#peta-jaringan"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Peta Jaringan
            </a>
            <a
              href="#simulator-clob"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Simulator CLOB
            </a>
            <a
              href="#bilateral-vs-multilateral"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Bilateral vs Multilateral
            </a>
            <a
              href="#direktori-institusi"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Direktori Entitas
            </a>
            <a
              href="#datacenter-colocation"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Data Center
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={scrollToSimulator}
              className="px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-orange-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simulasikan Order
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
        {/* Hero Intro & Workspace Mode Switcher */}
        <section id="peta-jaringan" className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl flex flex-col sm:flex-row items-start gap-4 sm:gap-5">
              <VmBrandLogo variant="showcase" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-orange-700 mb-1">
                  Venta Markets · Edukasi Struktur Pasar Finansial
                </p>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 text-balance">
                  VM Simulasi
                </h1>
                <p className="text-sm sm:text-base font-semibold text-slate-800 mt-1 text-balance">
                  Peta Jaringan Transaksi Multi-Arah: Bilateral OTC hingga Pusat CLOB &amp; Kliring Global
                </p>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Platform simulasi interaktif Venta Markets yang memetakan 100 entitas pasar keuangan dari empat arah: jalur Bilateral B-Book/A-Book untuk trader ritel, aliran institusi lewat OMS → EMS/Algo → SOR di Sayap Barat, jaringan Bank/ECN/MTF di Sayap Utara, HFT/FPGA di Sayap Selatan menuju pusat CLOB &amp; Matching Engine, hingga penyelesaian pasca-trading CCP, CSD, CLS PvP, dan Central Bank RTGS di Sayap Timur beserta pengawasan regulator.
                </p>
              </div>
            </div>

            {/* Flow Mode Segmented Switch */}
            <div
              role="group"
              aria-label="Filter tampilan jalur jaringan"
              className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl w-full sm:w-fit shrink-0"
            >
              <button
                type="button"
                onClick={() => setFlowMode('all')}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  flowMode === 'all'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua Jalur
              </button>
              <button
                type="button"
                onClick={() => setFlowMode('bilateral')}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  flowMode === 'bilateral'
                    ? 'bg-[#EA580C] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bilateral (OTC)
              </button>
              <button
                type="button"
                onClick={() => setFlowMode('multilateral')}
                className={`px-2 sm:px-3 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  flowMode === 'multilateral'
                    ? 'bg-[#1E3A5F] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="sm:hidden">Multilateral</span>
                <span className="hidden sm:inline">Multilateral (CLOB)</span>
              </button>
            </div>
          </div>

          {/* Role Pillar Segmented Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter pilar peran pelaku pasar"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/75 rounded-xl w-fit"
            >
              {(Object.entries(ROLE_PILLAR_LABELS) as Array<[MarketRolePillar, string]>).map(
                ([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRolePillar(key)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      rolePillar === key
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Quick 1-Click Scenario Triggers Across All Directions */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700 mr-1">Uji Alur Multi-Arah:</span>
            <button
              type="button"
              onClick={() => {
                setMechanism('bilateral_bbook');
                runSimulationOrder({
                  targetSenderId: 'retail_trader',
                  targetMechanism: 'bilateral_bbook',
                  targetSide: 'BUY',
                  targetOrderType: 'MARKET',
                  targetPrice: bestAsk ?? 2650.2,
                  targetQuantity: 1,
                });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-orange-300 bg-white hover:bg-orange-50 text-orange-800 font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              1. Ritel → B-Book → Trade Repo &amp; Regulator
            </button>
            <button
              type="button"
              onClick={() => {
                setMechanism('bilateral_abook');
                runSimulationOrder({
                  targetSenderId: 'retail_trader',
                  targetMechanism: 'bilateral_abook',
                  targetSide: 'BUY',
                  targetOrderType: 'MARKET',
                  targetPrice: bestAsk ?? 2650.2,
                  targetQuantity: 2,
                });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-orange-300 bg-white hover:bg-orange-50 text-orange-800 font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              2. Ritel → A-Book → LP/SI → Give-Up → CLS → RTGS
            </button>
            <button
              type="button"
              onClick={() => {
                runSimulationOrder({
                  targetSenderId: 'hft_fpga_lab',
                  targetMechanism: 'multilateral_clob',
                  targetSide: 'BUY',
                  targetOrderType: 'LIMIT',
                  targetPrice: bestAsk ?? 2650.2,
                  targetQuantity: 10,
                });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              3. Selatan HFT FPGA → Matching Engine → GCM
            </button>
            <button
              type="button"
              onClick={() => {
                runSimulationOrder({
                  targetSenderId: 'fund_global_macro',
                  targetMechanism: 'multilateral_clob',
                  targetSide: 'SELL',
                  targetOrderType: 'MARKET',
                  targetPrice: bestBid ?? 2650.0,
                  targetQuantity: 15,
                });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              4. Utara Macro/Bank → ECN LD4 → FX Credit → RTGS
            </button>
            <button
              type="button"
              onClick={() => {
                runSimulationOrder({
                  targetSenderId: 'inst_hedge_fund',
                  targetMechanism: 'multilateral_clob',
                  targetSide: 'BUY',
                  targetOrderType: 'LIMIT',
                  targetPrice: bestAsk ?? 2650.2,
                  targetQuantity: 20,
                });
              }}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              5. Barat Buy-Side → PB → NY4 → CTM → CCP &amp; RTGS
            </button>
          </div>

          {/* Interactive Topology Canvas with Zoom & Mobile Tilted Landscape Mode */}
          <NetworkCanvas
            flowMode={flowMode}
            rolePillar={rolePillar}
            selectedNodeId={selectedNode?.id ?? null}
            onSelectNode={(node) => setSelectedNode(node)}
            activePacket={activePacket}
            bestBid={bestBid}
            bestAsk={bestAsk}
            spread={spread}
          />
        </section>

        {/* Interactive Retail Order Simulator & Live CLOB Order Book */}
        <ClobSimulatorPanel
          bids={clobState.bids}
          asks={clobState.asks}
          trades={clobState.trades}
          activePacket={activePacket}
          mechanism={mechanism}
          onChangeMechanism={setMechanism}
          onSubmitOrder={handleFormSubmit}
          onResetBook={() => {
            setClobState(createInitialClobState());
            setActivePacket(null);
          }}
        />

        {/* Comprehensive Financial Education Hub */}
        <EducationHub onSelectNodeAndFocus={handleSelectNodeAndScroll} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <VmBrandLogo variant="compact" />
            <span>
              VM Simulasi · Venta Markets — Materi Edukasi Mekanisme Perdagangan Bilateral &amp; Multilateral untuk Pemula
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#peta-jaringan" className="hover:text-slate-900">
              Peta Jaringan
            </a>
            <a href="#direktori-institusi" className="hover:text-slate-900">
              Direktori Entitas
            </a>
            <a href="#datacenter-colocation" className="hover:text-slate-900">
              Data Center &amp; Pusat Utama
            </a>
          </div>
        </div>
      </footer>

      {/* Node Inspector Side Panel (Non-Blocking so Dashed Arrows Remain Visible) */}
      <NodeDetailDrawer
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        onSimulateFromNode={handleSimulateFromNode}
        onSelectNode={(n) => setSelectedNode(n)}
      />
    </div>
  );
}
