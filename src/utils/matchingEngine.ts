import {
  OrderBookEntry,
  OrderSide,
  OrderType,
  SimulationPacket,
  TradeExecution,
} from '../types/trading';

export interface ClobState {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  trades: TradeExecution[];
  nextSequence: number;
}

export interface SubmitOrderInput {
  senderId: string;
  senderName: string;
  side: OrderSide;
  orderType: OrderType;
  price: number;
  quantity: number;
  timestamp?: number;
  venue?: string;
}

export interface SubmitOrderResult {
  nextState: ClobState;
  newTrades: TradeExecution[];
  restingOrder: OrderBookEntry | null;
  filledQuantity: number;
}

export function sortBids(bids: OrderBookEntry[]): OrderBookEntry[] {
  return [...bids].sort((a, b) => {
    if (b.price !== a.price) return b.price - a.price;
    return a.sequence - b.sequence;
  });
}

export function sortAsks(asks: OrderBookEntry[]): OrderBookEntry[] {
  return [...asks].sort((a, b) => {
    if (a.price !== b.price) return a.price - b.price;
    return a.sequence - b.sequence;
  });
}

export function createInitialClobState(): ClobState {
  const baseTime = 1764960000000;
  const bids: OrderBookEntry[] = [
    {
      id: 'ORD-B1',
      senderId: 'inst_market_maker',
      senderName: 'Market Maker (Citadel/Virtu)',
      side: 'BUY',
      price: 2650.0,
      quantity: 12,
      remainingQty: 12,
      timestamp: baseTime - 4500,
      sequence: 1,
    },
    {
      id: 'ORD-B2',
      senderId: 'inst_hedge_fund',
      senderName: 'Hedge Funds',
      side: 'BUY',
      price: 2649.8,
      quantity: 25,
      remainingQty: 25,
      timestamp: baseTime - 3200,
      sequence: 2,
    },
    {
      id: 'ORD-B3',
      senderId: 'inst_pension_fund',
      senderName: 'Pension Funds',
      side: 'BUY',
      price: 2649.5,
      quantity: 40,
      remainingQty: 40,
      timestamp: baseTime - 2100,
      sequence: 3,
    },
    {
      id: 'ORD-B4',
      senderId: 'inst_retail_aggregator',
      senderName: 'Retail Aggregator',
      side: 'BUY',
      price: 2649.2,
      quantity: 8,
      remainingQty: 8,
      timestamp: baseTime - 900,
      sequence: 4,
    },
  ];

  const asks: OrderBookEntry[] = [
    {
      id: 'ORD-A1',
      senderId: 'inst_hft',
      senderName: 'High-Frequency Trading (HFT)',
      side: 'SELL',
      price: 2650.2,
      quantity: 10,
      remainingQty: 10,
      timestamp: baseTime - 4200,
      sequence: 5,
    },
    {
      id: 'ORD-A2',
      senderId: 'inst_investment_bank',
      senderName: 'Global Investment Banks',
      side: 'SELL',
      price: 2650.4,
      quantity: 20,
      remainingQty: 20,
      timestamp: baseTime - 3000,
      sequence: 6,
    },
    {
      id: 'ORD-A3',
      senderId: 'inst_quant_fund',
      senderName: 'Quantitative & Systematic',
      side: 'SELL',
      price: 2650.7,
      quantity: 30,
      remainingQty: 30,
      timestamp: baseTime - 1800,
      sequence: 7,
    },
    {
      id: 'ORD-A4',
      senderId: 'inst_commercial_bank',
      senderName: 'Commercial Banks',
      side: 'SELL',
      price: 2651.0,
      quantity: 35,
      remainingQty: 35,
      timestamp: baseTime - 600,
      sequence: 8,
    },
  ];

  const trades: TradeExecution[] = [
    {
      id: 'TRD-1001',
      buyOrderId: 'ORD-098',
      sellOrderId: 'ORD-099',
      buyerName: 'Asset Managers',
      sellerName: 'Market Makers',
      price: 2650.1,
      quantity: 6,
      timestamp: baseTime - 5000,
      venue: 'CLOB → Matching Engine → Venue → CCP',
      mechanism: 'CLOB_PRICE_TIME',
    },
  ];

  return {
    bids: sortBids(bids),
    asks: sortAsks(asks),
    trades,
    nextSequence: 9,
  };
}

