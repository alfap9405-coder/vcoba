import { MarketTaxonomyEntry } from '../types/trading';
import { NETWORK_NODES } from './marketNetworkData';

/**
 * Penjabaran granular setiap sub-strategi dana, meja perdagangan (trading desks),
 * jenis dealer, dan sistem pasca-transaksi agar seluruh entitas ekosistem terjelaskan tuntas.
 */
export const SPECIALIZED_TAXONOMY_ENTRIES: MarketTaxonomyEntry[] = [
  // ===================== DANA & STRATEGI INVESTASI (BUY/SELL PRESSURE) =====================
  {
    id: 'tax_portfolio_managers',
    title: 'Portfolio Managers',
    groupLabel: 'Pengelola Portofolio & Manajer Dana',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_portfolio_fund_mgr',
    logoKind: 'portfolio_manager',
    summary: 'Pengambil keputusan strategis bobot aset, risiko, dan alokasi sektor di dalam dana pensiun, asuransi, reksa dana, maupun hedge fund.',
    mainFunctions: [
      'Menyusun alokasi aset target berdasarkan riset makro, fundamental emiten, dan mandat imbal hasil investor.',
      'Menerbitkan parent order beli/jual di OMS untuk dieksekusi bertahap oleh Institutional Traders.',
      'Memantau metrik eksposur faktor, beta, durasi obligasi, dan Value-at-Risk (VaR) harian.',
    ],
    mechanismDetail: 'Mengirimkan instruksi target portofolio ke Institutional Traders lewat OMS agar slippage di pasar minimal.',
    realWorldExamples: [
      { name: 'BlackRock Portfolio Management', countryOrScope: 'Global', roleNote: 'Tim pengelola portofolio multi-aset & ETF terbesar dunia', brandKey: 'blackrock' },
      { name: 'PIMCO Bond PMs', countryOrScope: 'AS / Global', roleNote: 'Manajer portofolio pendapatan tetap acuan pasar obligasi global', brandKey: 'pimco' },
      { name: 'Vanguard Index PMs', countryOrScope: 'AS', roleNote: 'Manajer portofolio replikasi indeks ekuitas global', brandKey: 'vanguard' },
    ],
  },
  {
    id: 'tax_fund_managers',
    title: 'Fund Managers',
    groupLabel: 'Pengelola Portofolio & Manajer Dana',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_portfolio_fund_mgr',
    logoKind: 'asset_management',
    summary: 'Penanggung jawab utama kinerja reksa dana atau dana investasi berizin, mulai dari strategi pemilihan efek hingga kepatuhan arus kas investor.',
    mainFunctions: [
      'Mengubah arus dana masuk/keluar (subscription & redemption) menjadi transaksi beli/jual aset di bursa.',
      'Mengelola kas dana agar kewajiban pencairan investor (liquidity buffer) selalu terpenuhi tepat waktu.',
      'Berkoordinasi dengan Fund Administrators dan Custodian Banks terkait penghitungan NAV harian.',
    ],
    mechanismDetail: 'Bekerja langsung di atas reksa dana/hedge fund dan mengirim order rebalancing ke Agency & Executing Brokers.',
    realWorldExamples: [
      { name: 'Fidelity Fund Managers', countryOrScope: 'AS', roleNote: 'Pengelola ratusan reksa dana aktif dan sektor global', brandKey: 'fidelity' },
      { name: 'Schroders Fund Teams', countryOrScope: 'Inggris / Indonesia', roleNote: 'Manajer investasi aktif saham & obligasi Asia-Eropa', brandKey: 'schroders' },
      { name: 'Allianz Global Investors', countryOrScope: 'Jerman / Global', roleNote: 'Pengelola dana institusional dan ritel Eropa & Asia', brandKey: 'allianz' },
    ],
  },
  {
    id: 'tax_systematic_funds',
    title: 'Systematic Trading Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_quant_fund',
    logoKind: 'quant_fund',
    summary: 'Dana investasi yang seluruh proses riset sinyal, manajemen risiko, dan eksekusinya dijalankan mengikuti aturan matematis sistematis berulang tanpa diskresi subjektif.',
    mainFunctions: [
      'Menguji hipotesis strategi secara historis (backtesting) di puluhan kelas aset dan siklus makro.',
      'Menjaga disiplin ukuran posisi (position sizing) berbasis target volatilitas otomatis.',
      'Mengirimkan order terjadwal via FIX Engine & Electronic Execution Desks.',
    ],
    mechanismDetail: 'Sinyal sistematis dijalankan langsung lewat jalur API otomatis menuju bursa berjangka dan ekuitas.',
    realWorldExamples: [
      { name: 'Two Sigma', countryOrScope: 'AS', roleNote: 'Pengelola dana sistematis berbasis komputasi terdistribusi', brandKey: 'twosigma' },
      { name: 'Man AHL', countryOrScope: 'Inggris', roleNote: 'Pelopor systematic trading & managed futures di London', brandKey: 'manahl' },
      { name: 'Winton Group', countryOrScope: 'Inggris', roleNote: 'Manajer investasi sistematis berbasis data statistik multi-pasar', brandKey: 'winton' },
    ],
  },
  {
    id: 'tax_global_macro_funds',
    title: 'Global Macro Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_hedge_fund',
    logoKind: 'hedge_fund',
    summary: 'Hedge fund yang mengambil posisi terarah besar pada mata uang, suku bunga, obligasi negara, indeks saham, dan komoditas akibat pergeseran kebijakan Bank Sentral dan geopolitik.',
    mainFunctions: [
      'Menganalisis kebijakan suku bunga The Fed/ECB/BI, inflasi, dan neraca perdagangan antar negara.',
      'Menggerakkan likuiditas besar di pasar FX Spot/Forward, Rates Swaps, dan Futures Indeks.',
      'Memanfaatkan leverage lewat Prime Brokers dan ECN/SEF untuk mengekspresikan pandangan makro.',
    ],
    mechanismDetail: 'Bertransaksi lintas FX Venues, Futures Exchanges, dan Swap Dealers dalam ukuran blok makro.',
    realWorldExamples: [
      { name: 'Bridgewater Associates', countryOrScope: 'AS', roleNote: 'Global macro fund terbesar dunia (strategi Pure Alpha & All Weather)', brandKey: 'bridgewater' },
      { name: 'Citadel Global Fixed Income', countryOrScope: 'Global', roleNote: 'Tim makro & suku bunga aktif di obligasi G10 dunia', brandKey: 'citadel' },
      { name: 'Millennium Macro Pods', countryOrScope: 'Global', roleNote: 'Puluhan tim portfolio manager makro lintas valas & suku bunga', brandKey: 'millennium' },
    ],
  },
  {
    id: 'tax_long_short_equity',
    title: 'Long/Short Equity Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_hedge_fund',
    logoKind: 'hedge_fund',
    summary: 'Dana saham yang membeli saham bernilai murah (Long) sekaligus menjual saham bernilai mahal (Short) melalui fasilitas pinjam saham Prime Broker untuk mengurangi risiko arah pasar umum.',
    mainFunctions: [
      'Menghasilkan alpha dua arah: untung saat saham unggulan naik dan saat saham lemah turun.',
      'Meminjam saham dari Prime Brokerage Desks & Custodian Banks untuk mengeksekusi short-selling.',
      'Melakukan penyesuaian beta portofolio di Bursa Saham & Platform OMS/EMS.',
    ],
    mechanismDetail: 'Order beli/jual saham diteruskan via OMS & Executing Brokers menuju Stock Exchanges (NYSE/Nasdaq/IDX).',
    realWorldExamples: [
      { name: 'Millennium Equities', countryOrScope: 'Global', roleNote: 'Pengelola ratusan buku Long/Short Equity netral sektor', brandKey: 'millennium' },
      { name: 'Citadel Equities', countryOrScope: 'AS / Eropa', roleNote: 'Unit fundamental & kuantitatif Long/Short Equity terkemuka', brandKey: 'citadel' },
      { name: 'D.E. Shaw Equities', countryOrScope: 'Global', roleNote: 'Strategi ekuitas Long/Short hibrida fundamental dan kuantitatif', brandKey: 'deshaw' },
    ],
  },
  {
    id: 'tax_relative_value',
    title: 'Relative Value Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_arbitrage_firm',
    logoKind: 'arbitrage_firm',
    summary: 'Dana yang mencari keuntungan dari ketidaksesuaian harga sementara antara dua instrumen berhubung erat (misalnya obligasi tenor 9 vs 10 tahun, convertible bond vs saham, atau spot vs futures).',
    mainFunctions: [
      'Menyelaraskan kurva imbal hasil obligasi pemerintah dan mempersempit distorsi spread suku bunga.',
      'Menggunakan leverage terukur via repo Treasury Desks untuk memperbesar selisih spread kecil.',
      'Bertransaksi secara sinkron di SEF, Futures Exchanges, dan ECN obligasi.',
    ],
    mechanismDetail: 'Mengirim order multi-leg serentak lewat Prime Broker dan Electronic Platforms agar risiko arah pasar netral.',
    realWorldExamples: [
      { name: 'Citadel Fixed Income RV', countryOrScope: 'Global', roleNote: 'Pemimpin global dalam Fixed Income & Convertible Relative Value', brandKey: 'citadel' },
      { name: 'Millennium Relative Value', countryOrScope: 'Global', roleNote: 'Spesialis arbitrase obligasi negara, basis futures & opsi', brandKey: 'millennium' },
      { name: 'D.E. Shaw Relative Value', countryOrScope: 'AS', roleNote: 'Tim arbitrase volatilitas, obligasi & convertible global', brandKey: 'deshaw' },
    ],
  },
  {
    id: 'tax_event_driven',
    title: 'Event-Driven Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_hedge_fund',
    logoKind: 'hedge_fund',
    summary: 'Dana yang mengambil posisi menjelang dan sesudah aksi korporasi besar seperti merger & akuisisi (merger arbitrage), spin-off divisi usaha, buyback saham, atau restrukturisasi.',
    mainFunctions: [
      'Menyediakan likuiditas bagi pemegang saham yang ingin keluar lebih cepat sebelum merger rampung.',
      'Membeli saham perusahaan target akuisisi sambil melakukan short saham pengakuisisi (spread merger).',
      'Menganalisis persetujuan regulator persaingan usaha sebelum mengeksekusi transaksi blok.',
    ],
    mechanismDetail: 'Menyalurkan transaksi blok saham dan opsi melalui Equity Trading Desks & Institutional Brokers.',
    realWorldExamples: [
      { name: 'Blackstone Alternative', countryOrScope: 'AS', roleNote: 'Alokasi utama ke strategi Event-Driven & aksi korporasi global', brandKey: 'blackstone' },
      { name: 'Millennium Event Pods', countryOrScope: 'Global', roleNote: 'Tim merger arbitrage & special situations di Wall Street & London', brandKey: 'millennium' },
      { name: 'KKR Credit & Special Situations', countryOrScope: 'Global', roleNote: 'Investasi berbasis katalis restrukturisasi perusahaan', brandKey: 'kkr' },
    ],
  },
  {
    id: 'tax_distressed_debt',
    title: 'Distressed Debt Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_private_equity',
    logoKind: 'private_equity',
    summary: 'Dana spesialis yang membeli surat utang perusahaan yang sedang mengalami kesulitan keuangan atau pailit dengan diskon besar untuk direstrukturisasi menjadi ekuitas kendali baru.',
    mainFunctions: [
      'Membeli obligasi dan pinjaman bank berdiskon dari investor institusi yang terpaksa menjual aset bermasalah.',
      'Memimpin proses negosiasi restrukturisasi utang dan pembiayaan kembali perusahaan.',
      'Memberikan likuiditas keluar pada pasar kredit sekunder ketika krisis likuiditas terjadi.',
    ],
    mechanismDetail: 'Bertransaksi melalui Credit Trading Desks, Interdealer Brokers, dan ECN Obligasi seperti MarketAxess.',
    realWorldExamples: [
      { name: 'Apollo Distressed & Credit', countryOrScope: 'AS / Global', roleNote: 'Pemain utama pasar utang tertekan dan pembiayaan penyelamatan korporasi', brandKey: 'apollo' },
      { name: 'KKR Special Situations', countryOrScope: 'Global', roleNote: 'Dana investasi spesialisasi utang restrukturisasi lintas benua', brandKey: 'kkr' },
      { name: 'PIMCO Opportunistic Credit', countryOrScope: 'Global', roleNote: 'Pengelola kredit tertekan dan struktur modal korporasi kompleks', brandKey: 'pimco' },
    ],
  },
  {
    id: 'tax_credit_funds',
    title: 'Credit Funds & Fixed Income Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_asset_management',
    logoKind: 'insurance',
    summary: 'Dana yang berfokus penuh pada instrumen surat utang korporasi berperingkat investasi maupun high-yield (Credit Funds) serta obligasi pemerintah dan sekuritisasi hipotek (Fixed Income Funds).',
    mainFunctions: [
      'Menyalurkan pembiayaan pasar modal langsung kepada perusahaan melalui pembelian obligasi primer & sekunder.',
      'Menyeimbangkan risiko gagal bayar dan durasi suku bunga via Fixed Income & Credit Trading Desks.',
      'Aktif memakai platform RFQ elektronik (Tradeweb/MarketAxess) untuk membandingkan kuotasi dealer.',
    ],
    mechanismDetail: 'Order dikirim lewat OMS menuju Fixed Income Dealers, ECN Obligasi, dan diselesaikan secara DvP di CSD.',
    realWorldExamples: [
      { name: 'PIMCO Total Return', countryOrScope: 'Global', roleNote: 'Salah satu pengelola Fixed Income & Credit Funds terbesar di dunia', brandKey: 'pimco' },
      { name: 'BlackRock Global Credit', countryOrScope: 'Global', roleNote: 'Platform dana obligasi korporasi, high-yield & private credit raksasa', brandKey: 'blackrock' },
      { name: 'Apollo Credit Strategies', countryOrScope: 'AS / Eropa', roleNote: 'Spesialis kredit korporasi institusional & obligasi terstruktur', brandKey: 'apollo' },
    ],
  },
  {
    id: 'tax_currency_funds',
    title: 'Currency Funds (Dana Mata Uang / FX Alpha)',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_cta',
    logoKind: 'fx_venue',
    summary: 'Dana investasi yang mengkhususkan diri pada transaksi valuta asing (carry trade, trend mata uang, volatilitas kurs) guna menangkap selisih suku bunga dan momentum nilai tukar antar negara.',
    mainFunctions: [
      'Mengeksekusi strategi FX Carry Trade (meminjam mata uang berbunga rendah untuk membeli berbunga tinggi).',
      'Menyediakan likuiditas spekulatif dan penyeimbangan nilai wajar kurs di FX Trading Venues & ECN.',
      'Menyelesaikan transaksi lewat Prime Brokers dan CLS Group untuk efisiensi settlement PvP.',
    ],
    mechanismDetail: 'Menyalurkan order lewat Prime Broker & FX ECN menuju Equinix LD4/NY4 dan FX Settlement (CLS).',
    realWorldExamples: [
      { name: 'Bridgewater Currency Alpha', countryOrScope: 'Global', roleNote: 'Pengelolaan eksposur nilai tukar G10 & EM aktif skala miliaran USD', brandKey: 'bridgewater' },
      { name: 'Man AHL FX Programs', countryOrScope: 'London', roleNote: 'Program perdagangan sistematis di puluhan pasangan valuta asing global', brandKey: 'manahl' },
      { name: 'Aspect Currency Funds', countryOrScope: 'Inggris', roleNote: 'Dana spesialis tren makro mata uang Spot, Forward & NDF', brandKey: 'aspect' },
    ],
  },
  {
    id: 'tax_commodity_volatility_funds',
    title: 'Commodity Funds & Volatility Funds',
    groupLabel: 'Strategi Dana Investasi Aktif',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_cta',
    logoKind: 'options_exchange',
    summary: 'Dana tematik yang berspesialisasi di kontrak komoditas fisik/futures (energi, logam, pangan) serta Volatility Funds yang memperdagangkan indeks VIX, variance swap, dan opsi lintas aset.',
    mainFunctions: [
      'Commodity Funds menyerap risiko produsen bahan baku melalui kontrak berjangka CME/ICE/ICDX.',
      'Volatility Funds memperdagangkan perbedaan volatilitas tersirat vs volatilitas terealisasi di bursa opsi.',
      'Bertindak sebagai penyedia proteksi tail-risk bagi portofolio dana pensiun dan asuransi.',
    ],
    mechanismDetail: 'Mengakses Futures & Options Exchanges melalui FCM, Options Trading Desks, dan Aurora/Cboe Data Center.',
    realWorldExamples: [
      { name: 'Citadel Commodities & Vol', countryOrScope: 'Global', roleNote: 'Unit komoditas energi, gas alam & opsi global terkemuka', brandKey: 'citadel' },
      { name: 'Capula / Optiver Vol Strategies', countryOrScope: 'Eropa / Global', roleNote: 'Strategi proteksi volatilitas dan arbitrase indeks derivatif', brandKey: 'optiver' },
      { name: 'Man AHL Commodity', countryOrScope: 'Inggris', roleNote: 'Dana terkelola sektor energi, logam & komoditas pertanian dunia', brandKey: 'manahl' },
    ],
  },

  // ===================== TRADING DESKS (SELL-SIDE & PROPRIETARY) =====================
  {
    id: 'tax_rates_credit_desk',
    title: 'Rates Trading Desks & Credit Trading Desks',
    groupLabel: 'Meja Trading Bank Investasi',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'desk_fixed_income_rates',
    logoKind: 'trading_desk',
    summary: 'Meja khusus pasar suku bunga (Obligasi Pemerintah & Interest Rate Swaps di Rates Desk) serta utang korporasi & CDS (di Credit Desk) yang menjamin likuiditas pasar surat utang dunia.',
    mainFunctions: [
      'Rates Desk menguotasi obligasi pemerintah, Overnight Index Swaps (OIS), dan kurva suku bunga acuan.',
      'Credit Desk menyediakan likuiditas beli/jual obligasi korporasi & Credit Default Swaps (CDS).',
      'Melakukan hedging sisa inventaris di Futures Exchanges (Treasury Futures CME) dan SEF.',
    ],
    mechanismDetail: 'Beroperasi lewat SEF, MTF, dan Interdealer Brokers sebelum dikliringkan di LCH SwapClear atau CME Clearing.',
    realWorldExamples: [
      { name: 'JPMorgan Rates & Credit', countryOrScope: 'Global', roleNote: 'Meja suku bunga dan kredit korporasi teratas secara global', brandKey: 'jpmorgan' },
      { name: 'Goldman Sachs Credit Desk', countryOrScope: 'NY / London', roleNote: 'Pembuat pasar obligasi korporasi, leveraged loan & CDS global', brandKey: 'goldman' },
      { name: 'Barclays Global Rates', countryOrScope: 'London / NY', roleNote: 'Dealer primer utama pasar obligasi pemerintah AS & Eropa', brandKey: 'barclays' },
    ],
  },
  {
    id: 'tax_fx_sales_vs_trading_desk',
    title: 'FX Sales Desks & FX Trading Desks',
    groupLabel: 'Meja Trading Bank Investasi',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'desk_fx_sales_trading',
    logoKind: 'fx_venue',
    summary: 'FX Sales Desks bertugas memahami kebutuhan hedging klien dan menawarkan struktur nilai tukar, sedangkan FX Trading Desks mengelola risiko harga dan eksekusi di antarbank.',
    mainFunctions: [
      'FX Sales Desks menjembatani hubungan klien dengan solusi Spot, Forward, NDF, dan FX Option.',
      'FX Trading Desks menginternalisasi arus order berlawanan antar-nasabah agar spread lebih hemat.',
      'Mengirim sisa risiko bersih ke Foreign Exchange Trading Venues dan Liquidity Providers.',
    ],
    mechanismDetail: 'Aliran dari klien masuk ke Sales lalu dikelola oleh Trading Desk menuju ECN dan CLS Settlement.',
    realWorldExamples: [
      { name: 'CitiFX Institutional Sales', countryOrScope: 'Global', roleNote: 'Tim sales & trading FX korporasi dan manajer aset terluas di dunia', brandKey: 'citi' },
      { name: 'UBS FX Electronic Desk', countryOrScope: 'Zurich / London', roleNote: 'Pengelola algoritma & harga valas otomatis UBS Neo', brandKey: 'ubs' },
      { name: 'Deutsche Bank FX Desk', countryOrScope: 'Frankfurt / London', roleNote: 'Salah satu meja perdagangan valas institusional terkemuka dunia', brandKey: 'deutschebank' },
    ],
  },
  {
    id: 'tax_equity_options_desk',
    title: 'Equity Trading Desks & Options Trading Desks',
    groupLabel: 'Meja Trading Bank Investasi',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'desk_equity_options',
    logoKind: 'options_exchange',
    summary: 'Meja ekuitas memfasilitasi transaksi saham tunai & blok institusi, sementara Options Desks menghitung pricing kompleks kontrak opsi serta mengelola risiko Greeks (Delta, Gamma, Vega).',
    mainFunctions: [
      'Menyediakan kuotasi blok saham instan untuk Fund Managers tanpa mengguncang harga layar.',
      'Merancang struktur opsi pelindung risiko portofolio (collar, put spread) bagi asuransi & dana pensiun.',
      'Melakukan hedging dinamis pada bursa saham dan bursa opsi (Cboe/Eurex).',
    ],
    mechanismDetail: 'Menggunakan akses Direct Market Access dan Bursa Opsi/Saham serta kliring OCC/KPEI.',
    realWorldExamples: [
      { name: 'Morgan Stanley Equity Desk', countryOrScope: 'Global', roleNote: 'Pemimpin global meja ekuitas tunai dan derivatif saham', brandKey: 'morganstanley' },
      { name: 'Goldman Sachs Options Desk', countryOrScope: 'Global', roleNote: 'Meja opsi ekuitas dan indeks bervolume blok raksasa', brandKey: 'goldman' },
      { name: 'BNP Paribas Equity Deriv.', countryOrScope: 'Eropa / Asia', roleNote: 'Pembuat pasar opsi & produk terstruktur saham global', brandKey: 'bnpparibas' },
    ],
  },
  {
    id: 'tax_em_treasury_desk',
    title: 'Emerging Markets Trading Desks & Treasury Trading Desks',
    groupLabel: 'Meja Trading Bank Investasi',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'desk_em_treasury',
    logoKind: 'trading_desk',
    summary: 'EM Desks menangani mata uang & surat utang negara berkembang (termasuk NDF IDR & SBN), sedangkan Treasury Desks bank mengelola likuiditas jangka pendek, Repo, dan cadangan kas bank.',
    mainFunctions: [
      'Menyediakan likuiditas pasangan mata uang negara berkembang dan obligasi lokal kepada investor asing.',
      'Treasury Trading Desks meminjam dan meminjamkan dana tunai overnight via transaksi Repo obligasi.',
      'Menjaga kepatuhan rasio likuiditas bank (LCR) lewat manajemen aset kas bebas risiko.',
    ],
    mechanismDetail: 'Menggunakan jaringan Correspondent/Nostro lokal dan SEF untuk NDF serta repo clearing CCP.',
    realWorldExamples: [
      { name: 'Standard Chartered EM Desk', countryOrScope: 'Asia / Afrika', roleNote: 'Pembuat pasar utama mata uang dan obligasi negara berkembang Asia', brandKey: 'stanchart' },
      { name: 'HSBC Treasury & Markets', countryOrScope: 'Hong Kong / London', roleNote: 'Pengelola pasar uang, repo & mata uang Asia terkemuka', brandKey: 'hsbc' },
      { name: 'Bank Mandiri Treasury Desk', countryOrScope: 'Indonesia', roleNote: 'Meja treasuri terbesar di Indonesia untuk DNDF, FX & SBN', brandKey: 'mandiri' },
    ],
  },
  {
    id: 'tax_electronic_agency_principal_desks',
    title: 'Electronic Execution, Agency & Principal Trading Desks',
    groupLabel: 'Meja Trading Bank Investasi',
    rolePillar: 'transaction_facilitator',
    linkedNodeId: 'desk_electronic_agency',
    logoKind: 'sor_router',
    summary: 'Tiga fungsi eksekusi berbeda: Electronic Execution Desks membangun algo cepat; Agency Desks murni mewakili klien tanpa konflik posisi; Principal Desks memakai neraca modal sendiri untuk menyerap risiko klien.',
    mainFunctions: [
      'Electronic Execution: Mengoptimalkan Smart Order Router dan algoritma eksekusi anti-slippage.',
      'Agency Desk: Mengeksekusi amanat klien dengan komisi murni tanpa pernah bertaruh melawan klien.',
      'Principal Desk: Memberi kepastian harga instan (capital commitment) atas risiko neraca sendiri.',
    ],
    mechanismDetail: 'Agency & Electronic Desks mengarah ke SOR/OMS, sedangkan Principal Desk memproses risiko via FIX/Binary Engine.',
    realWorldExamples: [
      { name: 'Goldman Sachs Electronic / Principal', countryOrScope: 'Global', roleNote: 'Memisahkan meja eksekusi agen elektronik dari buku prinsipal modal', brandKey: 'goldman' },
      { name: 'Citadel Securities Principal', countryOrScope: 'AS', roleNote: 'Meja prinsipal pengakomodasi likuiditas institusi & ritel terbesar AS', brandKey: 'citadel' },
      { name: 'IBKR Agency Desk', countryOrScope: 'Global', roleNote: 'Layanan agency broker elektronik langsung ke bursa resmi', brandKey: 'ibkr' },
    ],
  },
  {
    id: 'tax_hft_quant_desks',
    title: 'High-Frequency Trading Desks & Quantitative Trading Desks',
    groupLabel: 'Meja Algoritmik & Kecepatan Tinggi',
    rolePillar: 'buy_sell_pressure',
    linkedNodeId: 'inst_hft',
    logoKind: 'hft',
    summary: 'Unit trading berteknologi khusus di dalam bank, prop firm, maupun dana kuantitatif yang membangun sinyal statistik jangka sangat pendek (Quant Desk) dan sistem FPGA nanodetik (HFT Desk).',
    mainFunctions: [
      'Quantitative Trading Desks memodelkan pola mikrostruktur antrean order book & sinyal statistik.',
      'High-Frequency Trading Desks mengeksekusi pembatalan dan pembaruan order dalam mikrodetik via FPGA.',
      'Bersaing langsung di Co-Location Data Centers untuk mempertahankan posisi antrean pertama CLOB.',
    ],
    mechanismDetail: 'Menggunakan jalur khusus FIX/Binary Native API (Direct Cross-Connect) menuju Matching Engine tanpa broker ritel.',
    realWorldExamples: [
      { name: 'Hudson River Trading Desks', countryOrScope: 'New York', roleNote: 'Tim quant & HFT penggerak efisiensi buku order ekuitas AS & Eropa', brandKey: 'hrt' },
      { name: 'Jump Trading Desks', countryOrScope: 'Chicago', roleNote: 'Meja HFT & rekayasa latensi ultra-rendah di seluruh dunia', brandKey: 'jump' },
      { name: 'Two Sigma Quant Desks', countryOrScope: 'New York', roleNote: 'Meja trading kuantitatif berbasis AI & pemodelan statistik mendalam', brandKey: 'twosigma' },
    ],
  },

  // ===================== LIQUIDITY PROVIDERS & MARKET MAKERS =====================
  {
    id: 'tax_hf_electronic_mm',
    title: 'High-Frequency Market Makers & Electronic Market Makers',
    groupLabel: 'Penyedia Likuiditas & Pembentuk Harga',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'inst_market_maker',
    logoKind: 'market_maker',
    summary: 'Market-Making Firms modern (Electronic & High-Frequency MM) yang sepenuhnya menggantikan spesialis lantai bursa manusia dengan mesin algoritma yang menguotasi ribuan saham, ETF, dan opsi serentak.',
    mainFunctions: [
      'Menguotasi harga beli/jual otomatis setiap milidetik mengikuti pergerakan aset acuan dan berita ekonomi.',
      'Menjaga pasar ETF selalu selaras dengan nilai bersih komponen sahamnya (ETF creation/redemption).',
      'Mengurangi volatilitas sesaat akibat order besar investor institusi dengan menyerap ketidakseimbangan buku.',
    ],
    mechanismDetail: 'Terhubung via Direct Binary API ke Equinix LD4/NY4, Euronext Optiq, dan CME Aurora untuk memperbarui CLOB.',
    realWorldExamples: [
      { name: 'Virtu Financial', countryOrScope: 'Global', roleNote: 'Electronic market maker di >235 bursa & venue perdagangan dunia', brandKey: 'virtu' },
      { name: 'Citadel Securities', countryOrScope: 'AS', roleNote: 'High-frequency & electronic market maker ekuitas dan opsi terbesar AS', brandKey: 'citadel' },
      { name: 'Optiver', countryOrScope: 'Belanda / Global', roleNote: 'Electronic market maker opsi & indeks utama Eropa, AS, dan APAC', brandKey: 'optiver' },
    ],
  },
  {
    id: 'tax_principal_trading_firms',
    title: 'Principal Trading Firms (PTF) & Market-Making Firms',
    groupLabel: 'Penyedia Likuiditas & Pembentuk Harga',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'inst_prop_firm',
    logoKind: 'prop_firm',
    summary: 'Entitas perdagangan bermodal internal sendiri yang menjadi anggota langsung bursa dan venue elektronik untuk memperdagangkan ekuitas, futures, opsi, dan obligasi serta menyuplai likuiditas global.',
    mainFunctions: [
      'Menyumbang mayoritas likuiditas papan order (resting quotes) di bursa futures dan opsi dunia.',
      'Menyediakan layanan kuotasi langsung kepada manajer aset institusional via platform RFQ elektronik.',
      'Menanggung 100% risiko rugi/laba dari modal ekuitas pribadi perusahaan tanpa uang nasabah luar.',
    ],
    mechanismDetail: 'Mengakses CLOB lewat Binary API dan menyelesaikan posisi di General Clearing Members / CCP.',
    realWorldExamples: [
      { name: 'Jane Street', countryOrScope: 'Global', roleNote: 'PTF dan pembuat pasar ETF serta obligasi korporasi terbesar dunia', brandKey: 'janestreet' },
      { name: 'DRW Trading', countryOrScope: 'Chicago', roleNote: 'Principal trading firm terkemuka di suku bunga, energi & futures', brandKey: 'drw' },
      { name: 'Susquehanna (SIG)', countryOrScope: 'AS / Global', roleNote: 'PTF & market maker opsi terkemuka dengan kapabilitas kuantitatif kuat', brandKey: 'sig' },
    ],
  },
  {
    id: 'tax_specialized_dealers',
    title: 'Foreign Exchange, Securities, Fixed Income, Derivatives & Swap Dealers',
    groupLabel: 'Penyedia Likuiditas & Pembentuk Harga',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'dealer_fx_sec',
    logoKind: 'dealer',
    summary: 'Lima kategori dealer spesialis pasar: FX Dealers (mata uang), Securities Dealers (saham/efek), Fixed Income Dealers (obligasi), Derivatives Dealers (opsi/futures OTC), dan Swap Dealers (IRS/CDS).',
    mainFunctions: [
      'Memberikan kuotasi harga dua sisi di pasar OTC maupun lelang surat utang primer.',
      'Menahan efek atau kontrak derivatif di neraca sementara waktu hingga menemukan pembeli/penjual lain.',
      'Wajib mematuhi aturan modal ketat (Basel III) serta kliring CCP dan pelaporan Trade Repository.',
    ],
    mechanismDetail: 'Berinteraksi dengan klien via ECN/SEF/MTF serta antar-dealer melalui Interdealer Brokers.',
    realWorldExamples: [
      { name: 'JPMorgan Dealers', countryOrScope: 'Global', roleNote: 'Primary dealer obligasi, swap dealer & FX dealer terkemuka dunia', brandKey: 'jpmorgan' },
      { name: 'Goldman Sachs Dealers', countryOrScope: 'Global', roleNote: 'Securities, derivatives & swap dealer institusional global', brandKey: 'goldman' },
      { name: 'Deutsche Bank Dealers', countryOrScope: 'Eropa / Global', roleNote: 'Dealer utama FX dan surat utang negara kawasan Euro', brandKey: 'deutschebank' },
    ],
  },
  {
    id: 'tax_interbank_dealers',
    title: 'Interbank Dealers (Dealer Antarbank)',
    groupLabel: 'Penyedia Likuiditas & Pembentuk Harga',
    rolePillar: 'liquidity_provider',
    linkedNodeId: 'dealer_fx_sec',
    logoKind: 'commercial_bank',
    summary: 'Jaringan dealer di dalam bank komersial dan investasi besar yang saling bertransaksi satu sama lain (pasar antarbank) untuk membentuk kurs dasar valas dan suku bunga pasar uang global.',
    mainFunctions: [
      'Menyeimbangkan kelebihan atau kekurangan likuiditas valas dan kas antarbank secara real-time.',
      'Membentuk harga referensi pasar antarbank pada Foreign Exchange Trading Venues (EBS/LSEG).',
      'Menyelesaikan transaksi antarbank melalui CLS Bank (PvP) dan jaringan Nostro/Vostro.',
    ],
    mechanismDetail: 'Bertransaksi langsung antar-bank di FX ECN/Venues serta melalui Interdealer Brokers seperti TP ICAP dan BGC.',
    realWorldExamples: [
      { name: 'Citibank Interbank FX', countryOrScope: 'Global', roleNote: 'Dealer antarbank dengan konektivitas mata uang terbanyak dunia', brandKey: 'citi' },
      { name: 'HSBC Interbank Treasury', countryOrScope: 'London / HK', roleNote: 'Pemain kunci pasar uang dan valas antarbank Asia–Eropa', brandKey: 'hsbc' },
      { name: 'UBS Interbank Dealing', countryOrScope: 'Zurich / Global', roleNote: 'Penyedia likuiditas antarbank utama untuk FX dan logam mulia', brandKey: 'ubs' },
    ],
  },

  // ===================== INFRASTRUKTUR PASCA-TRANSAKSI & PENYELESAIAN =====================
  {
    id: 'tax_clearing_ccp_detail',
    title: 'Clearing Houses & Central Counterparties (CCP)',
    groupLabel: 'Pasca-Transaksi: Kliring & Penjaminan',
    rolePillar: 'transaction_facilitator',
    linkedNodeId: 'clearing_ccp',
    logoKind: 'ich',
    summary: 'Clearing Houses memproses verifikasi serta rekonsiliasi pasca-perdagangan, sementara Central Counterparties (CCP) melangkah lebih jauh dengan mengambil alih kontrak hukum secara novasi agar kegagalan satu anggota tidak menular.',
    mainFunctions: [
      'Novasi: Mengganti kontrak 1-lawan-1 asli menjadi 2 kontrak terpisah melawan CCP.',
      'Multilateral Netting: Menggabungkan ribuan transaksi harian menjadi 1 kewajiban bersih per aset & dana.',
      'Mengumpulkan Initial Margin & Variation Margin harian (Mark-to-Market) untuk menjamin pembayaran.',
    ],
    mechanismDetail: 'Berada tepat setelah Matching Engine/Bursa/SEF, lalu mengirim hasil bersih ke CSD dan Settlement Banks.',
    realWorldExamples: [
      { name: 'Indonesia Clearing House (ICH)', countryOrScope: 'Indonesia', roleNote: 'CCP resmi pasar berjangka komoditas & derivatif ICDX Indonesia', brandKey: 'ich' },
      { name: 'LCH (London Clearing House)', countryOrScope: 'Inggris / Global', roleNote: 'CCP global pengkliring ratusan triliun nilai swap suku bunga dunia', brandKey: 'lch' },
      { name: 'Eurex / CME Clearing', countryOrScope: 'Eropa & AS', roleNote: 'CCP derivatif berjangka, opsi & repo terintegrasi terkemuka', brandKey: 'eurex' },
    ],
  },
  {
    id: 'tax_settlement_payment_systems',
    title: 'Settlement Systems, Payment Systems & Payment Clearing Systems',
    groupLabel: 'Pasca-Transaksi: Sistem Pembayaran & Settlement',
    rolePillar: 'transaction_facilitator',
    linkedNodeId: 'settlement_bank',
    logoKind: 'settlement_bank',
    summary: 'Keseluruhan infrastruktur jaringan kliring dan penyelesaian tunai (Payment Clearing Systems untuk netting transfer antarbank, Payment Systems / RTGS untuk transfer dana final, serta Securities Settlement Systems untuk pemindahbukuan efek DvP).',
    mainFunctions: [
      'Payment Clearing Systems: Mengumpulkan instruksi pembayaran antarbank lalu menghitung kewajiban bersihnya.',
      'Payment Systems (RTGS): Memindahkan dana tunai secara real-time di rekening bank sentral dengan finalitas hukum penuh.',
      'Settlement Systems: Menjamin perpindahan efek di CSD terjadi beriringan dengan perpindahan uang di Settlement Bank.',
    ],
    mechanismDetail: 'Bekerja serempak dengan CSD/SSS, Settlement Banks, dan Correspondent Banks untuk menuntaskan kewajiban transaksi.',
    realWorldExamples: [
      { name: 'BI-RTGS / SKNBI / BI-FAST', countryOrScope: 'Indonesia', roleNote: 'Sistem pembayaran dan penyelesaian dana resmi Bank Indonesia', brandKey: 'bi' },
      { name: 'Fedwire & CHIPS', countryOrScope: 'Amerika Serikat', roleNote: 'Sistem RTGS Federal Reserve dan sistem kliring pembayaran USD besar', brandKey: 'fed' },
      { name: 'SWIFT / TARGET2 (ECB)', countryOrScope: 'Eropa / Global', roleNote: 'Infrastruktur pesan pembayaran lintas negara dan RTGS Bank Sentral Eropa', brandKey: 'swift' },
    ],
  },
  {
    id: 'tax_csd_sss_detail',
    title: 'Central Securities Depositories (CSD) & Securities Settlement Systems (SSS)',
    groupLabel: 'Pasca-Transaksi: Kustodi Sentral & Efek',
    rolePillar: 'transaction_facilitator',
    linkedNodeId: 'csd_sss',
    logoKind: 'csd',
    summary: 'CSD berperan sebagai brankas pencatatan kepemilikan tertinggi atas seluruh efek (saham & obligasi tanpa warkat), sedangkan SSS adalah sistem pemrosesan pemindahbukuan efek antar rekening peserta berbasis DvP.',
    mainFunctions: [
      'Menjaga keaslian total jumlah efek beredar (notary function) agar tidak pernah terjadi saham ganda.',
      'Memindahbukukan saham dari rekening penjual ke pembeli tepat pada T+1 / T+2 saat dana diterima (DvP).',
      'Menyalurkan dividen, bunga obligasi, dan hak suara RUPS kepada pemilik tercatat melalui Custodian Banks.',
    ],
    mechanismDetail: 'Menerima instruksi bersih dari CCP maupun pasar obligasi OTC lalu memperbarui catatan kepemilikan resmi.',
    realWorldExamples: [
      { name: 'DTCC (DTC)', countryOrScope: 'Amerika Serikat', roleNote: 'CSD terbesar di dunia penyimpan efek senilai >$85 Triliun', brandKey: 'dtcc' },
      { name: 'Euroclear Bank', countryOrScope: 'Belgia / Global', roleNote: 'ICSD utama tempat settlement obligasi internasional dan saham Eropa', brandKey: 'euroclear' },
      { name: 'KSEI (Indonesia)', countryOrScope: 'Indonesia', roleNote: 'Lembaga penyimpanan & penyelesaian sentral pasar modal Indonesia', brandKey: 'idx' },
    ],
  },
];

