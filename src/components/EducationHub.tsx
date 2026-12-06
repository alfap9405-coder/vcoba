import React, { useMemo, useState } from 'react';
import { ArrowRight, Cpu, Globe2, Scale, Search } from 'lucide-react';
import { INSTITUTION_CATEGORY_LABELS, NETWORK_NODES } from '../data/marketNetworkData';
import { NetworkNode } from '../types/trading';
import { Authentic3DLogo } from './Authentic3DLogo';
import { RealWorldBrandLogo } from './RealWorldBrandLogo';

interface EducationHubProps {
  onSelectNodeAndFocus: (node: NetworkNode) => void;
}

export const EducationHub: React.FC<EducationHubProps> = ({ onSelectNodeAndFocus }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const institutionalNodes = useMemo(
    () =>
      NETWORK_NODES.filter(
        (n) =>
          n.numberIndex !== undefined ||
          n.category === 'sovereign_regulator' ||
          n.category === 'institution_buyside' ||
          n.category === 'institution_corporate' ||
          n.category === 'institution_hft_mm' ||
          n.category === 'trading_desk' ||
          n.category === 'institution_intermediary' ||
          n.category === 'trading_platform' ||
          n.category === 'exchange_venue' ||
          n.category === 'post_trade_clearing' ||
          n.category === 'post_trade_banking' ||
          n.category === 'post_trade_oversight'
      ).sort((a, b) => {
        if (a.numberIndex !== undefined && b.numberIndex !== undefined) {
          return a.numberIndex - b.numberIndex;
        }
        if (a.numberIndex !== undefined) return -1;
        if (b.numberIndex !== undefined) return 1;
        return a.code.localeCompare(b.code);
      }),
    []
  );

  const filteredInstitutions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return institutionalNodes.filter((n) => {
      const catOk = categoryFilter === 'all' || n.category === categoryFilter;
      const queryOk =
        q === '' ||
        n.title.toLowerCase().includes(q) ||
        n.shortLabel.toLowerCase().includes(q) ||
        n.code.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.mainFunctions.some((fn) => fn.toLowerCase().includes(q)) ||
        n.realWorldExamples.some(
          (ex) =>
            ex.name.toLowerCase().includes(q) ||
            ex.roleNote.toLowerCase().includes(q)
        );
      return catOk && queryOk;
    });
  }, [institutionalNodes, categoryFilter, searchQuery]);

  const platformAndRoutingNodes = useMemo(
    () =>
      NETWORK_NODES.filter(
        (n) => n.category === 'trading_platform' || n.category === 'routing_infra'
      ),
    []
  );

  const dataCenters = useMemo(
    () => NETWORK_NODES.filter((n) => n.category === 'datacenter'),
    []
  );

  const centralCoreAndVenue = useMemo(
    () =>
      NETWORK_NODES.filter(
        (n) =>
          n.category === 'core_clob' ||
          n.category === 'core_matching' ||
          n.category === 'post_trade_clearing' ||
          n.category === 'exchange_venue' ||
          n.id === 'middle_office_affirmation' ||
          n.id === 'central_bank_rtgs'
      ),
    []
  );

  const bilateralNodes = useMemo(
    () =>
      NETWORK_NODES.filter(
        (n) =>
          n.id === 'retail_trader' ||
          n.id === 'broker_bilateral' ||
          n.id === 'bbook_dealing_desk' ||
          n.id === 'prime_of_prime' ||
          n.id === 'liquidity_provider' ||
          n.id === 'systematic_internaliser'
      ),
    []
  );

  return (
    <div className="space-y-12">
      {/* 1. Bilateral vs Multilateral Educational Comparison */}
      <section id="bilateral-vs-multilateral" className="space-y-5">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-orange-700 mb-1">
            Modul 01 · Fondasi Struktur Pasar
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            Memahami Perbedaan Trading Bilateral (OTC) dan Multilateral (Bursa CLOB)
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            Sebelum menekan tombol Buy atau Sell di aplikasi trading, setiap pemula wajib memahami ke mana order mereka dikirim: apakah berhenti di meja pialang secara bilateral, atau masuk ke buku antrean terbuka (CLOB) bersama puluhan institusi global.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bilateral Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono text-orange-700 font-semibold">
                  Jalur 1 · Over-The-Counter (OTC)
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  Mekanisme Bilateral (Individu → Broker → LP)
                </h3>
              </div>
              <Authentic3DLogo kind="broker_bilateral" size={48} />
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Transaksi terjadi secara <strong>1-lawan-1</strong> antara nasabah dengan pialang (atau antara pialang dengan Liquidity Provider). Tidak ada buku order publik yang dilihat seluruh pasar.
            </p>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm">
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-orange-600">01.</span>
                <div>
                  <strong className="text-slate-900">Individu &amp; Platform Ritel:</strong> Trader mengirim order lewat aplikasi MT4/MT5, TradingView, atau cTrader ke server pialang.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-orange-600">02.</span>
                <div>
                  <strong className="text-slate-900">Broker (B-Book vs A-Book):</strong> Pada skema <em>B-Book</em> (contoh: <strong>Plus500</strong>, <strong>easyMarkets</strong>), broker menjadi lawan transaksi langsung. Pada skema <em>A-Book (STP)</em> (contoh: <strong>Dupoin Indonesia</strong>, <strong>MIFX</strong>), order diteruskan ke Liquidity Provider &amp; bursa.
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    <div className="rounded-xl border border-orange-200/80 bg-orange-50/50 p-2.5 space-y-1.5">
                      <div className="text-[11px] font-bold text-orange-800">Contoh Broker B-Book</div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                          <RealWorldBrandLogo brandKey="plus500" size={20} />
                          <span>Plus500</span>
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                          <RealWorldBrandLogo brandKey="easymarkets" size={20} />
                          <span>easyMarkets</span>
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#1E3A5F]">Contoh Broker A-Book (STP)</div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                          <RealWorldBrandLogo brandKey="dupoin" size={20} />
                          <span>Dupoin Indonesia</span>
                        </span>
                        <span className="text-slate-300" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                          <RealWorldBrandLogo brandKey="mifx" size={20} />
                          <span>MIFX</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-orange-600">03.</span>
                <div>
                  <strong className="text-slate-900">Liquidity Provider (LP) &amp; SI:</strong> Bank Tier-1 atau Non-Bank LP memberi kuotasi Bid/Ask tertutup lalu melakukan hedging sisa risiko bersihnya ke FX ECN &amp; Data Center LD4/NY4.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-orange-600">04.</span>
                <div>
                  <strong className="text-slate-900">Post-Trade OTC (Tidak Terputus di LP):</strong> Transaksi A-Book lanjut ke <em>Give-Up / Novation (OSTTRA)</em> → <em>CLS PvP / Settlement Bank</em> → <em>RTGS</em>, sedangkan B-Book &amp; SI wajib melapor ke <em>Trade Repository / Regulator (SPA)</em>.
                </div>
              </div>
            </div>
          </div>

          {/* Multilateral Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono text-[#1E3A5F] font-semibold">
                  Jalur 2 · Centralized Exchange
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  Mekanisme Multilateral (Platform → Co-Lo → CLOB → Kliring)
                </h3>
              </div>
              <Authentic3DLogo kind="clob" size={48} />
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Seluruh pelaku pasar — dari 20 jenis institusi hingga Retail Aggregator — terhubung melalui platform perdagangan (OMS, ECN, atau Binary/FIX API) menuju <strong>satu pusat utama CLOB &amp; Matching Engine</strong> yang transparan.
            </p>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm">
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-[#1E3A5F]">01.</span>
                <div>
                  <strong className="text-slate-900">Platform &amp; Jalur Langsung Co-Lo:</strong> Institusi Buy-Side memakai OMS &amp; SOR, sedangkan HFT &amp; Market Maker menembak langsung via FIX/Binary API ke Equinix LD4/NY4, Interxion, atau Aurora.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-[#1E3A5F]">02.</span>
                <div>
                  <strong className="text-slate-900">CLOB &amp; Matching Engine:</strong> Semua antrean Bid/Ask bertemu di CLOB lalu dicocokkan oleh Matching Engine dengan aturan adil <em>Price-Time Priority</em>.
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="font-mono font-bold text-[#1E3A5F]">03.</span>
                <div>
                  <strong className="text-slate-900">Bursa &amp; Lembaga Kliring (CCP):</strong> Setelah cocok di bursa (ICDX / CME / Nasdaq), Lembaga Kliring (ICH / Clearing House) melakukan novasi dan penyelesaian akhir.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Bilateral Actors with Functions & 3 Real Logos Each */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
          {bilateralNodes.map((bNode) => (
            <button
              key={bNode.id}
              type="button"
              onClick={() => onSelectNodeAndFocus(bNode)}
              className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <Authentic3DLogo kind={bNode.logoKind} size={42} />
                  <span className="font-mono text-xs text-slate-400">{bNode.code} · {bNode.latencyLabel}</span>
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 group-hover:text-orange-700 transition-colors">
                    {bNode.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{bNode.summary}</p>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-900 mb-1.5">Fungsi Utama</div>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {bNode.mainFunctions.map((fn, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="font-mono text-orange-600 font-semibold">•</span>
                        <span>{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-900 mb-2">
                    {bNode.realWorldExamples.length} Contoh Nyata
                  </div>
                  <div
                    className={`grid gap-2 ${
                      bNode.realWorldExamples.length === 2 || bNode.realWorldExamples.length === 4
                        ? 'grid-cols-2'
                        : 'grid-cols-3'
                    }`}
                  >
                    {bNode.realWorldExamples.map((ex) => (
                      <div key={ex.name} className="flex flex-col items-center text-center gap-1 p-1.5 rounded-lg bg-slate-50 border border-slate-100">
                        <RealWorldBrandLogo brandKey={ex.brandKey} size={28} />
                        <span className="text-[11px] font-semibold text-slate-800 leading-tight line-clamp-2">
                          {ex.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-orange-700">
                <span>Buka Detail Lengkap</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>

        {/* Expanded Trading Platforms & Smart Order Routing Layer */}
        <div id="platform-perdagangan" className="pt-4 space-y-4">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-orange-700 mb-1">
              Lapisan Platform Perdagangan &amp; Routing Eksekusi
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 text-balance">
              Dari Terminal Trading hingga Smart Order Router &amp; Jalur Langsung Co-Location
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Setiap kelompok pelaku pasar memakai platform berbeda sebelum order mencapai Data Center dan Pusat Utama CLOB.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {platformAndRoutingNodes.map((pNode) => (
              <button
                key={pNode.id}
                type="button"
                onClick={() => onSelectNodeAndFocus(pNode)}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <Authentic3DLogo kind={pNode.logoKind} size={42} />
                    <span className="font-mono text-xs text-slate-400">
                      {pNode.code} · {pNode.latencyLabel}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-orange-700 transition-colors">
                      {pNode.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{pNode.summary}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-900 mb-1.5">Fungsi Utama</div>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {pNode.mainFunctions.slice(0, 2).map((fn, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="font-mono text-orange-600 font-semibold">•</span>
                          <span>{fn}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-900 mb-2">3 Contoh Nyata</div>
                    <div className="grid grid-cols-3 gap-2">
                      {pNode.realWorldExamples.map((ex) => (
                        <div
                          key={ex.name}
                          className="flex flex-col items-center text-center gap-1 p-1.5 rounded-lg bg-slate-50 border border-slate-100"
                        >
                          <RealWorldBrandLogo brandKey={ex.brandKey} size={28} />
                          <span className="text-[11px] font-semibold text-slate-800 leading-tight line-clamp-2">
                            {ex.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-orange-700">
                  <span>Pelajari Alur Platform</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Directory of All 20 Institutional Participants */}
      <section id="direktori-institusi" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-orange-700 mb-1">
              Modul 02 · Ensiklopedia Pelaku Pasar
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              Penjelasan, Fungsi &amp; 3 Contoh Nyata Seluruh Ekosistem ({institutionalNodes.length} Entitas)
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Setiap pelaku pasar, trading desk, platform, bursa, dan lembaga pasca-transaksi dilengkapi fungsi utama beserta 3 contoh perusahaan/bank nyata dan logo aslinya.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari (mis. BlackRock, Dark Pool, FPGA, CCP)..."
              aria-label="Cari dari seluruh entitas pelaku pasar"
              className="w-full h-10 pl-10 pr-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
          {Object.entries(INSTITUTION_CATEGORY_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategoryFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {filteredInstitutions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Tidak ada institusi yang cocok dengan pencarian "{searchQuery}".
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredInstitutions.map((inst) => (
              <button
                key={inst.id}
                type="button"
                onClick={() => onSelectNodeAndFocus(inst)}
                className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Authentic3DLogo kind={inst.logoKind} size={46} />
                      <div className="min-w-0">
                        <div className="font-mono tabular-nums text-xs text-slate-500">
                          {inst.numberIndex !== undefined
                            ? String(inst.numberIndex).padStart(2, '0')
                            : inst.code}{' '}
                          · Latensi {inst.latencyLabel}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-orange-700 transition-colors leading-snug">
                          {inst.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {inst.summary}
                  </p>

                  {/* Functions List */}
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-900 mb-1.5">
                      Fungsi Utama
                    </div>
                    <ul className="space-y-1.5">
                      {inst.mainFunctions.map((fn, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                          <span className="font-mono font-bold text-orange-600 shrink-0">
                            {idx + 1}.
                          </span>
                          <span>{fn}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 3 Real World Examples with Authentic Logos */}
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-900 mb-2">
                      3 Contoh Nyata di Dunia &amp; Indonesia
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {inst.realWorldExamples.map((ex) => (
                        <div
                          key={ex.name}
                          className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200/80 bg-slate-50/70"
                        >
                          <RealWorldBrandLogo brandKey={ex.brandKey} size={32} />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {ex.name}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {ex.countryOrScope}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-orange-700">
                  <span>Pelajari Cara Kerja &amp; Simulasikan Order</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 3. CLOB, Matching Engine & 4 Global Data Centers */}
      <section id="datacenter-colocation" className="space-y-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-orange-700 mb-1">
            Modul 03 · Infrastruktur Kecepatan Cahaya
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
            {dataCenters.length} Data Center Co-Location Dunia &amp; Titik Temu CLOB
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            Institusi seperti Hedge Fund dan HFT menyewa ruang rak server tepat di samping mesin pencocokan bursa (co-location) agar sinyal fiber optik mencapai Central Limit Order Book dalam hitungan mikrodetik.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {dataCenters.map((dc) => (
            <button
              key={dc.id}
              type="button"
              onClick={() => onSelectNodeAndFocus(dc)}
              className="group text-left rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#1E3A5F] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <Authentic3DLogo kind={dc.logoKind} size={48} />
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{dc.title}</h3>
                      <p className="text-xs text-orange-700 font-medium">{dc.location}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-500 shrink-0">{dc.latencyLabel}</span>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{dc.summary}</p>

                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-900 mb-1.5">Fungsi Utama</div>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {dc.mainFunctions.map((fn, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono font-bold text-[#1E3A5F]">{i + 1}.</span>
                        <span>{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-900 mb-2">3 Contoh Nyata Ekosistem</div>
                  <div className="grid grid-cols-3 gap-2">
                    {dc.realWorldExamples.map((ex) => (
                      <div key={ex.name} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <RealWorldBrandLogo brandKey={ex.brandKey} size={28} />
                        <span className="text-[11px] font-semibold text-slate-800 leading-tight line-clamp-2">
                          {ex.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F]">
                <Globe2 className="w-3.5 h-3.5" />
                <span>Lihat Detail Data Center</span>
              </div>
            </button>
          ))}
        </div>

        {/* Central Core: CLOB + Matching Engine + Exchange & Clearing Strip */}
        <div
          id="pusat-transaksi"
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-orange-600" />
                Pusat Utama Pertemuan Transaksi: CLOB, Matching Engine, Bursa &amp; Kliring (CCP)
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Titik ujung seluruh aliran order multilateral: antrean CLOB → pencocokan Price-Time Priority → pencatatan di Bursa → penyelesaian akhir di Lembaga Kliring.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono shrink-0">
              <Scale className="w-4 h-4 text-[#1E3A5F]" />
              <span>Ujung Alur Transaksi</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {centralCoreAndVenue.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNodeAndFocus(item)}
                className="group text-left rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:bg-white hover:border-orange-400 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <Authentic3DLogo kind={item.logoKind} size={42} />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{item.latencyLabel}</div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                  <ul className="space-y-1 text-xs text-slate-700 pt-2 border-t border-slate-200/70">
                    {item.mainFunctions.slice(0, 2).map((fn, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="font-mono font-bold text-orange-600">•</span>
                        <span>{fn}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-200/70">
                  <div className="text-[11px] font-bold text-slate-800 mb-1.5">3 Contoh Nyata</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {item.realWorldExamples.map((ex) => (
                      <div
                        key={ex.name}
                        className="flex flex-col items-center text-center gap-1 p-1.5 rounded-lg bg-white border border-slate-200/80"
                      >
                        <RealWorldBrandLogo brandKey={ex.brandKey} size={24} />
                        <span className="text-[10px] font-semibold text-slate-800 leading-tight line-clamp-2">
                          {ex.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