export function submitOrderToClob(
  state: ClobState,
  input: SubmitOrderInput
): SubmitOrderResult {
  const sanitizedQty = Math.max(1, Math.round(input.quantity));
  const sanitizedPrice = Number(input.price.toFixed(2));
  const timestamp = input.timestamp ?? Date.now();
  const seq = state.nextSequence;
  const orderId = `ORD-${seq}`;
  const venue = input.venue ?? 'CLOB Matching Engine → Exchange → CCP';

  let remaining = sanitizedQty;
  const newTrades: TradeExecution[] = [];
  let bids = sortBids(state.bids).map((b) => ({ ...b }));
  let asks = sortAsks(state.asks).map((a) => ({ ...a }));

  if (input.side === 'BUY') {
    const updatedAsks: OrderBookEntry[] = [];
    for (const ask of asks) {
      const priceMatches =
        input.orderType === 'MARKET' || ask.price <= sanitizedPrice;
      if (remaining > 0 && priceMatches) {
        const fillQty = Math.min(remaining, ask.remainingQty);
        remaining -= fillQty;
        ask.remainingQty -= fillQty;
        newTrades.push({
          id: `TRD-${seq}-${newTrades.length + 1}`,
          buyOrderId: orderId,
          sellOrderId: ask.id,
          buyerName: input.senderName,
          sellerName: ask.senderName,
          price: ask.price,
          quantity: fillQty,
          timestamp,
          venue,
          mechanism: 'CLOB_PRICE_TIME',
        });
      }
      if (ask.remainingQty > 0) {
        updatedAsks.push(ask);
      }
    }
    asks = updatedAsks;
  } else {
    const updatedBids: OrderBookEntry[] = [];
    for (const bid of bids) {
      const priceMatches =
        input.orderType === 'MARKET' || bid.price >= sanitizedPrice;
      if (remaining > 0 && priceMatches) {
        const fillQty = Math.min(remaining, bid.remainingQty);
        remaining -= fillQty;
        bid.remainingQty -= fillQty;
        newTrades.push({
          id: `TRD-${seq}-${newTrades.length + 1}`,
          buyOrderId: bid.id,
          sellOrderId: orderId,
          buyerName: bid.senderName,
          sellerName: input.senderName,
          price: bid.price,
          quantity: fillQty,
          timestamp,
          venue,
          mechanism: 'CLOB_PRICE_TIME',
        });
      }
      if (bid.remainingQty > 0) {
        updatedBids.push(bid);
      }
    }
    bids = updatedBids;
  }

  let restingOrder: OrderBookEntry | null = null;
  if (remaining > 0 && input.orderType === 'LIMIT') {
    restingOrder = {
      id: orderId,
      senderId: input.senderId,
      senderName: input.senderName,
      side: input.side,
      price: sanitizedPrice,
      quantity: sanitizedQty,
      remainingQty: remaining,
      timestamp,
      sequence: seq,
    };
    if (input.side === 'BUY') {
      bids = sortBids([...bids, restingOrder]);
    } else {
      asks = sortAsks([...asks, restingOrder]);
    }
  }

  const nextTrades = [...newTrades, ...state.trades].slice(0, 14);

  return {
    nextState: {
      bids,
      asks,
      trades: nextTrades,
      nextSequence: seq + 1,
    },
    newTrades,
    restingOrder,
    filledQuantity: sanitizedQty - remaining,
  };
}

