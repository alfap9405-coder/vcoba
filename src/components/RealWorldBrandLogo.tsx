import React from 'react';

interface RealWorldBrandLogoProps {
  brandKey: string;
  size?: number;
  className?: string;
}

/**
 * Verified authentic logos extracted directly from official external sources
 * (Wikimedia Commons / Wikidata P154 / official domains) and user-provided assets.
 */
export const BRAND_LOGO_MAP: Record<string, string> = {
  abnamro: '/logos/abnamro.svg',
  allianz: '/logos/allianz.svg',
  apollo: '/logos/apollo.svg',
  apple: '/logos/apple.svg',
  arista: '/logos/arista.svg',
  aspect: '/logos/aspect.png',
  axa: '/logos/axa.svg',
  bappebti: '/logos/bappebti.png',
  barclays: '/logos/barclays.svg',
  bca: '/logos/bca.svg',
  beacukai: '/logos/beacukai.svg',
  bezos: '/logos/bezos.png',
  bgc: '/logos/bgc.png',
  bi: '/logos/bi.png',
  bis: '/logos/bis.png',
  blackrock: '/logos/blackrock.png',
  blackstone: '/logos/blackstone.svg',
  bloomberg: '/logos/bloomberg.svg',
  bnpparibas: '/logos/bnpparibas.svg',
  bnymellon: '/logos/bnymellon.svg',
  bofa: '/logos/bofa.svg',
  bpjstk: '/logos/bpjstk.svg',
  bridgewater: '/logos/bridgewater.png',
  calpers: '/logos/calpers.svg',
  cascade: '/logos/cascade.png',
  cboe: '/logos/cboe.svg',
  cftc: '/logos/cftc.svg',
  citadel: '/logos/citadel.svg',
  citi: '/logos/citi.svg',
  cloudflare: '/logos/cloudflare.svg',
  cls: '/logos/cls.png',
  cme: '/logos/cme.svg',
  ctrader: '/logos/ctrader.png',
  deshaw: '/logos/deshaw.svg',
  deutschebank: '/logos/deutschebank.svg',
  drw: '/logos/drw.png',
  dtcc: '/logos/dtcc.svg',
  dupoin: '/logos/dupoin.png',
  easymarkets: '/logos/easymarkets.svg',
  ecb: '/logos/ecb.svg',
  equinix: '/logos/equinix.svg',
  eurex: '/logos/eurex.png',
  euroclear: '/logos/euroclear.jpg',
  euronext: '/logos/euronext.svg',
  fed: '/logos/fed.svg',
  fidelity: '/logos/fidelity.svg',
  flowtraders: '/logos/flowtraders.png',
  gic: '/logos/gic.svg',
  glencore: '/logos/glencore.svg',
  goldman: '/logos/goldman.svg',
  gpif: '/logos/gpif.svg',
  harvard: '/logos/harvard.svg',
  hrt: '/logos/hrt.png',
  hsbc: '/logos/hsbc.svg',
  ibkr: '/logos/ibkr.svg',
  icdx: '/logos/icdx.png',
  ice: '/logos/ice.svg',
  ich: '/logos/ich.png',
  idx: '/logos/idx.png',
  imf: '/logos/imf.svg',
  ina: '/logos/ina.svg',
  janestreet: '/logos/janestreet.svg',
  jpmorgan: '/logos/jpmorgan.png',
  jump: '/logos/jump.svg',
  kemendag: '/logos/kemendag.svg',
  kkr: '/logos/kkr.png',
  lch: '/logos/lch.svg',
  lmax: '/logos/lmax.png',
  lpdp: '/logos/lpdp.png',
  lseg: '/logos/lseg.png',
  manahl: '/logos/manahl.svg',
  mandiri: '/logos/mandiri.svg',
  mansek: '/logos/mansek.svg',
  marketaxess: '/logos/marketaxess.svg',
  mifx: '/logos/mifx.png',
  millennium: '/logos/millennium.png',
  morganstanley: '/logos/morganstanley.svg',
  mt5: '/logos/mt5.png',
  nasdaq: '/logos/nasdaq.svg',
  nbim: '/logos/nbim.svg',
  nyse: '/logos/nyse.svg',
  ojk: '/logos/ojk.png',
  onezero: '/logos/onezero.png',
  optiver: '/logos/optiver.svg',
  pepperstone: '/logos/pepperstone.svg',
  pertamina: '/logos/pertamina.svg',
  pimco: '/logos/pimco.svg',
  plus500: '/logos/plus500.svg',
  primexm: '/logos/primexm.png',
  prudential: '/logos/prudential.svg',
  renaissance: '/logos/renaissance.svg',
  schroders: '/logos/schroders.svg',
  schwab: '/logos/schwab.svg',
  sec: '/logos/sec.svg',
  sig: '/logos/sig.png',
  stanchart: '/logos/stanchart.svg',
  statestreet: '/logos/statestreet.svg',
  stockbit: '/logos/stockbit.jpg',
  swift: '/logos/swift.svg',
  telkom: '/logos/telkom.png',
  tower: '/logos/tower.png',
  toyota: '/logos/toyota.svg',
  tpicap: '/logos/tpicap.svg',
  tradeweb: '/logos/tradeweb.jpg',
  tradingview: '/logos/tradingview.png',
  trafigura: '/logos/trafigura.svg',
  twosigma: '/logos/twosigma.svg',
  ubs: '/logos/ubs.png',
  unilever: '/logos/unilever.svg',
  valbury: '/logos/valbury.png',
  vanguard: '/logos/vanguard.svg',
  virtu: '/logos/virtu.svg',
  visa: '/logos/visa.svg',
  vitol: '/logos/vitol.svg',
  winton: '/logos/winton.svg',
  worldbank: '/logos/worldbank.svg',
  xtx: '/logos/xtx.png',
  yale: '/logos/yale.svg',
};

/**
 * Logos whose official artwork is solid black background or pure white-on-transparent
 * so they remain crisp inside a dark contrast badge.
 */
const DARK_SURFACE_KEYS = new Set(['blackrock', 'onezero', 'winton']);

export const RealWorldBrandLogo: React.FC<RealWorldBrandLogoProps> = ({
  brandKey,
  size = 36,
  className = '',
}) => {
  const src = BRAND_LOGO_MAP[brandKey];
  const isDarkSurface = DARK_SURFACE_KEYS.has(brandKey);
  const width = Math.round(size * 1.45);

  return (
    <div
      className={`logo-3d-stage inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width, height: size }}
    >
      <div
        className={`logo-3d-emblem w-full h-full rounded-lg flex items-center justify-center overflow-hidden border ${
          isDarkSurface
            ? 'bg-black border-slate-800 shadow-[0_3px_0_#020617,0_4px_10px_rgba(15,23,42,0.22)]'
            : 'bg-white border-slate-200 shadow-[0_3px_0_#cbd5e1,0_4px_10px_rgba(15,23,42,0.10)]'
        }`}
        style={{ padding: brandKey === 'blackrock' ? '2px' : '4px' }}
      >
        {src ? (
          <img
            src={src}
            alt={brandKey}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain select-none pointer-events-none"
          />
        ) : (
          <span className="text-[10px] font-bold text-slate-700 uppercase">
            {brandKey.slice(0, 3)}
          </span>
        )}
      </div>
    </div>
  );
};
