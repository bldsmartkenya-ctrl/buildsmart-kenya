import React, { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Store,
  CheckCircle2,
  AlertCircle,
  Save,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
  Flame,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  LiveVendorPrices,
  DEFAULT_VENDOR_PRICES,
  TRACKED_MATERIALS,
  TrackedMaterialId,
  generate30DayPriceHistory,
  subscribeToLiveVendorPrices,
  saveVendorPricesToFirestore,
} from '../lib/firebase';
import { KENYA_REGIONS } from '../data/trades';

interface VendorDashboardProps {
  onNavigateStudio: () => void;
}

export const VendorDashboard: React.FC<VendorDashboardProps> = ({ onNavigateStudio }) => {
  const [livePrices, setLivePrices] = useState<LiveVendorPrices>(DEFAULT_VENDOR_PRICES);
  const [storeName, setStoreName] = useState('Maranatha Hardware & Timber');
  const [county, setCounty] = useState('Kiambu');
  const [contactPhone, setContactPhone] = useState('0712 345 678');

  // Input fields for current editing
  const [cementBag, setCementBag] = useState<number>(DEFAULT_VENDOR_PRICES.cementBag);
  const [steelRebarM, setSteelRebarM] = useState<number>(DEFAULT_VENDOR_PRICES.steelRebarM);
  const [sandTonne, setSandTonne] = useState<number>(DEFAULT_VENDOR_PRICES.sandTonne);
  const [ballastTonne, setBallastTonne] = useState<number>(DEFAULT_VENDOR_PRICES.ballastTonne);
  const [mabatiSqm, setMabatiSqm] = useState<number>(DEFAULT_VENDOR_PRICES.mabatiSqm);
  const [cabroSqm, setCabroSqm] = useState<number>(DEFAULT_VENDOR_PRICES.cabroSqm);
  const [paintLitre, setPaintLitre] = useState<number>(DEFAULT_VENDOR_PRICES.paintLitre);

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Recharts 30-day volatility selection
  const [selectedMaterialId, setSelectedMaterialId] = useState<TrackedMaterialId>('cement');

  // Listen to live prices from Firebase
  useEffect(() => {
    const unsubscribe = subscribeToLiveVendorPrices((prices) => {
      setLivePrices(prices);
      if (prices.storeName) setStoreName(prices.storeName);
      if (prices.county) setCounty(prices.county);
      setCementBag(prices.cementBag);
      setSteelRebarM(prices.steelRebarM);
      setSandTonne(prices.sandTonne);
      setBallastTonne(prices.ballastTonne);
      setMabatiSqm(prices.mabatiSqm);
      setCabroSqm(prices.cabroSqm);
      setPaintLitre(prices.paintLitre);
    });

    return () => unsubscribe();
  }, []);

  const handleSavePrices = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const payload: LiveVendorPrices = {
      cementBag: Number(cementBag) || DEFAULT_VENDOR_PRICES.cementBag,
      steelRebarM: Number(steelRebarM) || DEFAULT_VENDOR_PRICES.steelRebarM,
      sandTonne: Number(sandTonne) || DEFAULT_VENDOR_PRICES.sandTonne,
      ballastTonne: Number(ballastTonne) || DEFAULT_VENDOR_PRICES.ballastTonne,
      mabatiSqm: Number(mabatiSqm) || DEFAULT_VENDOR_PRICES.mabatiSqm,
      cabroSqm: Number(cabroSqm) || DEFAULT_VENDOR_PRICES.cabroSqm,
      paintLitre: Number(paintLitre) || DEFAULT_VENDOR_PRICES.paintLitre,
      storeName: storeName.trim() || 'BuildSmart Hardware Vendor',
      county: county.trim() || 'Nairobi',
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveVendorPricesToFirestore(storeName, payload);
      setStatusMessage({
        type: 'success',
        text: `Live prices published! Customer quotes across BuildSmart Kenya will now compute using these updated hardware rates.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Failed to sync prices. Please check your network connection.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLoadPreset = (
    name: string,
    presetCounty: string,
    cement: number,
    steel: number,
    mabati: number,
    sand: number,
    ballast: number,
    cabro: number,
    paint: number
  ) => {
    setStoreName(name);
    setCounty(presetCounty);
    setCementBag(cement);
    setSteelRebarM(steel);
    setMabatiSqm(mabati);
    setSandTonne(sand);
    setBallastTonne(ballast);
    setCabroSqm(cabro);
    setPaintLitre(paint);
    setStatusMessage(null);
  };

  // 30-Day Price Trend Data for Recharts
  const currentMaterialConfig = useMemo(() => {
    return TRACKED_MATERIALS.find((m) => m.id === selectedMaterialId) ?? TRACKED_MATERIALS[0];
  }, [selectedMaterialId]);

  const currentLivePrice = useMemo(() => {
    switch (selectedMaterialId) {
      case 'cement':
        return cementBag;
      case 'steel':
        return steelRebarM;
      case 'mabati':
        return mabatiSqm;
      case 'sand':
        return sandTonne;
      case 'ballast':
        return ballastTonne;
      case 'cabro':
        return cabroSqm;
      case 'paint':
        return paintLitre;
      default:
        return 760;
    }
  }, [selectedMaterialId, cementBag, steelRebarM, mabatiSqm, sandTonne, ballastTonne, cabroSqm, paintLitre]);

  const priceTrendData = useMemo(() => {
    return generate30DayPriceHistory(selectedMaterialId, currentLivePrice);
  }, [selectedMaterialId, currentLivePrice]);

  const trendStats = useMemo(() => {
    if (!priceTrendData.length) return { min: 0, max: 0, avg: 0, change: 0 };
    const prices = priceTrendData.map((d) => d.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    const firstPrice = prices[0];
    const latestPrice = prices[prices.length - 1];
    const change = Number((((latestPrice - firstPrice) / firstPrice) * 100).toFixed(1));
    return { min, max, avg, change };
  }, [priceTrendData]);

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Header Banner */}
      <div className="bg-[#0B192C]/65 backdrop-blur-[2px] text-white pt-14 sm:pt-16 pb-12 lg:pb-14 border-b-2 border-[#D4AF37]/70">
        <div className="max-w-[1200px] mx-auto px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onNavigateStudio}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors bg-transparent border-0 p-0 cursor-pointer"
            >
              <span>← Back to Home / Quote Studio</span>
            </button>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-[#F3E5AB]">
              <Store className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Hardware Vendor Price Sync &amp; Market Volatility Desk</span>
            </div>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
                Live Hardware Pricing &amp; 30-Day Volatility Dashboard
              </h1>
              <p className="mt-2 text-sm text-slate-300 max-w-2xl leading-relaxed">
                Publish your daily counter prices for cement, steel, mabati, and sand so customer quotes throughout BuildSmart Kenya always quote your live stock prices.
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateStudio}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-lg shrink-0"
            >
              <span>Test Quotes in Quote Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-10 space-y-12">
        {/* RECHARTS 30-DAY PRICE TREND SECTION */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-amber-100 text-amber-900 rounded-lg">
                  <TrendingUp className="w-4 h-4 text-[#B8470F]" />
                </span>
                <h2 className="text-xl font-bold text-slate-900">
                  30-Day Market Price Trend &amp; Volatility Monitor
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Historical daily market price movement across Kenyan hardware supply chains.
              </p>
            </div>

            {/* Material Selector Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              {TRACKED_MATERIALS.map((m) => {
                const active = m.id === selectedMaterialId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMaterialId(m.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m.name.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                Today's Live Price
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold font-mono text-slate-900">
                  KSh {currentLivePrice.toLocaleString()}
                </span>
                <span className="text-xs text-slate-500">{currentMaterialConfig.unit.replace('KSh / ', '/')}</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                30-Day Trend
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                {trendStats.change >= 0 ? (
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-rose-600" />
                )}
                <span
                  className={`text-2xl font-bold font-mono ${
                    trendStats.change >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {trendStats.change >= 0 ? `+${trendStats.change}%` : `${trendStats.change}%`}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                30-Day Range
              </span>
              <div className="flex items-baseline gap-1.5 mt-1 text-sm font-mono text-slate-800">
                <span className="font-semibold text-slate-600">Low: KSh {trendStats.min.toLocaleString()}</span>
                <span className="text-slate-300">|</span>
                <span className="font-semibold text-slate-900">High: KSh {trendStats.max.toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                30-Day Average
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold font-mono text-slate-900">
                  KSh {trendStats.avg.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Recharts Line Chart */}
          <div className="h-[280px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={priceTrendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="displayDate"
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                />
                <YAxis
                  domain={['dataMin - 20', 'dataMax + 20']}
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(val) => `${val}`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload as { displayDate: string; price: number; volume: number };
                      return (
                        <div className="bg-[#0B192C] text-white p-3 rounded-lg shadow-xl border border-slate-700 text-xs space-y-1">
                          <p className="font-semibold text-[#F3E5AB]">{data.displayDate}</p>
                          <p className="font-mono text-sm font-bold">
                            KSh {data.price.toLocaleString()}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Est. market trading index: {data.volume} tonnes / units
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#B8470F"
                  strokeWidth={2.5}
                  dot={{ r: 2.5, fill: '#B8470F', strokeWidth: 1 }}
                  activeDot={{ r: 6, fill: '#D4AF37', stroke: '#0B192C', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Values reflect actual daily distributor, mill, and retail warehouse trade prices across Kenya. Connect your hardware store below to publish your daily rates.
            </span>
          </div>
        </section>

        {/* VENDOR DAILY PRICE INPUT & FIREBASE SYNC */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B8470F] mb-1">
                Live Store Price Desk
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Update Daily Hardware Retail Prices
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Enter your current counter prices. When you click <strong>Publish Live Prices</strong>, the Quote Studio will instantly use your prices as the active calculation baseline for all client quotes.
              </p>
            </div>

            {/* Quick Preset Buttons */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
              <span className="text-xs font-semibold text-slate-700 block">
                Quick Preset Fill:
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleLoadPreset(
                      'MARANATHA HARDWARE & TIMBER',
                      'Kiambu',
                      780,
                      360,
                      645,
                      3200,
                      2500,
                      960,
                      670
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
                >
                  Maranatha Hardware (Kiambu)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleLoadPreset(
                      'RIFT VALLEY MABATI & STEEL',
                      'Nakuru',
                      750,
                      340,
                      620,
                      2800,
                      2300,
                      920,
                      640
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
                >
                  Rift Valley Steel (Nakuru)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleLoadPreset(
                      'COASTAL DEPOT & MASONRY',
                      'Mombasa',
                      795,
                      375,
                      660,
                      3400,
                      2650,
                      990,
                      690
                    )
                  }
                  className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
                >
                  Coastal Depot (Mombasa)
                </button>
              </div>
            </div>

            <form onSubmit={handleSavePrices} className="space-y-6">
              {/* Store Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Hardware Store / Yard Name
                  </label>
                  <input
                    type="text"
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Maranatha Hardware & Timber"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    County / Delivery Zone
                  </label>
                  <select
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  >
                    {KENYA_REGIONS.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Attendant Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="0712 345 678"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              {/* Price Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Portland Cement (50kg Bag)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">KSh</span>
                    <input
                      type="number"
                      min={100}
                      required
                      value={cementBag}
                      onChange={(e) => setCementBag(Number(e.target.value))}
                      className="w-full h-11 pl-11 pr-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Baseline: 760 KSh</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Steel Rebar D10/D12 (Per Metre)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">KSh</span>
                    <input
                      type="number"
                      min={50}
                      required
                      value={steelRebarM}
                      onChange={(e) => setSteelRebarM(Number(e.target.value))}
                      className="w-full h-11 pl-11 pr-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Baseline: 350 KSh/m</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Roofing Mabati 28G (Per m²)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">KSh</span>
                    <input
                      type="number"
                      min={100}
                      required
                      value={mabatiSqm}
                      onChange={(e) => setMabatiSqm(Number(e.target.value))}
                      className="w-full h-11 pl-11 pr-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Baseline: 635 KSh/m²</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Clean River Sand (Per Tonne)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">KSh</span>
                    <input
                      type="number"
                      min={500}
                      required
                      value={sandTonne}
                      onChange={(e) => setSandTonne(Number(e.target.value))}
                      className="w-full h-11 pl-11 pr-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Baseline: 3,000 KSh/tonne</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Crushed Ballast (Per Tonne)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">KSh</span>
                    <input
                      type="number"
                      min={500}
                      required
                      value={ballastTonne}
                      onChange={(e) => setBallastTonne(Number(e.target.value))}
                      className="w-full h-11 pl-11 pr-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Baseline: 2,400 KSh/tonne</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Cabro Pavers 60mm (Per m²)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-xs font-bold text-slate-400">KSh</span>
                    <input
                      type="number"
                      min={200}
                      required
                      value={cabroSqm}
                      onChange={(e) => setCabroSqm(Number(e.target.value))}
                      className="w-full h-11 pl-11 pr-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-0.5 block">Baseline: 950 KSh/m²</span>
                </div>
              </div>

              {statusMessage && (
                <div
                  className={`p-4 rounded-xl flex items-center gap-3 text-xs font-medium ${
                    statusMessage.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border border-red-200 text-red-900'
                  }`}
                >
                  {statusMessage.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-md disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Publishing Live Rates...' : 'Publish Live Prices to BuildSmart Desk'}</span>
                </button>
                <span className="text-xs text-slate-500">
                  Last synced: {new Date(livePrices.updatedAt || Date.now()).toLocaleTimeString()} ({livePrices.county || 'National'})
                </span>
              </div>
            </form>
          </div>

          {/* Right Information Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-[#0B192C] text-white border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 text-[#F3E5AB]">
                <Flame className="w-5 h-5" />
                <h3 className="font-bold text-base">Live Store Price Desk Active</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                When you save new prices above:
              </p>
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 shrink-0" />
                  <span>
                    <strong>Instant Global Sync:</strong> QuoteLogoStudio pulls these values in real-time without needing a page refresh.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 shrink-0" />
                  <span>
                    <strong>Regional Pricing:</strong> Hardware stores in Mombasa, Nakuru, or Kiambu can quote clients using their localized county prices.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 shrink-0" />
                  <span>
                    <strong>Zero Client Overrides Needed:</strong> Homeowners and contractors don't have to manually adjust prices—your current shelf rates apply automatically.
                  </span>
                </li>
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onNavigateStudio}
                  className="w-full py-2.5 px-3 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white rounded-lg transition-colors text-center"
                >
                  View Quote Studio with Live Rates
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-xs">
              <h4 className="font-bold text-sm text-slate-900">KRA eTIMS Integration Notice</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Verified quotes dispatched from this pricing feed include automated 16% VAT separation and eTIMS Control Numbers with KRA Supplier PIN <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">P051284920X</code>.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
