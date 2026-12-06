import React from 'react';
import { LogoKind } from '../types/trading';

interface Authentic3DLogoProps {
  kind: LogoKind;
  size?: number;
  inverted?: boolean;
  className?: string;
}

const EXTERNAL_REAL_LOGOS: Partial<Record<LogoKind, { src: string; label: string }>> = {
  icdx: { src: '/logos/icdx.png', label: 'ICDX Group' },
  ich: { src: '/logos/ich.png', label: 'Indonesia Clearing House' },
  equinix: { src: '/logos/equinix.svg', label: 'Equinix' },
  cme: { src: '/logos/cme.svg', label: 'CME Group' },
  euronext: { src: '/logos/euronext.svg', label: 'Euronext' },
  financial_regulator: { src: '/logos/ojk.png', label: 'Otoritas Jasa Keuangan' },
  intl_monetary: { src: '/logos/imf.svg', label: 'IMF / BIS' },
  fx_settlement: { src: '/logos/cls.png', label: 'CLS Group' },
  stock_exchange: { src: '/logos/nyse.svg', label: 'NYSE / IDX' },
  options_exchange: { src: '/logos/cboe.svg', label: 'Cboe Options' },
  custodian: { src: '/logos/bnymellon.svg', label: 'BNY Mellon Custody' },
};

