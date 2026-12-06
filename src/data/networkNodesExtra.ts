import { NetworkNode } from '../types/trading';

/**
 * 21 Node Mikrostruktur Tambahan untuk Memperdalam Alur Bilateral,
 * Strategi Buy-Side Spesialis, Dark Pool/RFQ, Gerbang FPGA/Microwave,
 * Market Data Broadcast, serta Manajemen Margin & Kliring Pembayaran.
 */
export const EXTRA_DETAILED_NODES: NetworkNode[] = [
  // ======================== TOP-LEFT BILATERAL OTC ========================
  {
    id: 'bbook_dealing_desk',
    code: 'BIL-BBOOK',
    title: 'B-Book Dealing Desk (Internalisasi Broker)',
    shortLabel: 'B-Book Dealing Desk',
    subtitle: 'Eksekusi internal 1-lawan-1 tanpa keluar ke LP/Bursa',
    category: 'bilateral_broker',
    rolePillar: 'liquidity_provider',
    flowScope: 'bilateral',
    logoKind: 'bbook_desk',
    visualStyle: 'filled_orange',
    x: 1176,
    y: 92,
    width: 212,
    height: 78,
    latencyLabel: '1–5 ms',
    summary:
      'Meja manajemen risiko internal di dalam Retail Broker yang menampung order mikro ritel tanpa melemparnya ke Liquidity Provider eksternal atau bursa. Broker bertindak sebagai pihak lawan transaksi langsung (principal counterparty).',
    mainFunctions: [
      'Menyerap dan menjaring (netting) order beli dan jual sesama nasabah ritel di dalam buku internal broker.',
      'Menyediakan kepastian eksekusi instan untuk lot sangat kecil (0.01 lot) yang terlalu mahal bila dikirim satu per satu ke Prime Broker.',
      'Mengelola eksposur bersih meja risiko; bila posisi menumpuk satu arah, broker melakukan lindung nilai ke jalur A-Book.',
    ],
    mechanismDetail:
      'Order dieksekusi secara bilateral di buku internal broker (tidak masuk CLOB bursa), namun tetap wajib dicatat/dilaporkan ke Trade Repository & Regulator (skema SPA/EMIR), sementara eksposur net berlebih di-hedge ke Prime-of-Prime/LP.',
    realWorldExamples: [
      {
        name: 'Plus500',
        countryOrScope: 'Global / UK (LSE)',
        roleNote: 'Broker CFD ritel model B-Book yang bertindak langsung sebagai counterparty di meja internal',
        brandKey: 'plus500',
      },
      {
        name: 'easyMarkets',
        countryOrScope: 'Global / Siprus',
        roleNote: 'Pialang market maker ritel dengan spread tetap dan eksekusi internal B-Book Dealing Desk',
        brandKey: 'easymarkets',
      },
    ],
    bilateralVsMultilateralNote:
      '100% Bilateral OTC: order tidak pernah masuk ke Central Limit Order Book (CLOB) bursa publik.',
    keyMetrics: [
      { label: 'Counterparty', value: 'Broker Sendiri' },
      { label: 'Lot Minimum', value: '0.01 Mikro Lot' },
    ],
  },
  {
    id: 'systematic_internaliser',
    code: 'OTC-SI',
    title: 'Systematic Internaliser (SI / Kolam OTC Bank)',
    shortLabel: 'Systematic Internaliser',
    subtitle: 'Internalisasi kuotasi bilateral skala institusional',
    category: 'bilateral_lp',
    rolePillar: 'liquidity_provider',
    flowScope: 'all',
    logoKind: 'nonbank_lp',
    visualStyle: 'outlined_navy',
    x: 1780,
    y: 186,
    width: 224,
    height: 84,
    latencyLabel: '0.3–2 ms',
    summary:
      'Status resmi di bawah regulasi MiFID II/global bagi bank investasi dan market maker elektronik besar yang secara teratur mencocokkan order klien dengan modal neraca sendiri di luar bursa (off-exchange bilateral), sekaligus menerbitkan kuotasi transparan.',
    mainFunctions: [
      'Memberikan eksekusi perbaikan harga (price improvement) di tengah spread bursa publik bagi order institusi dan agregator.',
      'Melindungi order besar dari pemburu sinyal HFT dengan tidak membocorkan niat order ke papan CLOB terbuka.',
      'Melaporkan seluruh transaksi off-exchange secara real-time ke Trade Repository & Approved Publication Arrangement.',
    ],
    mechanismDetail:
      'Menghubungkan Tier-1 LP dan Non-Bank LP dengan ECN/MTF dan Dark Pool agar sisa inventaris risiko tetap seimbang.',
    realWorldExamples: [
      {
        name: 'Citadel Securities SI',
        countryOrScope: 'Eropa / AS',
        roleNote: 'Systematic Internaliser saham & ETF terbesar untuk klien institusi Eropa',
        brandKey: 'citadel',
      },
      {
        name: 'Virtu Financial SI',
        countryOrScope: 'Global',
        roleNote: 'Internalisasi likuiditas ekuitas dan valas berbasis kuotasi bilateral otomatis',
        brandKey: 'virtu',
      },
      {
        name: 'JPMorgan SI Pool',
        countryOrScope: 'London / NY',
        roleNote: 'Kolam likuiditas bilateral bank investasi untuk manajer aset global',
        brandKey: 'jpmorgan',
      },
    ],
    bilateralVsMultilateralNote:
      'Bilateral institusional yang teregulasi ketat dan terintegrasi langsung dengan Smart Order Router (SOR) multilateral.',
    keyMetrics: [
      { label: 'Regulasi', value: 'MiFID II SI / SEC' },
      { label: 'Tipe Eksekusi', value: 'Principal Bilateral' },
    ],
  },

  // ======================== SAYAP BARAT: SPECIALIZED BUY-SIDE & CORPORATES ========================
  {
    id: 'fund_global_macro',
    code: 'FND-MAC',
    title: 'Global Macro & Currency Funds',
    shortLabel: 'Global Macro & FX Funds',
    subtitle: 'Posisi makro suku bunga, FX & komoditas global',
    category: 'institution_buyside',
    rolePillar: 'buy_sell_pressure',
    flowScope: 'multilateral',
    logoKind: 'hedge_fund',
    visualStyle: 'outlined_orange',
    x: 374,
    y: 1116,
    width: 234,
    height: 88,
    latencyLabel: '5–40 ms',
    summary:
      'Dana investasi spekulatif yang mengambil posisi berskala besar pada pasangan mata uang (Currency Funds), suku bunga bank sentral, obligasi negara, dan indeks saham global berdasarkan analisis ekonomi makro.',
    mainFunctions: [
      'Menterjemahkan perubahan suku bunga The Fed, ECB, atau Bank Indonesia menjadi transaksi FX Spot, Forward, dan Rates Swap.',
      'Mengeksekusi strategi FX Carry Trade dengan meminjam mata uang berbunga rendah untuk membeli mata uang berbunga tinggi.',
      'Menyuntikkan volume terarah yang mendorong penemuan harga baru saat rilis data inflasi dan PDB.',
    ],
    mechanismDetail:
      'Mengirim order blok ke FX Sales & Trading Desks, Prime Brokers, serta venue SEF & FX ECN menuju CLS Settlement.',
    realWorldExamples: [
      {
        name: 'Bridgewater Associates',
        countryOrScope: 'AS / Global',
        roleNote: 'Pelopor Global Macro & Currency Alpha terbesar di dunia',
        brandKey: 'bridgewater',
      },
      {
        name: 'Man AHL Macro/FX',
        countryOrScope: 'Inggris',
        roleNote: 'Dana sistematis tren makro di puluhan mata uang G10 & Emerging Market',
        brandKey: 'manahl',
      },
      {
        name: 'Aspect Capital',
        countryOrScope: 'London',
        roleNote: 'Pengelola dana mata uang dan kontrak berjangka makro terdiversifikasi',
        brandKey: 'aspect',
      },
    ],
    bilateralVsMultilateralNote:
      'Beroperasi di jalur multilateral (CME Futures, FX ECN) maupun bilateral RFQ dengan dealer antarbank.',
    keyMetrics: [
      { label: 'Instrumen', value: 'FX, Bonds, Rates' },
      { label: 'Horizon', value: 'Mingguan – Kuartalan' },
    ],
    canSimulateOrder: true,
    defaultRoutingTarget: 'multilateral',
  },
  {
    id: 'fund_long_short_rv',
    code: 'FND-LSRV',
    title: 'Long/Short Equity & Relative Value Funds',
    shortLabel: 'Long/Short & Rel. Value',
    subtitle: 'Beli saham murah, short mahal & arbitrase spread',
    category: 'institution_buyside',
    rolePillar: 'buy_sell_pressure',
    flowScope: 'multilateral',
    logoKind: 'hedge_fund',
    visualStyle: 'outlined_orange',
    x: 374,
    y: 1272,
    width: 234,
    height: 88,
    latencyLabel: '2–20 ms',
    summary:
      'Dana yang menggabungkan strategi beli-jual saham serentak (Long/Short Equity) untuk meminimalkan risiko pasar umum, serta strategi Relative Value yang memanfaatkan selisih harga kecil antar obligasi atau instrumen berpasangan.',
    mainFunctions: [
      'Meminjam saham dari Prime Brokerage & Securities Lending Desks untuk mengeksekusi penjualan kosong (short-selling).',
      'Menyelaraskan kurva imbal hasil obligasi pemerintah dan mempersempit ketidakwajaran spread spot vs futures.',
      'Menjaga eksposur pasar tetap netral (market-neutral) melalui rebalancing portofolio kontinu di OMS.',
    ],
    mechanismDetail:
      'Order dikirim lewat OMS & Prime Broker menuju Dark Pool atau Stock Exchange untuk meminimalkan dampak harga.',
    realWorldExamples: [
      {
        name: 'Millennium Management',
        countryOrScope: 'Global',
        roleNote: 'Platform multi-strategi Long/Short Equity & Relative Value global',
        brandKey: 'millennium',
      },
      {
        name: 'D.E. Shaw Group',
        countryOrScope: 'New York',
        roleNote: 'Manajer strategi ekuitas kuantitatif dan arbitrase surat utang global',
        brandKey: 'deshaw',
      },
      {
        name: 'Citadel Equities/RV',
        countryOrScope: 'Global',
        roleNote: 'Unit saham fundamental & Relative Value Fixed Income terkemuka',
        brandKey: 'citadel',
      },
    ],
    bilateralVsMultilateralNote:
      'Pembiayaan pinjam saham dilakukan bilateral di Prime Broker, sedangkan eksekusi order menuju bursa & Dark Pool.',
    keyMetrics: [
      { label: 'Gaya', value: 'Market Neutral / Spread' },
      { label: 'Fasilitas', value: 'Stock Loan & Margin' },
    ],
    canSimulateOrder: true,
    defaultRoutingTarget: 'multilateral',
  },
  {
    id: 'fund_credit_distressed',
    code: 'FND-CRED',
    title: 'Credit, Fixed Income & Distressed Debt Funds',
    shortLabel: 'Credit & Distressed Funds',
    subtitle: 'Obligasi korporasi, high-yield & restrukturisasi utang',
    category: 'institution_buyside',
    rolePillar: 'buy_sell_pressure',
    flowScope: 'multilateral',
    logoKind: 'insurance',
    visualStyle: 'outlined_orange',
    x: 374,
    y: 1428,
    width: 234,
    height: 88,
    latencyLabel: '100 ms – RFQ',
    summary:
      'Manajer dana spesialis surat utang yang menginvestasikan modal pada obligasi pemerintah, obligasi korporasi (Credit Funds), serta membeli utang perusahaan tertekan berdiskon besar (Distressed Debt) untuk direstrukturisasi.',
    mainFunctions: [
      'Menyediakan likuiditas pembeli di pasar obligasi sekunder ketika pemegang aset tradisional menjual obligasi tertekan.',
      'Meminta kuotasi serentak kepada 5–10 dealer bank via RFQ Electronic Bond Platform (Tradeweb/MarketAxess).',
      'Melindungi risiko gagal bayar dan suku bunga memakai Credit Default Swaps (CDS) di SEF.',
    ],
    mechanismDetail:
      'Mengirim Request-for-Quote lewat OMS ke Fixed Income Desks & RFQ Bond Platforms sebelum settlement DvP di CSD.',
    realWorldExamples: [
      {
        name: 'PIMCO Credit',
        countryOrScope: 'AS / Global',
        roleNote: 'Pengelola dana obligasi, kredit korporasi & hipotek acuan global',
        brandKey: 'pimco',
      },
      {
        name: 'Apollo Global Credit',
        countryOrScope: 'Global',
        roleNote: 'Pemimpin pasar private credit, high-yield & distressed debt dunia',
        brandKey: 'apollo',
      },
      {
        name: 'KKR Credit Strategies',
        countryOrScope: 'Global',
        roleNote: 'Investasi kredit korporasi & restrukturisasi modal lintas benua',
        brandKey: 'kkr',
      },
    ],
    bilateralVsMultilateralNote:
      'Pasar kredit tradisional mengandalkan RFQ multi-dealer (semi-bilateral) yang kini terhubung ke venue elektronik.',
    keyMetrics: [
      { label: 'Mekanisme', value: 'RFQ / All-to-All' },
      { label: 'Settlement', value: 'DvP T+1 / T+2' },
    ],
    canSimulateOrder: true,
    defaultRoutingTarget: 'multilateral',
  },
  {
    id: 'fund_event_vol',
    code: 'FND-EVOL',
    title: 'Event-Driven & Volatility Funds',
    shortLabel: 'Event & Volatility Funds',
    subtitle: 'Merger arbitrage, spin-off & perdagangan volatilitas VIX',
    category: 'institution_buyside',
    rolePillar: 'buy_sell_pressure',
    flowScope: 'multilateral',
    logoKind: 'options_exchange',
    visualStyle: 'outlined_orange',
    x: 374,
    y: 1584,
    width: 234,
    height: 88,
    latencyLabel: '5–30 ms',
    summary:
      'Dana spesialis katalis aksi korporasi (Event-Driven: merger, akuisisi, buyback, spin-off) dan Volatility Funds yang memperdagangkan indeks ketakutan pasar (VIX), variance swap, serta selisih volatilitas opsi.',
    mainFunctions: [
      'Menyediakan likuiditas keluar bagi pemegang saham saat pengumuman akuisisi perusahaan terjadi.',
      'Menjual atau membeli kontrak opsi dan variance swap untuk melindungi portofolio institusi dari gejolak ekstrem (tail-risk).',
      'Mengeksekusi strategi multi-leg opsi & saham secara sinkron melalui Options Desks dan Cboe/Eurex.',
    ],
    mechanismDetail:
      'Menghubungkan order blok saham & opsi ke Equity/Options Trading Desks dan Bursa Opsi (Cboe/Eurex).',
    realWorldExamples: [
      {
        name: 'Blackstone Event-Driven',
        countryOrScope: 'AS',
        roleNote: 'Alokasi dana institusional besar untuk strategi merger & restrukturisasi',
        brandKey: 'blackstone',
      },
      {
        name: 'Optiver Vol Trading',
        countryOrScope: 'Belanda / Global',
        roleNote: 'Aktif memperdagangkan permukaan volatilitas & indeks opsi global',
        brandKey: 'optiver',
      },
      {
        name: 'Susquehanna (SIG)',
        countryOrScope: 'AS / Global',
        roleNote: 'Salah satu pemain dominan opsi indeks, ETF & volatilitas dunia',
        brandKey: 'sig',
      },
    ],
    bilateralVsMultilateralNote:
      'Order multi-leg kompleks dinegosiasikan di bursa opsi terpusat maupun meja derivatif bank.',
    keyMetrics: [
      { label: 'Katalis', value: 'M&A & Implied Vol' },
      { label: 'Venue', value: 'Cboe / Eurex / NYSE' },
    ],
    canSimulateOrder: true,
    defaultRoutingTarget: 'multilateral',
  },
  {
    id: 'export_import_hedger',
    code: 'CRP-FXH',
    title: 'Export-Import & Supply Chain Hedgers',
    shortLabel: 'Ex-Im & Chain Hedgers',
    subtitle: 'Kunci kurs tagihan ekspor-impor & harga energi',
    category: 'institution_corporate',
    rolePillar: 'buy_sell_pressure',
    flowScope: 'all',
    logoKind: 'mnc',
    visualStyle: 'outlined_orange',
    x: 374,
    y: 2190,
    width: 234,
    height: 88,
    latencyLabel: '50–300 ms',
    summary:
      'Divisi perdagangan fisik dan pengadaan korporasi manufaktur, energi, serta eksportir-importir yang masuk ke pasar finansial murni untuk mengunci harga bahan baku dan nilai tukar pembayaran lintas negara.',
    mainFunctions: [
      'Menukar pendapatan ekspor USD/EUR ke mata uang lokal (IDR/JPY) melalui transaksi FX Spot, Forward, atau DNDF.',
      'Mengunci biaya bahan bakar, listrik, dan logam industri lewat kontrak futures komoditas agar margin pabrik terjaga.',
      'Menyalurkan arus transaksi ekonomi riil yang bersifat non-spekulatif ke Commercial Banks dan Commodity Desks.',
    ],
    mechanismDetail:
      'Menghubungi FX Sales Desk & Commodity Desk bank komersial, yang kemudian melakukan hedging ke pasar antarbank atau bursa komoditas.',
    realWorldExamples: [
      {
        name: 'Pertamina Trading & Treasury',
        countryOrScope: 'Indonesia',
        roleNote: 'Lindung nilai kebutuhan impor energi nasional dan transaksi valas USD/IDR',
        brandKey: 'pertamina',
      },
      {
        name: 'Toyota Supply Hedging',
        countryOrScope: 'Jepang / Global',
        roleNote: 'Pengelolaan eksposur kurs JPY/USD/EUR dan logam industri rantai pasok global',
        brandKey: 'toyota',
      },
      {
        name: 'Unilever Commodity Desk',
        countryOrScope: 'Global',
        roleNote: 'Lindung nilai minyak nabati, kemasan & penjualan lintas 190 negara',
        brandKey: 'unilever',
      },
    ],
    bilateralVsMultilateralNote:
      'Sering memulai transaksi secara bilateral dengan bank komersial rekanan, sebelum bank melakukan hedging di bursa multilateral.',
    keyMetrics: [
      { label: 'Tujuan', value: 'Cashflow Protection' },
      { label: 'Instrumen', value: 'FX Forward / DNDF' },
    ],
  },
  {
    id: 'etf_authorized_participant',
    code: 'CRP-ETFAP',
    title: 'ETF Authorized Participants (AP)',
    shortLabel: 'ETF Authorized Part.',
    subtitle: 'Penciptaan & penebusan keranjang unit ETF ↔ saham',
    category: 'institution_corporate',
    rolePillar: 'liquidity_provider',
    flowScope: 'multilateral',
    logoKind: 'asset_management',
    visualStyle: 'outlined_navy',
    x: 374,
    y: 2340,
    width: 234,
    height: 88,
    latencyLabel: '0.5–3 ms',
    summary:
      'Institusi keuangan berizin khusus yang memiliki hak eksklusif berinteraksi langsung dengan penerbit ETF (seperti BlackRock iShares/Vanguard) untuk menukar keranjang saham asli dengan unit ETF baru (Creation & Redemption).',
    mainFunctions: [
      'Menjaga harga pasar ETF di bursa saham selalu rapat mendekati Nilai Aktiva Bersih (NAV) komponen sahamnya.',
      'Menyerap permintaan beli ETF besar-besaran dari investor ritel maupun dana pensiun tanpa kelangkaan suplai.',
      'Mengirimkan order serentak untuk ratusan saham penyusun indeks lewat Smart Order Router ke Stock Exchanges.',
    ],
    mechanismDetail:
      'Melakukan arbitrase langsung antara harga ETF di Stock Exchange dan keranjang saham pembentuknya di CSD/Custodian.',
    realWorldExamples: [
      {
        name: 'Jane Street ETF AP',
        countryOrScope: 'Global',
        roleNote: 'Authorized Participant ETF pendapatan tetap dan ekuitas terbesar dunia',
        brandKey: 'janestreet',
      },
      {
        name: 'BlackRock iShares AP Network',
        countryOrScope: 'Global',
        roleNote: 'Jaringan AP institusional penyedia likuiditas ribuan ETF global',
        brandKey: 'blackrock',
      },
      {
        name: 'Vanguard ETF Desk',
        countryOrScope: 'AS / Global',
        roleNote: 'Koordinasi creation/redemption basket indeks efisiensi pajak tertinggi',
        brandKey: 'vanguard',
      },
    ],
    bilateralVsMultilateralNote:
      'Creation/Redemption basket terjadi bilateral antara AP dan Penerbit/Custodian, sementara perdagangan ETF terjadi di CLOB bursa.',
    keyMetrics: [
      { label: 'Mekanisme', value: 'Creation / Redemption' },
      { label: 'Dampak', value: 'Tight ETF-NAV Spread' },
    ],
  },

  // ======================== SAYAP UTARA: REPO, DARK POOL & RFQ ========================
  {
    id: 'repo_securities_lending',
    code: 'DSK-REPO',
    title: 'Repo & Securities Lending Desks',
    shortLabel: 'Repo & Stock Lending',
    subtitle: 'Pendanaan kas overnight & pinjam saham short-selling',
    category: 'trading_desk',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'trading_desk',
    visualStyle: 'outlined_navy',
    x: 2816,
    y: 556,
    width: 232,
    height: 84,
    latencyLabel: '5–30 ms',
    summary:
      'Meja pembiayaan inti sistem keuangan yang mempertemukan pemilik uang tunai (butuh jaminan aman) dengan pemilik surat berharga (butuh pinjaman kas lewat Repo), sekaligus meminjamkan saham dari Custodian/Pension Fund ke Hedge Fund untuk short-selling.',
    mainFunctions: [
      'Menyediakan likuiditas pendanaan jangka sangat pendek (overnight Repo) berjaminan obligasi pemerintah bagi dealer & hedge fund.',
      'Meminjamkan saham menganggur milik Dana Pensiun & Asset Manager agar strategi Long/Short Equity dapat berjalan.',
      'Mengalirkan agunan ke Custodian Banks, Tri-Party Agents, dan CCP Repo Clearing.',
    ],
    mechanismDetail:
      'Terhubung dengan Prime Brokerage Desks, Sovereign/Pension Funds, Custodian Banks, dan CSD.',
    realWorldExamples: [
      {
        name: 'BNY Mellon Tri-Party Repo',
        countryOrScope: 'Global',
        roleNote: 'Agen tri-party repo & pengelolaan agunan obligasi terbesar dunia',
        brandKey: 'bnymellon',
      },
      {
        name: 'State Street Sec. Lending',
        countryOrScope: 'Global',
        roleNote: 'Program peminjaman efek utama milik dana pensiun & SWF dunia',
        brandKey: 'statestreet',
      },
      {
        name: 'JPMorgan Prime Repo Desk',
        countryOrScope: 'NY / London',
        roleNote: 'Pembiayaan leverage surat utang & ekuitas bagi institusi global',
        brandKey: 'jpmorgan',
      },
    ],
    bilateralVsMultilateralNote:
      'Beroperasi baik lewat kontrak Repo bilateral tri-party maupun pasar Repo elektronik terkliring CCP.',
    keyMetrics: [
      { label: 'Tenor Utama', value: 'Overnight – 90 Hari' },
      { label: 'Agunan', value: 'SBN / US Treasury / Saham' },
    ],
  },
  {
    id: 'platform_dark_pool',
    code: 'PLT-DARK',
    title: 'Dark Pools & Midpoint Crossing Networks',
    shortLabel: 'Dark Pools / ATS',
    subtitle: 'Pencocokan blok besar tanpa memajang antrean publik',
    category: 'trading_platform',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'dark_pool',
    visualStyle: 'filled_navy',
    x: 2444,
    y: 718,
    width: 250,
    height: 88,
    latencyLabel: '0.2–1.5 ms',
    summary:
      'Alternatif Trading System (ATS) multilateral di mana ukuran dan harga order beli/jual institusi disembunyikan (non-displayed) hingga transaksi benar-benar cocok di harga midpoint terbaik bursa acuan (NBBO).',
    mainFunctions: [
      'Melindungi Manajer Aset & Dana Pensiun dari dampak harga (market impact) saat mengeksekusi jutaan lembar saham.',
      'Mencocokkan pembeli dan penjual institusional secara otomatis pada titik tengah harga Bid/Ask (Midpoint Peg).',
      'Melaporkan setiap transaksi yang terjadi segera (post-trade print) ke Consolidated Tape & Trade Repository.',
    ],
    mechanismDetail:
      'Menerima aliran order dari OMS, Agency Desks, dan Institutional Brokers; mengambil harga acuan NBBO dari CLOB lalu mencetak transaksi ke bursa/CCP.',
    realWorldExamples: [
      {
        name: 'Goldman Sachs Sigma X2',
        countryOrScope: 'AS / Eropa',
        roleNote: 'Salah satu Dark Pool ekuitas institusional terbesar di dunia',
        brandKey: 'goldman',
      },
      {
        name: 'Morgan Stanley MS Pool',
        countryOrScope: 'Global',
        roleNote: 'Jaringan crossing blok ekuitas untuk fund manager global',
        brandKey: 'morganstanley',
      },
      {
        name: 'UBS ATS / MTF',
        countryOrScope: 'AS / Eropa',
        roleNote: 'Kolam likuiditas non-displayed dengan proteksi anti-information leakage',
        brandKey: 'ubs',
      },
    ],
    bilateralVsMultilateralNote:
      'Meskipun multilateral antar-peserta, antrean order tidak ditampilkan ke publik sebelum transaksi terjadi (berbeda dari Lit CLOB).',
    keyMetrics: [
      { label: 'Transparansi', value: 'Non-Displayed (Pre)' },
      { label: 'Harga Match', value: 'NBBO Midpoint' },
    ],
  },
  {
    id: 'rfq_bond_platform',
    code: 'PLT-RFQ',
    title: 'RFQ Bond & Institutional Credit Platforms',
    shortLabel: 'RFQ Bond Platforms',
    subtitle: 'Lelang kuotasi serentak obligasi korporasi & SBN',
    category: 'trading_platform',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'platform_ecn',
    visualStyle: 'outlined_navy',
    x: 2760,
    y: 718,
    width: 250,
    height: 88,
    latencyLabel: '200 ms – 5 s',
    summary:
      'Platform elektronik berbasis Request-for-Quote (RFQ) dan All-to-All untuk obligasi negara, obligasi korporasi, serta sekuritas berpendapatan tetap yang memiliki ribuan seri tidak likuid.',
    mainFunctions: [
      'Memungkinkan Buy-Side meminta kuotasi harga beli/jual secara serentak dari 5–15 Fixed Income Dealers dalam satu klik.',
      'Menghasilkan jejak audit kepatuhan Best Execution untuk komite investasi dana pensiun dan asuransi.',
      'Meneruskan hasil transaksi otomatis ke Fixed Income Venues, CCP, dan CSD untuk penyelesaian DvP.',
    ],
    mechanismDetail:
      'Klien Buy-Side mengirim RFQ dari OMS ke dealer bank dan liquidity provider di platform sebelum eksekusi dikirim ke settlement.',
    realWorldExamples: [
      {
        name: 'Tradeweb Markets',
        countryOrScope: 'Global',
        roleNote: 'Platform RFQ elektronik utama obligasi pemerintah, ETF & interest rate swaps',
        brandKey: 'tradeweb',
      },
      {
        name: 'MarketAxess',
        countryOrScope: 'Global',
        roleNote: 'Platform elektronik pemimpin untuk perdagangan obligasi korporasi & EM debt',
        brandKey: 'marketaxess',
      },
      {
        name: 'Bloomberg FIT / TSOX',
        countryOrScope: 'Global',
        roleNote: 'Terminal kuotasi RFQ obligasi antar-institusi dan dealer bank dunia',
        brandKey: 'bloomberg',
      },
    ],
    bilateralVsMultilateralNote:
      'Menggabungkan kompetisi kuotasi multi-dealer secara elektronik dengan eksekusi bilateral-dengan-dealer pemenang.',
    keyMetrics: [
      { label: 'Protokol', value: 'Multi-Dealer RFQ' },
      { label: 'Aset Utama', value: 'SBN, IG & HY Bonds' },
    ],
  },

  // ======================== PUSAT TENGAH & BRIDGE ========================
  {
    id: 'pretrade_risk_gateway',
    code: 'CORE-RISK',
    title: 'Pre-Trade Risk Control & Credit Filter',
    shortLabel: 'Pre-Trade Risk Gate',
    subtitle: 'Validasi batas margin, fat-finger & kill-switch',
    category: 'routing_infra',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'fpga_gateway',
    visualStyle: 'outlined_navy',
    x: 804,
    y: 1660,
    width: 232,
    height: 92,
    latencyLabel: '0.002–0.05 ms',
    summary:
      'Gerbang pengaman wajib berbasis hardware/perangkat lunak berlatensi nanodetik yang memeriksa setiap instruksi order sebelum diizinkan menyentuh bursa guna mencegah kesalahan ketik fatal ("fat-finger") atau melebihi batas kredit.',
    mainFunctions: [
      'Memeriksa batas maksimum ukuran lot, deviasi harga dari pasar wajar, dan batas eksposur harian per akun.',
      'Menyediakan tombol darurat Kill-Switch instan untuk membatalkan seluruh antrean order aktif jika algoritma error.',
      'Menjamin kepatuhan regulasi akses pasar langsung (SEC Rule 15c3-5 / Market Access Rule) atas nama Prime Broker & FCM.',
    ],
    mechanismDetail:
      'Terpasang inline antara SOR / Sponsored Access / Buy-Side OMS dan jalur menuju CLOB serta Co-Location Data Center.',
    realWorldExamples: [
      {
        name: 'Arista Ultra-Low Latency Risk',
        countryOrScope: 'Global',
        roleNote: 'Switch & FPGA inline pre-trade risk check sub-mikrodetik di bursa dunia',
        brandKey: 'arista',
      },
      {
        name: 'IBKR Risk Engine',
        countryOrScope: 'Global',
        roleNote: 'Validasi margin real-time sebelum order DMA diteruskan ke 150+ bursa',
        brandKey: 'ibkr',
      },
      {
        name: 'oneZero Risk Hub',
        countryOrScope: 'Global',
        roleNote: 'Kontrol eksposur & proteksi kredit multi-aset real-time bagi broker & bank',
        brandKey: 'onezero',
      },
    ],
    bilateralVsMultilateralNote:
      'Wajib diaktifkan oleh Prime Broker dan Broker-Dealer sebelum memberikan Direct Market Access ke bursa multilateral.',
    keyMetrics: [
      { label: 'Kecepatan Cek', value: '< 500 nanodetik' },
      { label: 'Proteksi', value: 'Kill-Switch & Margin Cap' },
    ],
  },
  {
    id: 'market_data_feed',
    code: 'CORE-MDF',
    title: 'Multicast Market Data Feed (ITCH / SBE / Drop-Copy)',
    shortLabel: 'Market Data Feed',
    subtitle: 'Siaran harga L1/L2/L3 & tick eksekusi ke semua arah',
    category: 'core_clob',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'market_data',
    visualStyle: 'filled_navy',
    x: 1240,
    y: 1320,
    width: 260,
    height: 112,
    latencyLabel: '0.005–0.1 ms',
    summary:
      'Mesin penyiaran data pasar berkecepatan tinggi yang memancarkan setiap perubahan antrean order book (Order Add/Modify/Cancel Level 3) dan setiap transaksi sah (Trade Print) dari CLOB & Matching Engine kembali ke seluruh penjuru jaringan.',
    mainFunctions: [
      'Menyiarkan paket data multicast (protokol ITCH/SBE/MDP) secara serentak dan adil ke seluruh peserta co-location.',
      'Mengirimkan sinyal konfirmasi eksekusi (FIX Execution Report & Drop-Copy) kembali ke OMS, Broker, dan Trade Repository.',
      'Menyuplai harga acuan real-time kepada Platform Ritel (TradingView/MT5), Dark Pool Midpoint, dan mesin Market Maker.',
    ],
    mechanismDetail:
      'Menerima event langsung dari CLOB & Matching Engine, lalu menyebarkannya ke 3 arah balik: ke Platform Ritel/OMS, ke ECN/Dark Pool Utara, dan ke HFT/Quant Selatan.',
    realWorldExamples: [
      {
        name: 'Nasdaq TotalView ITCH',
        countryOrScope: 'AS / Global',
        roleNote: 'Standar emas feed kedalaman order book penuh (Level 3) bursa modern',
        brandKey: 'nasdaq',
      },
      {
        name: 'LSEG / Refinitiv Elektron',
        countryOrScope: 'Global',
        roleNote: 'Jaringan distribusi data pasar finansial latensi rendah lintas benua',
        brandKey: 'lseg',
      },
      {
        name: 'Bloomberg B-PIPE',
        countryOrScope: 'Global',
        roleNote: 'Feed harga terpadu untuk OMS manajer aset, bank & terminal analitik',
        brandKey: 'bloomberg',
      },
    ],
    bilateralVsMultilateralNote:
      'Harga transaksi di jalur Multilateral (CLOB) menjadi patokan referensi harga (benchmark) yang juga dipakai jalur Bilateral OTC.',
    keyMetrics: [
      { label: 'Protokol', value: 'UDP Multicast / ITCH' },
      { label: 'Kedalaman', value: 'L1, L2 & Full L3 Tick' },
    ],
  },
  {
    id: 'venue_fixed_income',
    code: 'VEN-FI',
    title: 'Fixed Income & Rates Trading Venues',
    shortLabel: 'Bond & Rates Venues',
    subtitle: 'Bursa & venue elektronik SBN, Treasury & Repo',
    category: 'exchange_venue',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'icdx',
    visualStyle: 'outlined_navy',
    x: 2652,
    y: 1656,
    width: 256,
    height: 102,
    latencyLabel: '0.2–2 ms',
    summary:
      'Venue perdagangan elektronik terpusat khusus surat utang pemerintah (US Treasury, SBN Indonesia, Obligasi Eropa), obligasi korporasi, dan instrumen pasar uang/Repo antar-dealer maupun institusional.',
    mainFunctions: [
      'Menyediakan buku order CLOB antar-dealer dan buku RFQ multi-dealer untuk surat utang acuan negara.',
      'Membentuk kurva imbal hasil bebas risiko (risk-free yield curve) yang menjadi dasar valuasi seluruh aset lain.',
      'Meneruskan hasil transaksi surat utang ke CSD/SSS dan Repo CCP untuk penyelesaian DvP.',
    ],
    mechanismDetail:
      'Menerima aliran dari RFQ Platforms, SEF, Fixed Income Dealers & Matching Engine lalu meneruskan ke CSD & CCP.',
    realWorldExamples: [
      {
        name: 'Tradeweb Treasury / Rates',
        countryOrScope: 'Global',
        roleNote: 'Venue elektronik utama surat utang pemerintah G7 & interest rate swaps',
        brandKey: 'tradeweb',
      },
      {
        name: 'MarketAxess Open Trading',
        countryOrScope: 'Global',
        roleNote: 'Venue pasar kredit elektronik All-to-All yang menyatukan buy-side & dealer',
        brandKey: 'marketaxess',
      },
      {
        name: 'ICE Bonds / BrokerTec',
        countryOrScope: 'AS / Eropa',
        roleNote: 'Venue CLOB antar-dealer utama untuk US Treasury & pasar Repo',
        brandKey: 'ice',
      },
    ],
    bilateralVsMultilateralNote:
      'Menyatukan likuiditas obligasi yang dahulu terfragmentasi via telepon menjadi venue elektronik terpusat dan teraudit.',
    keyMetrics: [
      { label: 'Instrumen', value: 'SBN, UST, Repo, Bond' },
      { label: 'Settlement', value: 'T+1 DvP (CSD)' },
    ],
  },

  // ======================== SAYAP SELATAN: ASIA CO-LO, FPGA, MICROWAVE & HFT LAB ========================
  {
    id: 'dc_asia_sg_jkt',
    code: 'DC-APAC',
    title: 'Asia-Pacific Co-Location (Equinix SG1 / Jakarta DC)',
    shortLabel: 'APAC / SG1 & JKT DC',
    subtitle: 'Singapura & Jakarta · Gerbang Ekuitas & Komoditas Asia',
    category: 'datacenter',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'equinix',
    visualStyle: 'outlined_navy',
    x: 2560,
    y: 2026,
    width: 272,
    height: 104,
    latencyLabel: '0.02–0.4 ms',
    location: 'Singapura (SG1) & Jakarta (IDC/BEI-ICDX)',
    summary:
      'Pusat data co-location finansial kawasan Asia-Pasifik yang menghubungkan server institusi global di Singapura dengan mesin pencocokan bursa saham & berjangka komoditas di ASEAN dan Indonesia (IDX, ICDX, SGX).',
    mainFunctions: [
      'Menjadi gerbang utama aliran modal institusi Asia-Pasifik menuju pasar komoditas tropis, indeks saham ASEAN & FX Asia.',
      'Menyediakan sambungan kabel laut berlatensi rendah antara Singapura, Jakarta, Tokyo, London, dan Chicago.',
      'Menampung server broker anggota bursa Indonesia dan liquidity hub regional.',
    ],
    mechanismDetail:
      'Menyalurkan order berjangka komoditas dan ekuitas Asia ke pusat CLOB/Matching Engine serta menerima feed harga Asia.',
    realWorldExamples: [
      {
        name: 'Equinix SG1 / SG3',
        countryOrScope: 'Singapura',
        roleNote: 'Hub FX & derivatif Asia Tenggara utama yang terhubung ke jaringan global Equinix',
        brandKey: 'equinix',
      },
      {
        name: 'IDX (BEI) Co-Location DC',
        countryOrScope: 'Jakarta, Indonesia',
        roleNote: 'Fasilitas data center co-location resmi Bursa Efek Indonesia untuk anggota bursa',
        brandKey: 'idx',
      },
      {
        name: 'ICDX Data Center Infrastructure',
        countryOrScope: 'Indonesia',
        roleNote: 'Pusat server transaksi komoditas multilateral & sistem kliring ICH Indonesia',
        brandKey: 'icdx',
      },
    ],
    bilateralVsMultilateralNote:
      'Pusat akses fisik bagi peserta pasar Indonesia dan Asia-Pasifik ke infrastruktur bursa multilateral dan ECN FX regional.',
    keyMetrics: [
      { label: 'Koridor', value: 'JKT ↔ SG1 ↔ TY3' },
      { label: 'Produk Fokus', value: 'IDX, ICDX, NDF Asia' },
    ],
  },
  {
    id: 'gateway_fpga_sponsored',
    code: 'INF-FPGA',
    title: 'FPGA & Sponsored Access Gateway',
    shortLabel: 'FPGA & Sponsored Access',
    subtitle: 'Eksekusi chip silikon nanodetik lewat izin Anggota Kliring',
    category: 'routing_infra',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'fpga_gateway',
    visualStyle: 'filled_navy',
    x: 1880,
    y: 2216,
    width: 272,
    height: 96,
    latencyLabel: '0.0008 ms (800 ns)',
    summary:
      'Gerbang eksekusi berbasis chip keras FPGA (Field-Programmable Gate Array) yang membaca paket data harga dan mengirim order langsung ke port bursa dalam hitungan ratusan nanodetik menggunakan ID keanggotaan Sponsored Access dari Prime Broker.',
    mainFunctions: [
      'Memproses logika parsing Market Data ITCH dan pengiriman order Binary OUCH langsung di sirkuit silikon tanpa lewat CPU/OS.',
      'Menjalankan pemeriksaan risiko pra-eksekusi (pre-trade risk check) secara inline secepat kabel jaringan.',
      'Memungkinkan Quant/HFT menggunakan koneksi fisik langsung ke bursa di bawah sponsor anggota kliring resmi (Prime Broker/FCM).',
    ],
    mechanismDetail:
      'Menerima sinyal dari HFT, Prop Firm & Market Maker lalu meneruskannya via Cross-Connect Co-Location ke Matching Engine.',
    realWorldExamples: [
      {
        name: 'Arista 7130 FPGA Switches',
        countryOrScope: 'Global',
        roleNote: 'Switch jaringan berkemampuan FPGA standar industri di co-location bursa dunia',
        brandKey: 'arista',
      },
      {
        name: 'Jump Trading FPGA Stack',
        countryOrScope: 'Chicago / Global',
        roleNote: 'Rekayasa hardware FPGA & kernel-bypass untuk perdagangan latensi terendah',
        brandKey: 'jump',
      },
      {
        name: 'Cloudflare / Network Edge',
        countryOrScope: 'Global',
        roleNote: 'Infrastruktur konektivitas & akselerasi protokol berkeandalan tinggi',
        brandKey: 'cloudflare',
      },
    ],
    bilateralVsMultilateralNote:
      'Teknologi khusus untuk beradu kecepatan antrean di bursa Multilateral (CLOB), tidak relevan di B-Book ritel.',
    keyMetrics: [
      { label: 'Latensi Wire', value: '< 1 Mikrodetik' },
      { label: 'Teknologi', value: 'FPGA + Kernel Bypass' },
    ],
  },
  {
    id: 'microwave_fiber_link',
    code: 'INF-MWV',
    title: 'Microwave & Hollow-Core Fiber Backbone',
    shortLabel: 'Microwave & Fiber Link',
    subtitle: 'Jalur garis lurus antar Data Center (Aurora ↔ NY4 ↔ LD4)',
    category: 'routing_infra',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'sor_router',
    visualStyle: 'outlined_orange',
    x: 2380,
    y: 2216,
    width: 272,
    height: 96,
    latencyLabel: '4 ms (CHI↔NY)',
    summary:
      'Jaringan menara gelombang mikro (microwave), laser atmosfer, dan serat optik inti-berongga (hollow-core fiber) yang menghubungkan pusat bursa dunia secara garis lurus—karena sinyal radio di udara bergerak ~40% lebih cepat dibanding cahaya di dalam kaca serat optik.',
    mainFunctions: [
      'Menghubungkan harga kontrak berjangka CME Aurora (Chicago) ke bursa saham Equinix NY4 (New Jersey) dalam ~4 milidetik.',
      'Menyelaraskan harga indeks S&P 500 Futures dengan ETF SPY/ekuitas serta kurs FX antara NY4 dan London LD4.',
      'Menghilangkan ketidakefisienan harga lintas benua dalam hitungan milidetik demi pasar global yang seragam.',
    ],
    mechanismDetail:
      'Menghubungkan langsung Equinix NY4 ↔ Aurora CME ↔ Equinix LD4 ↔ APAC SG1 sehingga sinyal arbitrase lintas bursa tersinkronisasi.',
    realWorldExamples: [
      {
        name: 'Jump / McKay Microwave',
        countryOrScope: 'Chicago ↔ NY ↔ London',
        roleNote: 'Jaringan gelombang mikro & menara ultra-rendah antar pusat data bursa dunia',
        brandKey: 'jump',
      },
      {
        name: 'Arista Ultra-Low Latency Core',
        countryOrScope: 'Global',
        roleNote: 'Perangkat routing optik & lapisan fisik latensi terendah antar co-location',
        brandKey: 'arista',
      },
      {
        name: 'Tower Bersama Infrastructure',
        countryOrScope: 'Indonesia',
        roleNote: 'Infrastruktur menara transmisi nirkabel & jaringan serat optik tulang punggung',
        brandKey: 'tower',
      },
    ],
    bilateralVsMultilateralNote:
      'Tulang punggung sinkronisasi harga antar-bursa Multilateral di seluruh dunia.',
    keyMetrics: [
      { label: 'Kecepatan Media', value: '~99% Cahaya Udara' },
      { label: 'Koridor', value: 'Aurora ↔ NY4 ↔ LD4' },
    ],
  },
  {
    id: 'hft_fpga_lab',
    code: 'DSK-HFTQ',
    title: 'High-Frequency & Quantitative Trading Desks',
    shortLabel: 'HFT & Quant Desks',
    subtitle: 'Meja riset mikrostruktur antrean & sinyal nanodetik',
    category: 'institution_hft_mm',
    rolePillar: 'buy_sell_pressure',
    flowScope: 'multilateral',
    logoKind: 'hft',
    visualStyle: 'filled_orange',
    x: 2660,
    y: 2580,
    width: 232,
    height: 92,
    latencyLabel: '0.005–0.1 ms',
    summary:
      'Meja trading internal yang memadukan matematikawan mikrostruktur (Quantitative Trading Desks) dan insinyur jaringan/FPGA (High-Frequency Trading Desks) untuk membaca ketidakseimbangan order book CLOB secara real-time.',
    mainFunctions: [
      'Menganalisis aliran tick Level 3 dari Market Data Feed untuk memprediksi pergerakan harga beberapa milidetik ke depan.',
      'Menjaga posisi antrean terdepan di CLOB dengan membatalkan dan memperbarui order secara instan saat kondisi berubah.',
      'Menjalankan arbitrase lintas kelas aset antara futures komoditas, ETF, opsi, dan mata uang.',
    ],
    mechanismDetail:
      'Mengirim sinyal langsung melalui FPGA & Sponsored Access Gateway dan FIX/Binary API ke seluruh Data Center Co-Location.',
    realWorldExamples: [
      {
        name: 'Hudson River Trading (HRT)',
        countryOrScope: 'New York / Global',
        roleNote: 'Tim riset kuantitatif & eksekusi HFT penggerak utama likuiditas saham AS',
        brandKey: 'hrt',
      },
      {
        name: 'Jump Trading Desks',
        countryOrScope: 'Chicago / London',
        roleNote: 'Unit perdagangan kuantitatif & rekayasa latensi super-rendah multi-bursa',
        brandKey: 'jump',
      },
      {
        name: 'Two Sigma Quant Desks',
        countryOrScope: 'New York',
        roleNote: 'Meja perdagangan algoritmik berbasis pembelajaran mesin & sinyal statistik',
        brandKey: 'twosigma',
      },
    ],
    bilateralVsMultilateralNote:
      '100% beroperasi di ekosistem Multilateral berlatensi rendah dan co-location bursa.',
    keyMetrics: [
      { label: 'Fokus', value: 'Order Book Imbalance' },
      { label: 'Koneksi', value: 'FPGA + Binary Native' },
    ],
    canSimulateOrder: true,
    defaultRoutingTarget: 'multilateral',
  },

  // ======================== SAYAP TIMUR: GCM, MARGIN VAULT & PAYMENT CLEARING ========================
  {
    id: 'general_clearing_member',
    code: 'PST-GCM',
    title: 'General Clearing Members (GCM)',
    shortLabel: 'General Clearing Member',
    subtitle: 'Anggota kliring penjamin risiko antara broker & CCP',
    category: 'post_trade_clearing',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'prime_broker',
    visualStyle: 'outlined_navy',
    x: 3288,
    y: 1084,
    width: 254,
    height: 96,
    latencyLabel: 'Real-Time Post-Trade',
    summary:
      'Bank investasi atau lembaga kliring bermodal sangat besar yang menjadi anggota langsung di Clearing House (CCP) dan menjamin penyelesaian transaksi bagi Non-Clearing Brokers, Prop Firms, dan HFT yang bukan anggota langsung CCP.',
    mainFunctions: [
      'Menjamin kewajiban pembayaran dan pengiriman efek klien-kliennya kepada Central Counterparty (CCP).',
      'Mengumpulkan dana jaminan (margin) dari broker dan prop firm serta menyetorkannya ke CCP.',
      'Menjalankan penutupan posisi paksa (risk liquidation) apabila salah satu broker klien gagal memenuhi margin call.',
    ],
    mechanismDetail:
      'Menjembatani hasil pencocokan Matching Engine & Bursa menuju CCP sekaligus mengirim laporan batas risiko ke Prime Broker & Broker-Dealer.',
    realWorldExamples: [
      {
        name: 'ABN AMRO Clearing',
        countryOrScope: 'Belanda / Global',
        roleNote: 'General Clearing Member nomor satu dunia untuk Prop Firms, Market Makers & HFT',
        brandKey: 'abnamro',
      },
      {
        name: 'JPMorgan Clearing',
        countryOrScope: 'Global',
        roleNote: 'GCM terbesar untuk kontrak futures, opsi & derivatif terkliring global',
        brandKey: 'jpmorgan',
      },
      {
        name: 'BNP Paribas Securities Services',
        countryOrScope: 'Eropa / Asia',
        roleNote: 'Layanan kliring multi-bursa terintegrasi untuk bank dan manajer aset',
        brandKey: 'bnpparibas',
      },
    ],
    bilateralVsMultilateralNote:
      'Gerbang pengaman krusial yang memungkinkan HFT & broker menengah bertransaksi di bursa Multilateral tanpa modal miliaran dolar.',
    keyMetrics: [
      { label: 'Klien', value: 'Broker, Prop, HFT' },
      { label: 'Peran', value: 'Guarantor to CCP' },
    ],
  },
  {
    id: 'collateral_margin_vault',
    code: 'PST-MRG',
    title: 'Margin & Collateral Management Engine',
    shortLabel: 'Margin & Collateral',
    subtitle: 'Perhitungan Initial/Variation Margin & agunan harian',
    category: 'post_trade_clearing',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'margin_vault',
    visualStyle: 'outlined_navy',
    x: 3288,
    y: 1620,
    width: 254,
    height: 98,
    latencyLabel: 'Intraday & EOD',
    summary:
      'Sistem penilaian risiko dan brankas pengelolaan agunan (kas maupun obligasi negara) yang menghitung kewajiban Initial Margin dan Variation Margin (Mark-to-Market) harian atau intraday guna memastikan tidak ada pihak yang gagal bayar.',
    mainFunctions: [
      'Menghitung ulang nilai posisi terbuka setiap perubahan harga besar (intraday margin call) di CCP maupun bilateral CSA.',
      'Mengoptimalkan penggunaan agunan obligasi pemerintah agar modal kas institusi tetap efisien.',
      'Menerbitkan instruksi penarikan atau penyetoran margin tunai ke Settlement Banks.',
    ],
    mechanismDetail:
      'Menerima data posisi bersih dari CCP & Derivatif Venues, berkoordinasi dengan Custodian Banks & Settlement Banks, dan mengirim margin call ke Broker/Prime Broker.',
    realWorldExamples: [
      {
        name: 'LCH Margin & Collateral',
        countryOrScope: 'London / Global',
        roleNote: 'Mesin risiko portofolio (PAIRS/SMART) pengelola triliunan dolar agunan swap',
        brandKey: 'lch',
      },
      {
        name: 'DTCC Margin Services',
        countryOrScope: 'AS / Global',
        roleNote: 'Pengelolaan agunan kliring ekuitas, repo & obligasi pemerintah AS',
        brandKey: 'dtcc',
      },
      {
        name: 'Euroclear Collateral Highway',
        countryOrScope: 'Eropa / Global',
        roleNote: 'Infrastruktur lintas batas mobilisasi agunan obligasi antarbank & CCP',
        brandKey: 'euroclear',
      },
    ],
    bilateralVsMultilateralNote:
      'Wajib di jalur Multilateral (CCP Margin) dan kini juga diwajibkan pada derivatif Bilateral OTC (Uncleared Margin Rules).',
    keyMetrics: [
      { label: 'Kalkulasi', value: 'VaR / SPAN / SIMM' },
      { label: 'Siklus', value: 'Intraday + Daily MtM' },
    ],
  },
  {
    id: 'payment_clearing_sys',
    code: 'PST-PCS',
    title: 'Payment Clearing & Netting Systems',
    shortLabel: 'Payment Clearing Sys.',
    subtitle: 'Netting instruksi transfer antarbank sebelum RTGS final',
    category: 'post_trade_banking',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'settlement_bank',
    visualStyle: 'outlined_navy',
    x: 4068,
    y: 1610,
    width: 254,
    height: 104,
    latencyLabel: 'Batch / Real-Time',
    summary:
      'Sistem kliring pembayaran antarbank yang mengumpulkan ribuan instruksi transfer dana dari hasil transaksi efek, derivatif, dan valas lalu menghitung selisih kewajiban bersih (netting) sebelum diselesaikan di sistem RTGS Bank Sentral.',
    mainFunctions: [
      'Mengurangi kebutuhan likuiditas uang tunai antarbank hingga >90% melalui mekanisme multilateral payment netting.',
      'Memvalidasi kecukupan dana dan jadwal kliring antar-Settlement Banks dan Correspondent Banks.',
      'Menyalurkan angka kewajiban bersih akhir ke sistem RTGS (BI-RTGS / Fedwire / TARGET2) untuk finalitas mutlak.',
    ],
    mechanismDetail:
      'Menerima instruksi dari CLS FX Settlement, Margin Engine & Fund Admin, lalu berkoordinasi dengan Correspondent & Settlement Bank.',
    realWorldExamples: [
      {
        name: 'SKNBI / BI-FAST Clearing',
        countryOrScope: 'Indonesia (Bank Indonesia)',
        roleNote: 'Infrastruktur kliring dan pembayaran ritel/nasional resmi di Indonesia',
        brandKey: 'bi',
      },
      {
        name: 'CHIPS (The Clearing House)',
        countryOrScope: 'Amerika Serikat',
        roleNote: 'Sistem kliring pembayaran USD bervolume besar antarbank terbesar di dunia',
        brandKey: 'fed',
      },
      {
        name: 'SWIFT Payment Clearing',
        countryOrScope: 'Global',
        roleNote: 'Standar pesan ISO 20022 penghubung sistem kliring pembayaran lintas negara',
        brandKey: 'swift',
      },
    ],
    bilateralVsMultilateralNote:
      'Menuntaskan arus uang tunai baik dari transaksi bursa Multilateral maupun kontrak OTC Bilateral.',
    keyMetrics: [
      { label: 'Efisiensi', value: '>90% Liquidity Netting' },
      { label: 'Standar', value: 'ISO 20022' },
    ],
  },

  // ======================== 4 NODE MIKROSTRUKTUR BARU (100 ENTITAS) ========================
  {
    id: 'platform_ems_algo',
    code: 'PLT-EMS',
    title: 'EMS & Institutional Algo Suite (VWAP / TWAP / IS / TCA)',
    shortLabel: 'EMS & Algo Suite',
    subtitle: 'Pemecahan order blok (slicing), dark-seeking & TCA',
    category: 'trading_platform',
    rolePillar: 'transaction_facilitator',
    flowScope: 'multilateral',
    logoKind: 'platform_oms',
    visualStyle: 'filled_navy',
    x: 890,
    y: 1450,
    width: 254,
    height: 88,
    latencyLabel: '0.2–2 ms',
    summary:
      'Execution Management System (EMS) adalah terminal eksekusi spesialis yang menerima Parent Order dari Buy-Side OMS lalu memecahnya menjadi ribuan Child Orders kecil menggunakan algoritma (VWAP, TWAP, Implementation Shortfall) sambil mengukur kualitas eksekusi (TCA).',
    mainFunctions: [
      'Menyembunyikan jejak order raksasa manajer aset dengan memecah blok besar menjadi potongan kecil terjadwal.',
      'Mengarahkan child order secara dinamis ke Dark Pool untuk mencari harga midpoint sebelum menyapu Lit CLOB.',
      'Menyediakan analitik Transaction Cost Analysis (TCA) dan Level 2 Order Book lintas broker secara real-time.',
    ],
    mechanismDetail:
      'Berada tepat di antara Buy-Side OMS dan Smart Order Router (SOR) / Executing Brokers.',
    realWorldExamples: [
      {
        name: 'Bloomberg EMSX',
        countryOrScope: 'Global',
        roleNote: 'EMS multi-aset yang terhubung dengan ribuan algo broker & eksekusi global',
        brandKey: 'bloomberg',
      },
      {
        name: 'Virtu Triton Valor EMS',
        countryOrScope: 'Global',
        roleNote: 'Platform eksekusi independen dengan mesin algo & analitik TCA terintegrasi',
        brandKey: 'virtu',
      },
      {
        name: 'Goldman Sachs REDIPlus',
        countryOrScope: 'AS / Eropa / Asia',
        roleNote: 'EMS lintas saham, opsi & futures berkecepatan tinggi untuk hedge fund',
        brandKey: 'goldman',
      },
    ],
    bilateralVsMultilateralNote:
      'Mengorkestrasi rute child orders baik ke Lit CLOB multilateral, Dark Pool ATS, maupun RFQ dealer.',
    keyMetrics: [
      { label: 'Algoritma', value: 'VWAP / TWAP / IS' },
      { label: 'Analitik', value: 'Real-Time TCA' },
    ],
  },
  {
    id: 'middle_office_affirmation',
    code: 'PST-MID',
    title: 'Middle Office · Trade Capture, Allocation & Affirmation',
    shortLabel: 'Middle Office & CTM',
    subtitle: 'Alokasi sub-rekening, konfirmasi & pencocokan pra-kliring',
    category: 'post_trade_oversight',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'trade_repository',
    visualStyle: 'outlined_navy',
    x: 3628,
    y: 1220,
    width: 264,
    height: 108,
    latencyLabel: 'T+0 Real-Time',
    summary:
      'Lapisan vital pasca-eksekusi (Middle Office) tempat transaksi blok yang baru terjadi di Matching Engine dicocokkan detailnya (harga, biaya, tanggal T+1) dan dipecah alokasinya ke puluhan sub-dana pensiun atau reksa dana sebelum dikirim ke CCP & CSD.',
    mainFunctions: [
      'Mengalokasikan satu transaksi blok besar Asset Manager ke berbagai akun sub-dana klien secara otomatis.',
      'Menjalankan Trade Affirmation elektronik dua arah antara Buy-Side dan Executing Broker agar tidak terjadi gagal serah (trade fail).',
      'Meneruskan instruksi bersih yang telah terkonfirmasi ke Clearing House (CCP), Custodian Banks, dan CSD.',
    ],
    mechanismDetail:
      'Menjembatani hasil Fill dari Matching Engine / Venues menuju GCM, CCP, dan Custodian sebelum settlement T+1/T+2.',
    realWorldExamples: [
      {
        name: 'DTCC CTM (Central Trade Matching)',
        countryOrScope: 'Global',
        roleNote: 'Standar industri dunia untuk alokasi & konfirmasi transaksi efek lintas negara',
        brandKey: 'dtcc',
      },
      {
        name: 'Bloomberg VCON / AIM Post-Trade',
        countryOrScope: 'Global',
        roleNote: 'Alur konfirmasi otomatis hasil transaksi obligasi & ekuitas institusional',
        brandKey: 'bloomberg',
      },
      {
        name: 'Euroclear Trade Matching',
        countryOrScope: 'Eropa',
        roleNote: 'Pencocokan pra-settlement T+1/T+2 untuk sekuritas Eropa & Eurobond',
        brandKey: 'euroclear',
      },
    ],
    bilateralVsMultilateralNote:
      'Menyelaraskan transaksi dari bursa Multilateral maupun RFQ/OTC Bilateral sebelum memasuki penyelesaian hukum di CSD.',
    keyMetrics: [
      { label: 'Target SLA', value: 'T+0 Same-Day Match' },
      { label: 'Peran', value: 'Anti Settlement Fail' },
    ],
  },
  {
    id: 'fx_credit_hub',
    code: 'PST-FXC',
    title: 'FX Credit Hub & Prime Brokerage Give-Up Novation',
    shortLabel: 'FX Credit & Novation',
    subtitle: 'Validasi kredit PB & pemecahan kontrak (give-up) FX ECN',
    category: 'post_trade_clearing',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'prime_broker',
    visualStyle: 'outlined_navy',
    x: 3628,
    y: 1620,
    width: 264,
    height: 108,
    latencyLabel: 'Sub-Detik',
    summary:
      'Hub pemrosesan kredit dan novasi real-time di pasar valuta asing (FX) dan swap OTC yang memeriksa batas kredit Prime Broker serta membelah transaksi antara Klien dan LP menjadi dua kontrak sah yang terpisah.',
    mainFunctions: [
      'Melakukan novasi (trade split) instan: transaksi Klien ↔ LP dipecah menjadi Klien ↔ Prime Broker dan Prime Broker ↔ LP.',
      'Memantau Net Open Position (NOP) & NOP limit secara real-time di seluruh ECN FX dunia.',
      'Menyalurkan transaksi valas terkonfirmasi ke CLS PvP Settlement serta melaporkan derivatif ke Trade Repository.',
    ],
    mechanismDetail:
      'Menerima eksekusi FX Venue & SEF lalu menyinkronkannya ke Clearing CCP, Margin Engine, dan CLS Bank.',
    realWorldExamples: [
      {
        name: 'OSTTRA / Traiana Harmony',
        countryOrScope: 'Global',
        roleNote: 'Jaringan novasi FX Prime Brokerage & pengecekan batas kredit antarbank utama dunia',
        brandKey: 'lseg',
      },
      {
        name: 'CLS Trade Capture & Netting',
        countryOrScope: 'Global',
        roleNote: 'Pencocokan instruksi valas antar anggota sebelum settlement PvP',
        brandKey: 'cls',
      },
      {
        name: 'JPMorgan FX PB Credit Engine',
        countryOrScope: 'Global',
        roleNote: 'Manajemen limit kredit bilateral & give-up FX untuk hedge fund',
        brandKey: 'jpmorgan',
      },
    ],
    bilateralVsMultilateralNote:
      'Fondasi yang memungkinkan perdagangan FX ECN anonim tetap aman secara bilateral melalui penjaminan Prime Broker.',
    keyMetrics: [
      { label: 'Mekanisme', value: 'Give-Up Novation' },
      { label: 'Kontrol', value: 'Real-Time NOP Limit' },
    ],
  },
  {
    id: 'central_bank_rtgs',
    code: 'PST-RTGS',
    title: 'Central Bank RTGS & Finality Settlement',
    shortLabel: 'Central Bank RTGS',
    subtitle: 'Finalitas mutlak uang bank sentral (Fedwire · T2 · BI-RTGS)',
    category: 'post_trade_banking',
    rolePillar: 'transaction_facilitator',
    flowScope: 'all',
    logoKind: 'central_bank',
    visualStyle: 'filled_navy',
    x: 4780,
    y: 1960,
    width: 264,
    height: 106,
    latencyLabel: 'Irrevocable Real-Time',
    summary:
      'Sistem Real-Time Gross Settlement (RTGS) yang dioperasikan langsung oleh Bank Sentral sebagai lapisan finalitas tertinggi sistem keuangan: memindahkan rekening giro bank di Bank Sentral (Central Bank Money) secara instan dan tidak dapat dibatalkan (irrevocable).',
    mainFunctions: [
      'Menyelesaikan kewajiban dana bersih akhir dari CCP, CSD (cash leg DvP), CLS (pay-in PvP), dan Payment Clearing Systems.',
      'Menghilangkan risiko kredit bank komersial karena penyelesaian memakai uang primer Bank Sentral bebas risiko.',
      'Menjadi jangkar likuiditas harian sistem perbankan nasional maupun penyelesaian mata uang utama global.',
    ],
    mechanismDetail:
      'Menerima instruksi akhir dari Payment Clearing Systems, Settlement Banks & CLS, lalu menyinkronkan auditnya ke Oversight Hub & Central Banks.',
    realWorldExamples: [
      {
        name: 'BI-RTGS (Bank Indonesia)',
        countryOrScope: 'Indonesia',
        roleNote: 'Sistem penyelesaian transaksi nilai besar & setelmen akhir KSEI/pasar uang RI',
        brandKey: 'bi',
      },
      {
        name: 'Fedwire Funds Service',
        countryOrScope: 'Amerika Serikat (The Fed)',
        roleNote: 'Rel RTGS resmi Dolar AS untuk penyelesaian bank, DTCC & CLS',
        brandKey: 'fed',
      },
      {
        name: 'ECB TARGET2 (T2)',
        countryOrScope: 'Zona Euro',
        roleNote: 'Sistem RTGS terpadu Eurosystem untuk Euro, Euroclear & LCH',
        brandKey: 'ecb',
      },
    ],
    bilateralVsMultilateralNote:
      'Titik finalitas akhir tanpa kecuali baik untuk transaksi bursa Multilateral maupun kewajiban Bilateral antarbank.',
    keyMetrics: [
      { label: 'Sifat Hukum', value: 'Final & Irrevocable' },
      { label: 'Aset', value: 'Central Bank Money' },
    ],
  },
];