export function getAllMarketTaxonomyEntries(): MarketTaxonomyEntry[] {
  const fromNodes: MarketTaxonomyEntry[] = NETWORK_NODES.map((node) => ({
    id: `node_${node.id}`,
    title: node.title,
    groupLabel:
      node.category === 'trading_desk'
        ? 'Meja Trading Institusi & Bank'
        : node.category === 'post_trade_clearing' ||
            node.category === 'post_trade_banking' ||
            node.category === 'post_trade_oversight'
          ? 'Pasca-Transaksi, Kliring, Kustodi & Settlement'
          : node.category === 'trading_platform' || node.category === 'routing_infra'
            ? 'Platform Perdagangan & Smart Routing'
            : node.category === 'exchange_venue' ||
                node.category === 'core_clob' ||
                node.category === 'core_matching'
              ? 'Mesin Pencocokan & Bursa Tujuan'
              : node.category === 'datacenter'
                ? 'Data Center Co-Location Global'
                : node.category === 'sovereign_regulator'
                  ? 'Bank Sentral, Negara & Regulator'
                  : 'Pelaku Pasar & Perantara Utama',
    rolePillar: node.rolePillar,
    linkedNodeId: node.id,
    logoKind: node.logoKind,
    summary: node.summary,
    mainFunctions: node.mainFunctions,
    mechanismDetail: node.mechanismDetail,
    realWorldExamples: node.realWorldExamples,
  }));

  return [...fromNodes, ...SPECIALIZED_TAXONOMY_ENTRIES];
}