export function computeSpreadAndMid(
  bids: OrderBookEntry[],
  asks: OrderBookEntry[]
) {
  const sortedBids = sortBids(bids);
  const sortedAsks = sortAsks(asks);
  const bestBid = sortedBids[0]?.price ?? null;
  const bestAsk = sortedAsks[0]?.price ?? null;

  if (bestBid !== null && bestAsk !== null) {
    const spread = Number((bestAsk - bestBid).toFixed(2));
    const midPrice = Number(((bestAsk + bestBid) / 2).toFixed(2));
    return { bestBid, bestAsk, spread, midPrice };
  }

  return {
    bestBid,
    bestAsk,
    spread: null,
    midPrice: bestBid ?? bestAsk ?? null,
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
  const id = `PKT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  if (params.mechanism === 'bilateral_bbook') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'bilateral_bbook',
      pathNodeIds: [
        'retail_trader',
        'platform_retail',
        'introducing_broker',
        'broker_bilateral',
        'bbook_dealing_desk',
        'trade_repository',
        'inst_financial_regulator',
      ],
      edgeIds: [
        'e_retail_platform',
        'e_platform_ib',
        'e_ib_broker',
        'e_broker_bbook',
        'e_bbook_traderepo',
        'e_traderepo_to_regulator',
      ],
      totalLatencyLabel: '5 ms eksekusi B-Book + Pelaporan Trade Repository',
      statusLabel:
        'Eksekusi internal di B-Book Dealing Desk (tidak masuk CLOB bursa), namun kontrak tetap wajib dilapor ke Trade Repository & Regulator (SPA/EMIR); eksposur net berlebih di-hedge ke PoP/LP',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  if (params.mechanism === 'bilateral_abook') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'bilateral_abook',
      pathNodeIds: [
        'retail_trader',
        'platform_retail',
        'introducing_broker',
        'broker_bilateral',
        'prime_of_prime',
        'liquidity_provider',
        'systematic_internaliser',
        'fx_credit_hub',
        'fx_settlement_inst',
        'central_bank_rtgs',
      ],
      edgeIds: [
        'e_retail_platform',
        'e_platform_ib',
        'e_ib_broker',
        'e_broker_pop',
        'e_pop_lp',
        'e_lp_si',
        'e_si_fxcredit',
        'e_fxcredit_cls',
        'e_cls_rtgs',
      ],
      totalLatencyLabel: '18 ms eksekusi A-Book + Post-Trade OTC (LP/SI → Give-Up → CLS → RTGS)',
      statusLabel:
        'A-Book STP tidak berhenti di Liquidity Provider: setelah diisi Tier-1 LP / SI (yang juga hedging ke ECN), transaksi lanjut ke FX Credit Novation (OSTTRA) → CLS PvP → Central Bank RTGS',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Jalur Sayap Selatan -> Tengah: FPGA, Microwave, Co-Lo NY4/Aurora & HFT/Quant/MM
  if (params.senderId === 'hft_fpga_lab') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        'hft_fpga_lab',
        'gateway_fpga_sponsored',
        'matching_engine',
        'general_clearing_member',
        'clearing_ccp',
        'collateral_margin_vault',
      ],
      edgeIds: [
        'e_hftlab_fpga',
        'e_fix_direct_core',
        'e_match_gcm',
        'e_gcm_ccp',
        'e_ccp_margin',
      ],
      totalLatencyLabel: '0.008 ms (Selatan → FPGA Cross-Connect → Matching Engine → GCM)',
      statusLabel:
        'HFT/Quant Lab → FPGA Sponsored Access → Cross-Connect Matching Engine → GCM → CCP → Margin Vault',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  if (params.senderId === 'inst_hft') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        'inst_hft',
        'gateway_fpga_sponsored',
        'dc_equinix_ny4',
        'clob_core',
        'matching_engine',
        'venue_futures_comm',
        'clearing_ccp',
        'trade_repository',
      ],
      edgeIds: [
        'e_hft_fpga',
        'e_fpga_ny4',
        'e_ny4_clob',
        'e_clob_matching',
        'e_match_futures',
        'e_futures_ccp',
        'e_ccp_traderepo',
      ],
      totalLatencyLabel: '0.02 ms (Selatan → FPGA → NY4 Co-Lo → CLOB → CCP)',
      statusLabel:
        'HFT Firm → FPGA Gateway → Equinix NY4 → CLOB → Matching Engine → Futures → CCP → Trade Repo',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  if (params.senderId === 'inst_market_maker') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        'inst_market_maker',
        'microwave_fiber_link',
        'dc_aurora',
        'clob_core',
        'matching_engine',
        'venue_options',
        'clearing_ccp',
        'trade_repository',
      ],
      edgeIds: [
        'e_mm_microwave',
        'e_microwave_aurora',
        'e_aurora_clob',
        'e_clob_matching',
        'e_match_options',
        'e_options_ccp',
        'e_ccp_traderepo',
      ],
      totalLatencyLabel: '4.1 ms (Microwave Link → Aurora Co-Lo → CLOB → Options → CCP)',
      statusLabel:
        'Market Maker → Microwave Backbone → Aurora CME → CLOB → Matching Engine → Options Venue → Kliring CCP',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  if (
    params.senderId === 'inst_prop_firm' ||
    params.senderId === 'inst_quant_fund' ||
    params.senderId === 'inst_algo_firm' ||
    params.senderId === 'inst_arbitrage_firm' ||
    params.senderId === 'desk_principal' ||
    params.senderId === 'desk_electronic_agency' ||
    params.senderId === 'inst_nonbank_lp'
  ) {
    if (params.senderId === 'inst_prop_firm') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          'inst_prop_firm',
          'platform_fix_api',
          'dc_equinix_ny4',
          'clob_core',
          'matching_engine',
          'venue_stock',
          'middle_office_affirmation',
          'clearing_ccp',
        ],
        edgeIds: [
          'e_prop_fix',
          'e_fix_ny4',
          'e_ny4_clob',
          'e_clob_matching',
          'e_match_stock',
          'e_stock_middleoffice',
          'e_middle_ccp',
        ],
        totalLatencyLabel: '0.08 ms (Prop Firm → FIX API → NY4 → CLOB → CTM → CCP)',
        statusLabel:
          'Prop Firm → FIX/Binary API → Equinix NY4 → CLOB → Stock Exchange → Middle Office CTM → CCP',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    if (params.senderId === 'inst_algo_firm') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          'inst_algo_firm',
          'gateway_fpga_sponsored',
          'dc_aurora',
          'clob_core',
          'matching_engine',
          'venue_stock',
          'middle_office_affirmation',
          'clearing_ccp',
        ],
        edgeIds: [
          'e_algo_fpga',
          'e_fpga_aurora',
          'e_aurora_clob',
          'e_clob_matching',
          'e_match_stock',
          'e_stock_middleoffice',
          'e_middle_ccp',
        ],
        totalLatencyLabel: '0.04 ms (Algo → FPGA → Aurora → CLOB → CTM → CCP)',
        statusLabel:
          'Algorithmic Firm → FPGA Gateway → Aurora Co-Lo → CLOB → Stock Venue → Middle Office CTM → CCP',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    if (params.senderId === 'inst_arbitrage_firm' || params.senderId === 'inst_nonbank_lp') {
      const baseNodes =
        params.senderId === 'inst_arbitrage_firm'
          ? ['inst_arbitrage_firm', 'inst_nonbank_lp']
          : ['inst_nonbank_lp'];
      const baseEdges =
        params.senderId === 'inst_arbitrage_firm'
          ? ['e_statarb_nonbanklp', 'e_nonbanklp_fpga']
          : ['e_nonbanklp_fpga'];
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          ...baseNodes,
          'gateway_fpga_sponsored',
          'dc_equinix_ny4',
          'clob_core',
          'matching_engine',
          'venue_fx',
          'fx_credit_hub',
          'fx_settlement_inst',
          'central_bank_rtgs',
        ],
        edgeIds: [
          ...baseEdges,
          'e_fpga_ny4',
          'e_ny4_clob',
          'e_clob_matching',
          'e_match_fxvenue',
          'e_fxvenue_fxcredit',
          'e_fxcredit_cls',
          'e_cls_rtgs',
        ],
        totalLatencyLabel: '0.09 ms (StatArb/LP → FPGA → NY4 → FX Credit → CLS → RTGS)',
        statusLabel:
          'StatArb / Non-Bank LP → FPGA → NY4 → CLOB → FX Venue → FX Credit Novation → CLS PvP → Bank Sentral RTGS',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    if (params.senderId === 'desk_principal') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          'desk_principal',
          'gateway_fpga_sponsored',
          'dc_equinix_ny4',
          'clob_core',
          'matching_engine',
          'venue_futures_comm',
          'clearing_ccp',
        ],
        edgeIds: [
          'e_principal_fpga',
          'e_fpga_ny4',
          'e_ny4_clob',
          'e_clob_matching',
          'e_match_futures',
          'e_futures_ccp',
        ],
        totalLatencyLabel: '0.07 ms (Principal Desk → FPGA → NY4 → CLOB → CCP)',
        statusLabel:
          'Principal Desk → FPGA Gateway → Equinix NY4 → CLOB → Matching Engine → Futures → Kliring CCP',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    if (params.senderId === 'desk_electronic_agency') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          'desk_electronic_agency',
          'platform_fix_api',
          'dc_equinix_ld4',
          'clob_core',
          'matching_engine',
          'venue_stock',
          'middle_office_affirmation',
          'clearing_ccp',
        ],
        edgeIds: [
          'e_agencydesk_exec',
          'e_fix_ld4',
          'e_ld4_clob',
          'e_clob_matching',
          'e_match_stock',
          'e_stock_middleoffice',
          'e_middle_ccp',
        ],
        totalLatencyLabel: '0.18 ms (Electronic Agency → FIX API → LD4 → CTM → CCP)',
        statusLabel:
          'Electronic Agency Desk → FIX/Binary API → Equinix LD4 → CLOB → Stock Venue → Middle Office CTM → CCP',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    // inst_quant_fund
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        'inst_quant_fund',
        'platform_fix_api',
        'dc_aurora',
        'clob_core',
        'matching_engine',
        'venue_futures_comm',
        'clearing_ccp',
        'trade_repository',
      ],
      edgeIds: [
        'e_quant_fix',
        'e_fix_aurora',
        'e_aurora_clob',
        'e_clob_matching',
        'e_match_futures',
        'e_futures_ccp',
        'e_ccp_traderepo',
      ],
      totalLatencyLabel: '0.09 ms (Quant Fund → FIX API → Aurora CME → CLOB → CCP)',
      statusLabel:
        'Quant Fund → FIX/Binary API → Aurora CME → CLOB → Matching Engine → Futures → CCP → Trade Repo',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Jalur Ritel Multilateral (Bilateral Strip -> Aggregator -> SOR -> Risk Gate -> NY4 -> CLOB -> FX Credit -> CLS -> RTGS)
  if (
    params.senderId === 'retail_trader' ||
    params.senderId === 'introducing_broker'
  ) {
    const startNodes =
      params.senderId === 'introducing_broker'
        ? ['introducing_broker', 'broker_bilateral', 'inst_retail_aggregator']
        : ['retail_trader', 'platform_retail', 'inst_retail_aggregator'];
    const startEdges =
      params.senderId === 'introducing_broker'
        ? ['e_ib_broker', 'e_broker_retail_aggregator']
        : ['e_retail_platform', 'e_platform_retail_aggregator'];
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...startNodes,
        'sor_dma_router',
        'pretrade_risk_gateway',
        'dc_equinix_ny4',
        'clob_core',
        'matching_engine',
        'venue_fx',
        'fx_credit_hub',
        'fx_settlement_inst',
        'payment_clearing_sys',
        'central_bank_rtgs',
      ],
      edgeIds: [
        ...startEdges,
        'e_agg_sor',
        'e_sor_riskgate',
        'e_riskgate_ny4',
        'e_ny4_clob',
        'e_clob_matching',
        'e_match_fxvenue',
        'e_fxvenue_fxcredit',
        'e_fxcredit_cls',
        'e_cls_payclearing',
        'e_payclearing_rtgs',
      ],
      totalLatencyLabel: '16 ms (Agregasi Ritel → SOR/Risk → NY4 → FX Credit → CLS → RTGS)',
      statusLabel:
        'Ritel → Aggregator → SOR → Pre-Trade Risk Gate → NY4 → CLOB → FX Venue → FX Credit → CLS → RTGS',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Sayap Utara -> Tengah -> FX Credit Novation -> CLS PvP -> Central Bank RTGS
  if (
    params.senderId === 'inst_central_bank' ||
    params.senderId === 'inst_intl_monetary' ||
    params.senderId === 'inst_commercial_bank' ||
    params.senderId === 'desk_fx_sales_trading' ||
    params.senderId === 'desk_em_treasury' ||
    params.senderId === 'dealer_fx_sec' ||
    params.senderId === 'inst_mnc' ||
    params.senderId === 'inst_treasury' ||
    params.senderId === 'export_import_hedger' ||
    params.senderId === 'fund_global_macro'
  ) {
    let prefixNodes: string[] = [];
    let prefixEdges: string[] = [];

    if (params.senderId === 'inst_intl_monetary') {
      prefixNodes = ['inst_intl_monetary', 'inst_central_bank', 'inst_commercial_bank', 'dealer_fx_sec'];
      prefixEdges = ['e_imf_cb', 'e_cb_commbank', 'e_commbank_fxdealer'];
    } else if (params.senderId === 'inst_central_bank') {
      prefixNodes = ['inst_central_bank', 'inst_commercial_bank', 'dealer_fx_sec'];
      prefixEdges = ['e_cb_commbank', 'e_commbank_fxdealer'];
    } else if (params.senderId === 'inst_commercial_bank') {
      prefixNodes = ['inst_commercial_bank', 'dealer_fx_sec'];
      prefixEdges = ['e_commbank_fxdealer'];
    } else if (params.senderId === 'desk_fx_sales_trading') {
      prefixNodes = ['desk_fx_sales_trading', 'dealer_fx_sec'];
      prefixEdges = ['e_fxdesk_dealer'];
    } else if (params.senderId === 'desk_em_treasury') {
      prefixNodes = ['desk_em_treasury', 'dealer_fx_sec'];
      prefixEdges = ['e_emdesk_fxdealer'];
    } else if (params.senderId === 'dealer_fx_sec') {
      prefixNodes = ['dealer_fx_sec'];
      prefixEdges = [];
    } else if (params.senderId === 'inst_mnc' || params.senderId === 'inst_treasury') {
      prefixNodes = [params.senderId, 'export_import_hedger', 'desk_fx_sales_trading', 'dealer_fx_sec'];
      prefixEdges = [
        params.senderId === 'inst_mnc' ? 'e_mnc_exim' : 'e_treasury_exim',
        'e_exim_fxdesk',
        'e_fxdesk_dealer',
      ];
    } else if (params.senderId === 'export_import_hedger') {
      prefixNodes = ['export_import_hedger', 'desk_fx_sales_trading', 'dealer_fx_sec'];
      prefixEdges = ['e_exim_fxdesk', 'e_fxdesk_dealer'];
    } else {
      prefixNodes = ['fund_global_macro', 'desk_fx_sales_trading', 'dealer_fx_sec'];
      prefixEdges = ['e_macro_fxdesk', 'e_fxdesk_dealer'];
    }

    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...prefixNodes,
        'platform_ecn_fx',
        'dc_equinix_ld4',
        'clob_core',
        'matching_engine',
        'venue_fx',
        'fx_credit_hub',
        'fx_settlement_inst',
        'central_bank_rtgs',
      ],
      edgeIds: [
        ...prefixEdges,
        'e_fxdealer_ecn',
        'e_ecn_ld4',
        'e_ld4_clob',
        'e_clob_matching',
        'e_match_fxvenue',
        'e_fxvenue_fxcredit',
        'e_fxcredit_cls',
        'e_cls_rtgs',
      ],
      totalLatencyLabel:
        params.senderId === 'inst_central_bank' || params.senderId === 'inst_intl_monetary'
          ? '1.1 ms (OPT / Intervensi Bank Sentral via Bank Primer → ECN → CLS → RTGS)'
          : '1.1 ms (Utara FX/Macro → ECN LD4 → FX Credit → CLS → RTGS)',
      statusLabel:
        params.senderId === 'inst_central_bank' || params.senderId === 'inst_intl_monetary'
          ? 'Bank Sentral mengeksekusi OPT/intervensi FX melalui Bank Komersial (Primary Dealer) → FX Dealer → ECN LD4 → CLS PvP → Finalitas rekening giro Central Bank RTGS'
          : 'Bank/Makro → FX Dealer → ECN → LD4 → CLOB → FX Venue → PB Credit Hub → CLS PvP → Bank Sentral RTGS',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Jalur SBN, Obligasi, Credit & Fixed Income / SEF
  if (
    params.senderId === 'inst_gov_treasury' ||
    params.senderId === 'desk_fixed_income_rates' ||
    params.senderId === 'dealer_deriv_swap' ||
    params.senderId === 'fund_credit_distressed' ||
    params.senderId === 'inst_insurance' ||
    params.senderId === 'inst_private_equity'
  ) {
    if (
      params.senderId === 'fund_credit_distressed' ||
      params.senderId === 'inst_insurance' ||
      params.senderId === 'inst_private_equity'
    ) {
      const creditNodes =
        params.senderId === 'fund_credit_distressed'
          ? ['fund_credit_distressed']
          : [params.senderId, 'fund_credit_distressed'];
      const creditEdges =
        params.senderId === 'inst_insurance'
          ? ['e_ins_credit']
          : params.senderId === 'inst_private_equity'
            ? ['e_pe_credit']
            : [];
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          ...creditNodes,
          'rfq_bond_platform',
          'venue_fixed_income',
          'csd_sss',
          'settlement_bank',
          'correspondent_nostro',
          'payment_clearing_sys',
          'central_bank_rtgs',
        ],
        edgeIds: [
          ...creditEdges,
          'e_credit_rfq',
          'e_rfq_fixedincome_venue',
          'e_fi_csd',
          'e_csd_settlement',
          'e_settlement_nostro',
          'e_nostro_payclearing',
          'e_payclearing_rtgs',
        ],
        totalLatencyLabel: '120 ms (Credit/Asuransi → RFQ Bond → CSD DvP → RTGS Finality)',
        statusLabel:
          'Dana Kredit/Asuransi → RFQ Bond Platform → Bond Venue → CSD DvP → Settlement Bank → Nostro → RTGS',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    const ratesNodes =
      params.senderId === 'inst_gov_treasury'
        ? ['inst_gov_treasury', 'desk_fixed_income_rates', 'dealer_deriv_swap']
        : params.senderId === 'desk_fixed_income_rates'
          ? ['desk_fixed_income_rates', 'dealer_deriv_swap']
          : ['dealer_deriv_swap'];
    const ratesEdges =
      params.senderId === 'inst_gov_treasury'
        ? ['e_gov_fidesk', 'e_fidesk_swapdealer']
        : params.senderId === 'desk_fixed_income_rates'
          ? ['e_fidesk_swapdealer']
          : [];

    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...ratesNodes,
        'platform_sef',
        'dc_equinix_ny4',
        'clob_core',
        'matching_engine',
        'venue_fixed_income',
        'csd_sss',
        'fmi_provider',
      ],
      edgeIds: [
        ...ratesEdges,
        'e_swapdealer_sef',
        'e_sef_ny4',
        'e_ny4_clob',
        'e_clob_matching',
        'e_match_fixedincome',
        'e_fi_csd',
        'e_csd_fmi',
      ],
      totalLatencyLabel: '2.1 ms (SBN/Rates → Swap Dealer → SEF → NY4 → Bond Venue → CSD)',
      statusLabel:
        'Pemerintah/Rates Desk → Swap Dealer → SEF → NY4 → CLOB → Bond Venue → CSD DvP → FMI Core',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Jalur Komoditas & Futures
  if (
    params.senderId === 'inst_commodity_house' ||
    params.senderId === 'inst_cta' ||
    params.senderId === 'desk_commodity'
  ) {
    if (params.senderId === 'inst_commodity_house') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          'inst_commodity_house',
          'inst_prop_firm',
          'platform_fix_api',
          'dc_aurora',
          'venue_futures_comm',
          'clearing_ccp',
          'trade_repository',
        ],
        edgeIds: [
          'e_commhouse_fcm',
          'e_prop_fix',
          'e_fix_aurora',
          'e_aurora_futures',
          'e_futures_ccp',
          'e_ccp_traderepo',
        ],
        totalLatencyLabel: '1.8 ms (Commodity House → FIX → Aurora CME → Futures → CCP)',
        statusLabel:
          'Commodity House → Prop/FCM → FIX API → Aurora CME → Futures Venue → Kliring CCP → Trade Repo',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    if (params.senderId === 'desk_commodity') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          'desk_commodity',
          'inst_broker_dealer',
          'sor_dma_router',
          'pretrade_risk_gateway',
          'dc_aurora',
          'clob_core',
          'matching_engine',
          'venue_futures_comm',
          'clearing_ccp',
        ],
        edgeIds: [
          'e_commdesk_fcm',
          'e_bd_sor',
          'e_sor_riskgate',
          'e_riskgate_aurora',
          'e_aurora_clob',
          'e_clob_matching',
          'e_match_futures',
          'e_futures_ccp',
        ],
        totalLatencyLabel: '1.6 ms (Commodity Desk → FCM → SOR/Risk → Aurora → CCP)',
        statusLabel:
          'Commodity Desk → FCM/Broker-Dealer → SOR → Risk Gate → Aurora CME → CLOB → Futures → CCP',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    // inst_cta
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        'inst_cta',
        'sor_dma_router',
        'pretrade_risk_gateway',
        'dc_aurora',
        'clob_core',
        'matching_engine',
        'venue_futures_comm',
        'clearing_ccp',
        'trade_repository',
      ],
      edgeIds: [
        'e_cta_sor',
        'e_sor_riskgate',
        'e_riskgate_aurora',
        'e_aurora_clob',
        'e_clob_matching',
        'e_match_futures',
        'e_futures_ccp',
        'e_ccp_traderepo',
      ],
      totalLatencyLabel: '1.4 ms (CTA Fund → SOR/Risk → Aurora CME → CLOB → CCP)',
      statusLabel:
        'CTA Trend-Following → SOR → Pre-Trade Risk → Aurora CME → CLOB → Futures → Kliring CCP',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Dark Pool / Long-Short / Mutual Fund -> CTM Middle Office -> CCP -> CSD -> Custodian
  if (params.senderId === 'fund_long_short_rv' || params.senderId === 'inst_mutual_fund') {
    const lsNodes =
      params.senderId === 'inst_mutual_fund'
        ? ['inst_mutual_fund', 'fund_long_short_rv']
        : ['fund_long_short_rv'];
    const lsEdges = params.senderId === 'inst_mutual_fund' ? ['e_mf_lsrv'] : [];
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...lsNodes,
        'platform_dark_pool',
        'clob_core',
        'matching_engine',
        'venue_stock',
        'middle_office_affirmation',
        'clearing_ccp',
        'csd_sss',
        'custodian_bank',
      ],
      edgeIds: [
        ...lsEdges,
        'e_lsrv_darkpool',
        'e_darkpool_clob',
        'e_clob_matching',
        'e_match_stock',
        'e_stock_middleoffice',
        'e_middle_ccp',
        'e_ccp_csd',
        'e_csd_custodian',
      ],
      totalLatencyLabel: '1.9 ms (Buy-Side → Dark Pool Midpoint → Lit CLOB → CTM → CCP → CSD)',
      statusLabel:
        'Dana Saham → Dark Pool ATS → Lit CLOB → Stock Exchange → Middle Office CTM → CCP → CSD & Custodian',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Event-Driven, Endowment, Family Office -> EMS/Algo -> SOR -> Risk Gate -> NY4 -> Options
  if (
    params.senderId === 'fund_event_vol' ||
    params.senderId === 'inst_endowment' ||
    params.senderId === 'inst_family_office'
  ) {
    const evNodes =
      params.senderId === 'fund_event_vol'
        ? ['fund_event_vol']
        : [params.senderId, 'fund_event_vol'];
    const evEdges =
      params.senderId === 'inst_endowment'
        ? ['e_endow_event']
        : params.senderId === 'inst_family_office'
          ? ['e_fam_event']
          : [];
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...evNodes,
        'platform_ems_algo',
        'sor_dma_router',
        'pretrade_risk_gateway',
        'dc_equinix_ny4',
        'clob_core',
        'matching_engine',
        'venue_options',
        'clearing_ccp',
      ],
      edgeIds: [
        ...evEdges,
        'e_event_ems',
        'e_ems_sor',
        'e_sor_riskgate',
        'e_riskgate_ny4',
        'e_ny4_clob',
        'e_clob_matching',
        'e_match_options',
        'e_options_ccp',
      ],
      totalLatencyLabel: '2.3 ms (Event/Vol → EMS/Algo → SOR/Risk → NY4 → Options → CCP)',
      statusLabel:
        'Event & Volatility → EMS Algo → SOR → Pre-Trade Risk Gate → NY4 → CLOB → Options Venue → CCP',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // ETF Authorized Participant
  if (params.senderId === 'etf_authorized_participant') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        'etf_authorized_participant',
        'pretrade_risk_gateway',
        'clob_core',
        'matching_engine',
        'venue_stock',
        'middle_office_affirmation',
        'clearing_ccp',
      ],
      edgeIds: [
        'e_etfap_risk',
        'e_riskgate_clob',
        'e_clob_matching',
        'e_match_stock',
        'e_stock_middleoffice',
        'e_middle_ccp',
      ],
      totalLatencyLabel: '0.6 ms (ETF AP → Pre-Trade Risk Gate → CLOB → CTM → CCP)',
      statusLabel:
        'ETF Authorized Participant → Pre-Trade Risk Gate → CLOB → Stock Venue → Middle Office CTM → CCP',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Pension Fund & SWF -> Global Macro -> OMS -> EMS -> SOR -> Risk -> NY4 -> CLOB -> CTM -> CCP -> CSD -> Custody
  if (params.senderId === 'inst_pension_fund' || params.senderId === 'inst_swf') {
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        params.senderId,
        'fund_global_macro',
        'platform_oms',
        'platform_ems_algo',
        'sor_dma_router',
        'pretrade_risk_gateway',
        'dc_equinix_ny4',
        'clob_core',
        'matching_engine',
        'venue_stock',
        'middle_office_affirmation',
        'clearing_ccp',
        'csd_sss',
        'custodian_bank',
      ],
      edgeIds: [
        params.senderId === 'inst_pension_fund' ? 'e_pf_macro' : 'e_swf_macro',
        'e_macro_oms',
        'e_oms_ems',
        'e_ems_sor',
        'e_sor_riskgate',
        'e_riskgate_ny4',
        'e_ny4_clob',
        'e_clob_matching',
        'e_match_stock',
        'e_stock_middleoffice',
        'e_middle_ccp',
        'e_ccp_csd',
        'e_csd_custodian',
      ],
      totalLatencyLabel: '2.5 ms (SWF/Pension → OMS → EMS → SOR → NY4 → CTM → CSD)',
      statusLabel:
        'Dana Jangka Panjang → OMS → EMS Algo → SOR → Pre-Trade Risk → NY4 → Stock Venue → CTM → CCP → CSD & Custodian',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Investment Bank / IDB / MTF -> Euronext Optiq -> CLOB -> Middle Office CTM -> CCP
  if (
    params.senderId === 'inst_investment_bank' ||
    params.senderId === 'inst_interdealer_broker'
  ) {
    const startNodes =
      params.senderId === 'inst_investment_bank'
        ? ['inst_investment_bank', 'inst_interdealer_broker']
        : ['inst_interdealer_broker'];
    const startEdges =
      params.senderId === 'inst_investment_bank' ? ['e_invbank_idb'] : [];
    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...startNodes,
        'platform_mtf',
        'dc_euronext',
        'clob_core',
        'matching_engine',
        'venue_stock',
        'middle_office_affirmation',
        'clearing_ccp',
      ],
      edgeIds: [
        ...startEdges,
        'e_idb_mtf',
        'e_mtf_euronext',
        'e_euronext_clob',
        'e_clob_matching',
        'e_match_stock',
        'e_stock_middleoffice',
        'e_middle_ccp',
      ],
      totalLatencyLabel: '1.2 ms (Investment Bank/IDB → MTF → Euronext Optiq → CTM → CCP)',
      statusLabel:
        'Investment Bank / IDB → MTF → Euronext Co-Lo → CLOB → Stock Venue → Middle Office CTM → CCP',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Buy-Side Institusi Umum (Hedge Fund, Asset Mgmt, Portfolio Mgr, Institutional Trader)
  if (
    params.senderId === 'inst_hedge_fund' ||
    params.senderId === 'inst_asset_management' ||
    params.senderId === 'inst_portfolio_fund_mgr' ||
    params.senderId === 'inst_institutional_trader'
  ) {
    const prefixNodes =
      params.senderId === 'inst_institutional_trader'
        ? ['inst_institutional_trader']
        : [params.senderId, 'inst_institutional_trader'];
    const prefixEdges =
      params.senderId === 'inst_hedge_fund'
        ? ['e_hf_insttrader']
        : params.senderId === 'inst_asset_management'
          ? ['e_am_insttrader']
          : params.senderId === 'inst_portfolio_fund_mgr'
            ? ['e_pm_insttrader']
            : [];

    if (params.senderId === 'inst_hedge_fund') {
      return {
        id,
        senderId: params.senderId,
        senderName: params.senderName,
        mechanism: 'multilateral_clob',
        pathNodeIds: [
          ...prefixNodes,
          'inst_prime_broker',
          'sor_dma_router',
          'pretrade_risk_gateway',
          'dc_equinix_ny4',
          'clob_core',
          'matching_engine',
          'venue_stock',
          'middle_office_affirmation',
          'clearing_ccp',
          'csd_sss',
          'custodian_bank',
          'settlement_bank',
          'correspondent_nostro',
          'payment_clearing_sys',
          'central_bank_rtgs',
        ],
        edgeIds: [
          ...prefixEdges,
          'e_insttrader_pb',
          'e_pb_sor',
          'e_sor_riskgate',
          'e_riskgate_ny4',
          'e_ny4_clob',
          'e_clob_matching',
          'e_match_stock',
          'e_stock_middleoffice',
          'e_middle_ccp',
          'e_ccp_csd',
          'e_csd_custodian',
          'e_custodian_settlement',
          'e_settlement_nostro',
          'e_nostro_payclearing',
          'e_payclearing_rtgs',
        ],
        totalLatencyLabel: '1.5 ms (Hedge Fund → PB → SOR/Risk → NY4 → CTM → CCP → CSD → RTGS)',
        statusLabel:
          'Hedge Fund → Trader → Prime Broker → SOR → Risk Gate → NY4 → CLOB → Stock → CTM → CCP → CSD → RTGS',
        createdAt: Date.now(),
        side: params.side,
        orderType: params.orderType,
        price: params.price,
        quantity: params.quantity,
      };
    }

    return {
      id,
      senderId: params.senderId,
      senderName: params.senderName,
      mechanism: 'multilateral_clob',
      pathNodeIds: [
        ...prefixNodes,
        'platform_oms',
        'platform_ems_algo',
        'dc_equinix_ld4',
        'clob_core',
        'matching_engine',
        'venue_stock',
        'middle_office_affirmation',
        'clearing_ccp',
        'csd_sss',
        'custodian_bank',
        'settlement_bank',
      ],
      edgeIds: [
        ...prefixEdges,
        'e_insttrader_oms',
        'e_oms_ems',
        'e_ems_ld4',
        'e_ld4_clob',
        'e_clob_matching',
        'e_match_stock',
        'e_stock_middleoffice',
        'e_middle_ccp',
        'e_ccp_csd',
        'e_csd_custodian',
        'e_custodian_settlement',
      ],
      totalLatencyLabel: '2.1 ms (Barat Buy-Side → OMS → EMS → LD4 → CTM → CCP → CSD)',
      statusLabel:
        'Buy-Side → Inst. Trader → OMS → EMS Algo → Equinix LD4 → CLOB → Stock → Middle Office CTM → CCP → CSD',
      createdAt: Date.now(),
      side: params.side,
      orderType: params.orderType,
      price: params.price,
      quantity: params.quantity,
    };
  }

  // Default fallback (executing broker, prime broker, broker-dealer, equity desk, regulator)
  const fallbackStartNodes =
    params.senderId === 'inst_executing_broker'
      ? ['inst_executing_broker', 'platform_oms', 'platform_ems_algo', 'sor_dma_router', 'pretrade_risk_gateway']
      : params.senderId === 'inst_broker_dealer'
        ? ['inst_broker_dealer', 'sor_dma_router', 'pretrade_risk_gateway']
        : params.senderId === 'inst_prime_broker'
          ? ['inst_prime_broker', 'sor_dma_router', 'pretrade_risk_gateway']
          : params.senderId === 'desk_equity_options'
            ? ['desk_equity_options', 'inst_executing_broker', 'platform_oms', 'platform_ems_algo', 'sor_dma_router', 'pretrade_risk_gateway']
            : ['inst_financial_regulator', 'inst_executing_broker', 'platform_oms', 'platform_ems_algo', 'sor_dma_router', 'pretrade_risk_gateway'];

  const fallbackStartEdges =
    params.senderId === 'inst_executing_broker'
      ? ['e_exec_oms', 'e_oms_ems', 'e_ems_sor', 'e_sor_riskgate']
      : params.senderId === 'inst_broker_dealer'
        ? ['e_bd_sor', 'e_sor_riskgate']
        : params.senderId === 'inst_prime_broker'
          ? ['e_pb_sor', 'e_sor_riskgate']
          : params.senderId === 'desk_equity_options'
            ? ['e_eqdesk_execbroker', 'e_exec_oms', 'e_oms_ems', 'e_ems_sor', 'e_sor_riskgate']
            : ['e_reg_fin_oversight', 'e_exec_oms', 'e_oms_ems', 'e_ems_sor', 'e_sor_riskgate'];

  return {
    id,
    senderId: params.senderId,
    senderName: params.senderName,
    mechanism: 'multilateral_clob',
    pathNodeIds: [
      ...fallbackStartNodes,
      'dc_equinix_ny4',
      'clob_core',
      'matching_engine',
      'venue_stock',
      'middle_office_affirmation',
      'clearing_ccp',
      'trade_repository',
    ],
    edgeIds: [
      ...fallbackStartEdges,
      'e_riskgate_ny4',
      'e_ny4_clob',
      'e_clob_matching',
      'e_match_stock',
      'e_stock_middleoffice',
      'e_middle_ccp',
      'e_ccp_traderepo',
    ],
    totalLatencyLabel: '2.0 ms (Institusi/Broker → OMS/EMS → SOR/Risk → NY4 → CTM → CCP)',
    statusLabel:
      'Pelaku Pasar → OMS/EMS → SOR → Pre-Trade Risk Gate → NY4 → CLOB → Stock → CTM → CCP → Trade Repo',
    createdAt: Date.now(),
    side: params.side,
    orderType: params.orderType,
    price: params.price,
    quantity: params.quantity,
  };
}

export const MIN_ZOOM = 0.14;
export const MAX_ZOOM = 2.2;

export function clampZoom(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Number(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale)).toFixed(2));
}

export function transformPanDelta(
  dx: number,
  dy: number,
  isRotated90Clockwise: boolean
): { x: number; y: number } {
  if (!isRotated90Clockwise) {
    return { x: dx, y: dy };
  }
  return { x: dy, y: -dx };
}