export const Authentic3DLogo: React.FC<Authentic3DLogoProps> = ({
  kind,
  size = 44,
  inverted = false,
  className = '',
}) => {
  const uid = React.useId().replace(/:/g, '');
  const externalLogo = EXTERNAL_REAL_LOGOS[kind];

  if (externalLogo) {
    return (
      <div
        className={`logo-3d-stage inline-flex items-center justify-center shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        <div
          className={`logo-3d-emblem w-full h-full rounded-xl bg-white flex items-center justify-center p-1 overflow-hidden border ${
            inverted
              ? 'border-white/90 shadow-[0_3px_0_rgba(15,23,42,0.45),0_4px_12px_rgba(0,0,0,0.28)]'
              : 'border-slate-200 shadow-[0_3px_0_#cbd5e1,0_4px_10px_rgba(15,23,42,0.12)]'
          }`}
        >
          <img
            src={externalLogo.src}
            alt={externalLogo.label}
            className="w-full h-full object-contain select-none pointer-events-none"
          />
        </div>
      </div>
    );
  }

  const renderGlyph = () => {
    switch (kind) {
      case 'platform_retail':
        return (
          <g>
            <rect x="12" y="14" width="42" height="34" rx="4" fill="#7C2D12" />
            <rect
              x="9"
              y="11"
              width="42"
              height="34"
              rx="4"
              fill={inverted ? '#FFFFFF' : '#0F172A'}
              stroke="#EA580C"
              strokeWidth="1.5"
            />
            <rect x="13" y="24" width="5" height="14" rx="1" fill="#10B981" />
            <rect x="21" y="19" width="5" height="19" rx="1" fill="#EA580C" />
            <rect x="29" y="22" width="5" height="14" rx="1" fill="#10B981" />
            <rect x="37" y="16" width="5" height="20" rx="1" fill="#38BDF8" />
            <rect x="23" y="45" width="14" height="5" fill="#475569" />
            <rect x="17" y="50" width="26" height="4" rx="2" fill="#334155" />
          </g>
        );

      case 'platform_oms':
        return (
          <g>
            <polygon points="10,16 54,16 54,50 10,50" fill="#0F172A" transform="translate(2.5, 3)" />
            <rect
              x="9"
              y="14"
              width="46"
              height="36"
              rx="4"
              fill={inverted ? '#FFFFFF' : `url(#navyGrad-${uid})`}
              stroke="#93C5FD"
              strokeWidth="1.2"
            />
            <rect x="13" y="19" width="22" height="11" rx="1.5" fill={inverted ? '#EA580C' : '#F97316'} />
            <rect x="38" y="19" width="13" height="26" rx="1.5" fill={inverted ? '#1E3A5F' : '#38BDF8'} opacity="0.85" />
            <rect x="13" y="33" width="22" height="12" rx="1.5" fill={inverted ? '#CBD5E1' : '#334155'} />
          </g>
        );

      case 'platform_ecn':
      case 'platform_mtf':
      case 'platform_sef':
        return (
          <g>
            <circle cx="34" cy="35" r="19" fill="#0F172A" />
            <circle
              cx="32"
              cy="33"
              r="19"
              fill={
                inverted
                  ? '#FFFFFF'
                  : kind === 'platform_sef'
                    ? `url(#tealGrad-${uid})`
                    : kind === 'platform_mtf'
                      ? `url(#navyGrad-${uid})`
                      : `url(#blueGrad-${uid})`
              }
              stroke="#BAE6FD"
              strokeWidth="1.2"
            />
            <circle cx="22" cy="27" r="4" fill={inverted ? '#1E3A5F' : '#FFFFFF'} />
            <circle cx="42" cy="27" r="4" fill={inverted ? '#1E3A5F' : '#FFFFFF'} />
            <circle cx="32" cy="43" r="4" fill={inverted ? '#EA580C' : '#FDBA74'} />
            <line x1="22" y1="27" x2="42" y2="27" stroke={inverted ? '#1E3A5F' : '#FFFFFF'} strokeWidth="2" />
            <line x1="22" y1="27" x2="32" y2="43" stroke={inverted ? '#1E3A5F' : '#FFFFFF'} strokeWidth="2" />
            <line x1="42" y1="27" x2="32" y2="43" stroke={inverted ? '#1E3A5F' : '#FFFFFF'} strokeWidth="2" />
          </g>
        );

      case 'platform_fix':
        return (
          <g>
            <polygon points="10,20 50,14 54,18 54,48 14,54 10,50" fill="#7C2D12" />
            <rect
              x="10"
              y="16"
              width="40"
              height="34"
              rx="4"
              fill={inverted ? '#FFFFFF' : `url(#orangeGrad-${uid})`}
              stroke="#FED7AA"
              strokeWidth="1"
            />
            <path
              d="M22 26 L16 33 L22 40 M38 26 L44 33 L38 40 M32 23 L28 43"
              fill="none"
              stroke={inverted ? '#EA580C' : '#FFFFFF'}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'sor_router':
        return (
          <g>
            <polygon points="12,38 32,49 52,38 52,46 32,57 12,46" fill="#0F172A" />
            <polygon
              points="12,38 32,27 52,38 32,49"
              fill={inverted ? '#FFFFFF' : `url(#navyGrad-${uid})`}
              stroke="#7DD3FC"
              strokeWidth="1"
            />
            <path
              d="M18 24 H30 L42 16 M30 24 L42 24 M30 24 L42 32"
              fill="none"
              stroke={inverted ? '#FFFFFF' : '#F97316'}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="18" cy="24" r="3.5" fill="#FACC15" />
            <circle cx="44" cy="16" r="3" fill="#38BDF8" />
            <circle cx="44" cy="24" r="3" fill="#38BDF8" />
            <circle cx="44" cy="32" r="3" fill="#38BDF8" />
          </g>
        );

      case 'clob':
        return (
          <g>
            <polygon points="10,44 32,54 54,44 54,50 32,60 10,50" fill="#065F46" />
            <polygon points="10,44 32,34 54,44 32,54" fill="#10B981" stroke="#A7F3D0" strokeWidth="0.8" />
            <polygon points="10,32 32,42 54,32 54,38 32,48 10,38" fill="#1E3A8A" />
            <polygon points="10,32 32,22 54,32 32,42" fill="#3B82F6" stroke="#BFDBFE" strokeWidth="0.8" />
            <polygon points="10,20 32,30 54,20 54,26 32,36 10,26" fill="#9A3412" />
            <polygon points="10,20 32,10 54,20 32,30" fill="#F97316" stroke="#FED7AA" strokeWidth="0.8" />
          </g>
        );

      case 'matching_engine':
        return (
          <g>
            <polygon points="12,38 32,49 52,38 52,47 32,58 12,47" fill="#7C2D12" />
            <polygon points="12,38 32,27 52,38 32,49" fill={inverted ? '#FFFFFF' : '#F97316'} stroke="#FFEDD5" strokeWidth="1" />
            <polygon points="18,28 32,20 46,28 46,35 32,43 18,35" fill="#0F172A" />
            <polygon points="18,28 32,20 46,28 32,36" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="0.9" />
            <line x1="22" y1="45" x2="22" y2="54" stroke="#FDBA74" strokeWidth="2" />
            <line x1="32" y1="50" x2="32" y2="60" stroke="#FDBA74" strokeWidth="2" />
            <line x1="42" y1="45" x2="42" y2="54" stroke="#FDBA74" strokeWidth="2" />
          </g>
        );

      case 'central_bank':
      case 'gov_treasury':
        return (
          <g>
            <polygon points="10,24 32,11 54,24 32,27" fill="#334155" />
            <polygon points="12,23 32,12 52,23" fill={inverted ? '#FFFFFF' : `url(#navyGrad-${uid})`} stroke="#CBD5E1" strokeWidth="0.8" />
            <rect x="16" y="25" width="6" height="22" rx="1" fill={inverted ? '#E2E8F0' : '#475569'} />
            <rect x="29" y="25" width="6" height="22" rx="1" fill={inverted ? '#E2E8F0' : '#475569'} />
            <rect x="42" y="25" width="6" height="22" rx="1" fill={inverted ? '#E2E8F0' : '#475569'} />
            <polygon points="10,47 54,47 57,53 13,53" fill="#0F172A" />
            <rect x="10" y="45" width="44" height="5" rx="1" fill={kind === 'gov_treasury' ? '#EA580C' : '#F59E0B'} />
          </g>
        );

      case 'hft':
      case 'quant_fund':
      case 'algo_firm':
      case 'arbitrage_firm':
        return (
          <g>
            <polygon points="16,16 46,12 50,16 50,52 20,56 16,52" fill="#0F172A" />
            <rect
              x="16"
              y="14"
              width="30"
              height="38"
              rx="3"
              fill={inverted ? '#FFFFFF' : `url(#orangeGrad-${uid})`}
              stroke="#FED7AA"
              strokeWidth="0.9"
            />
            <line x1="21" y1="23" x2="41" y2="23" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="21" y1="31" x2="41" y2="31" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2.5" strokeLinecap="round" />
            <line x1="21" y1="39" x2="35" y2="39" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M44 10 L54 22 L46 22 L52 34" fill="none" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'swf':
      case 'endowment':
      case 'pension_fund':
      case 'insurance':
      case 'mutual_fund':
      case 'private_equity':
        return (
          <g>
            <polygon points="32,12 52,23 52,45 32,56 12,45 12,23" fill="#0F172A" />
            <polygon points="32,12 52,23 32,34 12,23" fill={kind === 'swf' ? '#F59E0B' : kind === 'private_equity' ? '#EA580C' : '#3B82F6'} stroke="#E2E8F0" strokeWidth="0.8" />
            <polygon points="12,23 32,34 32,56 12,45" fill={kind === 'swf' ? '#D97706' : kind === 'private_equity' ? '#C2410C' : '#1D4ED8'} />
            <polygon points="52,23 32,34 32,56 52,45" fill={kind === 'swf' ? '#B45309' : kind === 'private_equity' ? '#9A3412' : '#1E3A8A'} />
            <circle cx="32" cy="34" r="5.5" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.2" />
          </g>
        );

      case 'trading_desk':
      case 'portfolio_manager':
        return (
          <g>
            <rect x="10" y="16" width="44" height="30" rx="3" fill="#0F172A" />
            <rect x="8" y="14" width="44" height="30" rx="3" fill={inverted ? '#FFFFFF' : `url(#navyGrad-${uid})`} stroke="#93C5FD" strokeWidth="1.2" />
            <rect x="12" y="19" width="17" height="10" rx="1.5" fill="#10B981" />
            <rect x="31" y="19" width="17" height="10" rx="1.5" fill="#EA580C" />
            <rect x="12" y="32" width="36" height="7" rx="1.5" fill={inverted ? '#CBD5E1' : '#334155'} />
            <rect x="20" y="45" width="20" height="4" rx="2" fill="#475569" />
          </g>
        );

      case 'csd':
      case 'trade_repository':
      case 'fund_admin':
        return (
          <g>
            <ellipse cx="32" cy="48" rx="20" ry="7" fill="#0F172A" />
            <rect x="12" y="20" width="40" height="28" fill={inverted ? '#E2E8F0' : `url(#navyGrad-${uid})`} />
            <ellipse cx="32" cy="20" rx="20" ry="7" fill={inverted ? '#FFFFFF' : '#38BDF8'} stroke="#BAE6FD" strokeWidth="1" />
            <ellipse cx="32" cy="33" rx="20" ry="6" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
          </g>
        );

      case 'settlement_bank':
      case 'correspondent':
        return (
          <g>
            <rect x="10" y="18" width="44" height="32" rx="4" fill="#0F172A" />
            <rect x="8" y="15" width="44" height="32" rx="4" fill={inverted ? '#FFFFFF' : `url(#tealGrad-${uid})`} stroke="#A7F3D0" strokeWidth="1" />
            <path d="M16 26 H44 L39 21 M44 37 H16 L21 42" fill="none" stroke={inverted ? '#065F46' : '#FFFFFF'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'commodity_house':
      case 'futures_exchange':
        return (
          <g>
            <polygon points="32,12 52,22 52,44 32,54 12,44 12,22" fill="#78350F" />
            <polygon points="32,12 52,22 32,32 12,22" fill={`url(#goldGrad-${uid})`} stroke="#FEF3C7" strokeWidth="0.9" />
            <polygon points="12,22 32,32 32,54 12,44" fill="#D97706" />
            <polygon points="52,22 32,32 32,54 52,44" fill="#B45309" />
          </g>
        );

      case 'retail_trader':
        return (
          <g>
            <rect x="13" y="16" width="40" height="28" rx="3" fill="#7C2D12" />
            <rect
              x="10"
              y="13"
              width="40"
              height="28"
              rx="3"
              fill={inverted ? '#FFFFFF' : '#0F172A'}
              stroke="#EA580C"
              strokeWidth="1.6"
            />
            <polyline
              points="15,33 22,26 28,30 35,20 44,24"
              fill="none"
              stroke="#F97316"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="26" y="42" width="8" height="7" fill="#475569" />
            <rect x="19" y="49" width="22" height="4" rx="2" fill="#334155" />
          </g>
        );

      case 'broker_bilateral':
      case 'introducing_broker':
      case 'executing_broker':
      case 'broker_dealer':
      case 'retail_aggregator':
      case 'interdealer_broker':
        return (
          <g>
            <polygon points="10,40 32,52 54,40 54,47 32,59 10,47" fill="#7C2D12" />
            <polygon
              points="10,40 32,28 54,40 32,52"
              fill={inverted ? '#FFFFFF' : `url(#orangeGrad-${uid})`}
              stroke="#FED7AA"
              strokeWidth="0.9"
            />
            <path d="M21 26 L43 26 L38 21 M43 34 L21 34 L26 39" fill="none" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'liquidity_provider':
      case 'nonbank_lp':
      case 'market_maker':
      case 'prime_broker':
      case 'prime_of_prime':
      case 'dealer':
      case 'fx_venue':
        return (
          <g>
            <polygon points="32,12 52,22 32,32 12,22" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="0.8" />
            <polygon points="12,22 32,32 32,54 12,44" fill="#0369A1" />
            <polygon points="52,22 32,32 32,54 52,44" fill="#0C4A6E" />
            <circle cx="32" cy="22" r="4" fill="#FFFFFF" />
          </g>
        );

      case 'bbook_desk':
        return (
          <g>
            <rect x="12" y="16" width="42" height="34" rx="4" fill="#7C2D12" />
            <rect x="9" y="13" width="42" height="34" rx="4" fill={inverted ? '#FFFFFF' : `url(#orangeGrad-${uid})`} stroke="#FED7AA" strokeWidth="1" />
            <circle cx="23" cy="30" r="5" fill={inverted ? '#EA580C' : '#FFF7ED'} />
            <circle cx="37" cy="30" r="5" fill={inverted ? '#1E3A5F' : '#0F172A'} />
            <path d="M27 27 L33 33 M33 27 L27 33" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );

      case 'dark_pool':
        return (
          <g>
            <polygon points="32,12 52,23 52,45 32,56 12,45 12,23" fill="#020617" />
            <polygon points="32,12 52,23 32,34 12,23" fill="#334155" stroke="#94A3B8" strokeWidth="0.9" />
            <polygon points="12,23 32,34 32,56 12,45" fill="#1E293B" />
            <polygon points="52,23 32,34 32,56 52,45" fill="#0F172A" />
            <circle cx="32" cy="34" r="6" fill="#020617" stroke="#38BDF8" strokeWidth="1.5" />
          </g>
        );

      case 'fpga_gateway':
        return (
          <g>
            <rect x="13" y="15" width="40" height="40" rx="4" fill="#0F172A" />
            <rect x="10" y="12" width="40" height="40" rx="4" fill={inverted ? '#FFFFFF' : `url(#navyGrad-${uid})`} stroke="#38BDF8" strokeWidth="1.2" />
            <rect x="19" y="21" width="22" height="22" rx="2" fill="#F97316" stroke="#FFEDD5" strokeWidth="0.9" />
            <line x1="6" y1="22" x2="10" y2="22" stroke="#38BDF8" strokeWidth="2" />
            <line x1="6" y1="32" x2="10" y2="32" stroke="#38BDF8" strokeWidth="2" />
            <line x1="6" y1="42" x2="10" y2="42" stroke="#38BDF8" strokeWidth="2" />
            <line x1="50" y1="22" x2="54" y2="22" stroke="#38BDF8" strokeWidth="2" />
            <line x1="50" y1="32" x2="54" y2="32" stroke="#38BDF8" strokeWidth="2" />
            <line x1="50" y1="42" x2="54" y2="42" stroke="#38BDF8" strokeWidth="2" />
          </g>
        );

      case 'market_data':
        return (
          <g>
            <circle cx="32" cy="34" r="20" fill="#0F172A" />
            <circle cx="30" cy="32" r="20" fill={inverted ? '#FFFFFF' : `url(#blueGrad-${uid})`} stroke="#BAE6FD" strokeWidth="1.2" />
            <path d="M22 39 A11 11 0 0 1 38 39" fill="none" stroke={inverted ? '#0284C7' : '#FFFFFF'} strokeWidth="2.4" strokeLinecap="round" />
            <path d="M17 34 A17 17 0 0 1 43 34" fill="none" stroke={inverted ? '#EA580C' : '#FDBA74'} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="30" cy="38" r="3.5" fill={inverted ? '#1E3A5F' : '#FACC15'} />
          </g>
        );

      case 'margin_vault':
        return (
          <g>
            <rect x="12" y="16" width="42" height="36" rx="5" fill="#064E3B" />
            <rect x="9" y="13" width="42" height="36" rx="5" fill={inverted ? '#FFFFFF' : `url(#tealGrad-${uid})`} stroke="#A7F3D0" strokeWidth="1.2" />
            <circle cx="30" cy="31" r="9" fill={inverted ? '#059669' : '#0F172A'} stroke="#FEF3C7" strokeWidth="1.5" />
            <circle cx="30" cy="31" r="3" fill="#FACC15" />
          </g>
        );

      default:
        return (
          <g>
            <polygon points="18,16 34,10 50,16 50,52 34,58 18,52" fill="#0F172A" />
            <polygon points="16,15 32,9 32,55 16,49" fill={inverted ? '#FFFFFF' : `url(#orangeGrad-${uid})`} stroke="#FED7AA" strokeWidth="0.7" />
            <polygon points="32,9 48,15 48,49 32,55" fill={inverted ? '#E2E8F0' : '#C2410C'} />
            <line x1="21" y1="22" x2="27" y2="20" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2" />
            <line x1="21" y1="30" x2="27" y2="28" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2" />
            <line x1="21" y1="38" x2="27" y2="36" stroke={inverted ? '#EA580C' : '#FFF7ED'} strokeWidth="2" />
          </g>
        );
    }
  };

  return (
    <div
      className={`logo-3d-stage inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 64 72"
        width={size}
        height={size}
        className="logo-3d-emblem overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`orangeGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="55%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
          <linearGradient id={`navyGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="55%" stopColor="#1E3A5F" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`blueGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="60%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>
          <linearGradient id={`redGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id={`goldGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#A16207" />
          </linearGradient>
          <linearGradient id={`tealGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#059669" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
        </defs>
        {renderGlyph()}
      </svg>
    </div>
  );
};
