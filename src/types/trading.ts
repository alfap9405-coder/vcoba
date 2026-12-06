export type FlowMode = 'all' | 'bilateral' | 'multilateral';

export type MarketRolePillar =
  | 'all'
  | 'buy_sell_pressure'
  | 'liquidity_provider'
  | 'transaction_facilitator';

export type NodeCategory =
  | 'bilateral_retail'
  | 'bilateral_broker'
  | 'bilateral_lp'
  | 'sovereign_regulator'
  | 'institution_buyside'
  | 'institution_corporate'
  | 'institution_hft_mm'
  | 'trading_desk'
  | 'institution_intermediary'
  | 'trading_platform'
  | 'routing_infra'
  | 'datacenter'
  | 'core_clob'
  | 'core_matching'
  | 'exchange_venue'
  | 'post_trade_clearing'
  | 'post_trade_banking'
  | 'post_trade_oversight';

export type LogoKind =
  | 'retail_trader'
  | 'broker_bilateral'
  | 'introducing_broker'
  | 'prime_of_prime'
  | 'liquidity_provider'
  | 'nonbank_lp'
  | 'platform_retail'
  | 'platform_oms'
  | 'platform_ecn'
  | 'platform_mtf'
  | 'platform_sef'
  | 'platform_fix'
  | 'sor_router'
  | 'central_bank'
  | 'gov_treasury'
  | 'financial_regulator'
  | 'intl_monetary'
  | 'hedge_fund'
  | 'asset_management'
  | 'mutual_fund'
  | 'pension_fund'
  | 'swf'
  | 'insurance'
  | 'endowment'
  | 'family_office'
  | 'private_equity'
  | 'portfolio_manager'
  | 'commercial_bank'
  | 'investment_bank'
  | 'prime_broker'
  | 'interdealer_broker'
  | 'executing_broker'
  | 'market_maker'
  | 'hft'
  | 'prop_firm'
  | 'quant_fund'
  | 'algo_firm'
  | 'arbitrage_firm'
  | 'broker_dealer'
  | 'cta'
  | 'mnc'
  | 'treasury'
  | 'commodity_house'
  | 'retail_aggregator'
  | 'trading_desk'
  | 'dealer'
  | 'equinix'
  | 'euronext'
  | 'cme'
  | 'icdx'
  | 'ich'
  | 'clob'
  | 'matching_engine'
  | 'stock_exchange'
  | 'fx_venue'
  | 'futures_exchange'
  | 'options_exchange'
  | 'csd'
  | 'custodian'
  | 'settlement_bank'
  | 'correspondent'
  | 'fx_settlement'
  | 'fund_admin'
  | 'trade_repository'
  | 'fmi_provider'
  | 'bbook_desk'
  | 'dark_pool'
  | 'fpga_gateway'
  | 'market_data'
  | 'margin_vault';

export type NodeVisualStyle =
  | 'outlined_orange'
  | 'filled_orange'
  | 'outlined_navy'
  | 'filled_navy';

export interface RealWorldExampleItem {
  name: string;
  countryOrScope: string;
  roleNote: string;
  brandKey: string;
}

export interface NetworkNode {
  id: string;
  code: string;
  numberIndex?: number;
  title: string;
  shortLabel: string;
  subtitle: string;
  category: NodeCategory;
  rolePillar: Exclude<MarketRolePillar, 'all'>;
  flowScope: FlowMode;
  logoKind: LogoKind;
  visualStyle: NodeVisualStyle;
  x: number;
  y: number;
  width: number;
  height: number;
  latencyLabel: string;
  location?: string;
  summary: string;
  mainFunctions: string[];
  mechanismDetail: string;
  realWorldExamples: RealWorldExampleItem[];
  bilateralVsMultilateralNote: string;
  keyMetrics: { label: string; value: string }[];
  canSimulateOrder?: boolean;
  defaultRoutingTarget?: 'bilateral' | 'multilateral';
}

export interface NetworkEdge {
  id: string;
  from: string;
  to: string;
  flowScope: FlowMode;
  rolePillar?: MarketRolePillar;
  style:
    | 'solid_orange'
    | 'dashed_orange'
    | 'solid_navy'
    | 'dashed_navy'
    | 'solid_gray';
  label?: string;
  labelPos?: { x: number; y: number };
  waypoints: Array<{ x: number; y: number }>;
}

export interface MarketTaxonomyEntry {
  id: string;
  title: string;
  groupLabel: string;
  rolePillar: Exclude<MarketRolePillar, 'all'>;
  linkedNodeId: string;
  logoKind: LogoKind;
  summary: string;
  mainFunctions: string[];
  mechanismDetail: string;
  realWorldExamples: RealWorldExampleItem[];
}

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
  mechanism:
    | 'CLOB_PRICE_TIME'
    | 'BILATERAL_LP_QUOTE'
    | 'BILATERAL_BBOOK_INTERNAL';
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
