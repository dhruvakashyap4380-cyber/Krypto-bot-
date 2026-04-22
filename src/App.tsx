import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Lock, Unlock, Rocket, Activity, Settings, TrendingUp, TrendingDown, DollarSign, AlertTriangle, Play, Square, MessageSquare, History } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import axios from "axios";
import { format } from "date-fns";
import { TechnicalAnalysis } from "./lib/ta";
import { BotSettings, BotState, Trade, Candle, Timeframe } from "./types";
import TradingChart from "./components/TradingChart";
import TradeHistory from "./components/TradeHistory";
import BotSettingsPanel from "./components/BotSettingsPanel";
import AISnrAssistant from "./components/AISnrAssistant";

const INITIAL_SETTINGS: BotSettings = {
  dailyTarget: 200,
  maxLossesPerDay: 5,
  tradeAmount: 100,
  passkey: "1234", // Default passkey
  apiKey: "",
  apiSecret: "",
  selectedSymbol: "BTCUSDT",
  timeframe: "1m",
};

const INITIAL_STATE: BotState = {
  isRunning: false,
  dailyProfit: 0,
  todayLosses: 0,
  isLocked: true,
};

export default function App() {
  const [settings, setSettings] = useState<BotSettings>(INITIAL_SETTINGS);
  const [state, setState] = useState<BotState>(INITIAL_STATE);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [candles, setCandles] = useState<Candle[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "settings" | "history" | "ai">("dashboard");
  const [price, setPrice] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  // Time in IST
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const istTime = useMemo(() => {
    return currentTime.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  }, [currentTime]);

  const fetchCandles = useCallback(async () => {
    try {
      const response = await axios.get("/api/binance/klines", {
        params: {
          symbol: settings.selectedSymbol,
          interval: settings.timeframe,
          limit: 100,
        },
      });
      const formattedCandles: Candle[] = response.data.map((c: any) => ({
        time: c[0] / 1000,
        open: parseFloat(c[1]),
        high: parseFloat(c[2]),
        low: parseFloat(c[3]),
        close: parseFloat(c[4]),
        volume: parseFloat(c[5]),
      }));
      setCandles(formattedCandles);
      if (formattedCandles.length > 0) {
        setPrice(formattedCandles[formattedCandles.length - 1].close);
      }
    } catch (err) {
      setError("Failed to fetch market data");
    }
  }, [settings.selectedSymbol, settings.timeframe]);

  useEffect(() => {
    if (!state.isLocked) {
      fetchCandles();
      const interval = setInterval(fetchCandles, 5000);
      return () => clearInterval(interval);
    }
  }, [state.isLocked, fetchCandles]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput === settings.passkey) {
      setState(prev => ({ ...prev, isLocked: false }));
      setError(null);
    } else {
      setError("Invalid Passkey");
    }
  };

  const toggleBot = () => {
    setState(prev => ({ ...prev, isRunning: !prev.isRunning }));
  };

  useEffect(() => {
    if (!state.isLocked && state.isRunning && candles.length >= 50) {
      const analysis = TechnicalAnalysis.analyze(candles);
      
      if (state.todayLosses >= settings.maxLossesPerDay) {
        setState(s => ({ ...s, isRunning: false }));
        setError("Max daily losses reached. Bot auto-shutting down.");
        return;
      }
      
      if (state.dailyProfit >= settings.dailyTarget) {
        setState(s => ({ ...s, isRunning: false }));
        setError("Daily target reached! Bot auto-shutting down.");
        return;
      }

      const openTradeExists = trades.some(t => t.status === 'OPEN');
      if (analysis.overallSignal === 'BUY' && !openTradeExists) {
        setTrades(prev => [{
          id: Math.random().toString(36).substr(2, 9),
          symbol: settings.selectedSymbol,
          type: "BUY",
          entryPrice: price,
          timestamp: Date.now(),
          status: "OPEN",
        }, ...prev]);
      } else if (analysis.overallSignal === 'SELL' && !openTradeExists) {
        setTrades(prev => [{
          id: Math.random().toString(36).substr(2, 9),
          symbol: settings.selectedSymbol,
          type: "SELL",
          entryPrice: price,
          timestamp: Date.now(),
          status: "OPEN",
        }, ...prev]);
      }

      const openTrade = trades.find(t => t.status === 'OPEN');
      if (openTrade) {
        const profitPct = openTrade.type === 'BUY' 
          ? (price - openTrade.entryPrice) / openTrade.entryPrice 
          : (openTrade.entryPrice - price) / openTrade.entryPrice;
        
        const profitUsd = settings.tradeAmount * profitPct;

        if (profitPct > 0.005 || profitPct < -0.003) {
          setTrades(prev => prev.map(t => t.id === openTrade.id ? {
            ...openTrade,
            status: "CLOSED",
            exitPrice: price,
            result: profitUsd > 0 ? "PROFIT" : "LOSS",
            profit: profitUsd,
          } : t));
          setState(s => ({
            ...s,
            dailyProfit: s.dailyProfit + profitUsd,
            todayLosses: profitUsd < 0 ? s.todayLosses + 1 : s.todayLosses
          }));
        }
      }
    }
  }, [candles, state.isRunning, state.isLocked, settings.selectedSymbol, price, settings.maxLossesPerDay, settings.dailyTarget, settings.tradeAmount, trades.length]);

  if (state.isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md panel border border-brand-border p-8 rounded-2xl shadow-2xl space-y-6"
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="bg-brand-accent/20 p-4 rounded-full">
              <Lock className="w-8 h-8 text-brand-accent" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-brand-accent">KRYPTO.BOT</h2>
            <p className="text-brand-muted text-sm text-center">SECURE ENCRYPTION ACTIVE</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input 
                type="password"
                className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors text-center text-2xl tracking-[1em]"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                autoFocus
              />
            </div>
            {error && <p className="text-brand-danger text-sm text-center font-bold">{error}</p>}
            <button 
              type="submit"
              className="w-full bg-brand-accent hover:bg-brand-accent/90 text-white font-bold py-3 rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-[0.98] uppercase tracking-widest text-xs"
            >
              <span>Unlock Terminal</span>
              <Unlock className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col font-sans bg-brand-bg">
      <div className="flex-1 grid grid-cols-[240px_1fr_280px] grid-rows-[60px_1fr_200px] h-full gap-px bg-brand-border">
        {/* Header */}
        <header className="col-span-full header-bg flex items-center justify-between px-4 z-20">
          <div className="flex items-center space-x-6">
            <span className="font-black text-xl tracking-tighter text-brand-accent cursor-pointer" onClick={() => setActiveTab("dashboard")}>KRYPTO.BOT</span>
            <div className="flex items-center space-x-0">
              <div className="px-5 border-r border-brand-border flex flex-col items-start">
                <span className="text-[10px] text-brand-muted uppercase font-bold tracking-wider leading-none">Market Time (IST)</span>
                <span className="text-sm font-mono font-semibold mt-1">{istTime}</span>
              </div>
              <div className="px-5 border-r border-brand-border flex flex-col items-start">
                <span className="text-[10px] text-brand-muted uppercase font-bold tracking-wider leading-none">Daily Target</span>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className="text-sm font-bold">${state.dailyProfit.toFixed(2)}</span>
                  <span className="text-[10px] text-brand-muted">/ ${settings.dailyTarget.toFixed(2)}</span>
                </div>
              </div>
              <div className="px-5 flex flex-col items-start">
                <span className="text-[10px] text-brand-muted uppercase font-bold tracking-wider leading-none">Daily Losses</span>
                <div className="flex items-baseline space-x-1 mt-1">
                  <span className={`text-sm font-bold ${state.todayLosses > settings.maxLossesPerDay / 2 ? 'text-brand-danger' : ''}`}>{state.todayLosses}</span>
                  <span className="text-[10px] text-brand-muted">/ {settings.maxLossesPerDay}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="tag tag-green">Secure Passkey Active</span>
            <button 
              onClick={toggleBot}
              className={`px-6 py-2 rounded font-bold text-xs uppercase tracking-widest transition-all ${state.isRunning ? 'bg-brand-success text-white' : 'bg-brand-border text-brand-muted hover:text-brand-text'}`}
            >
              SCALPER MODE: {state.isRunning ? 'ON' : 'OFF'}
            </button>
            <button onClick={() => setActiveTab("settings")} className={`p-2 rounded hover:bg-brand-border transition-colors ${activeTab === 'settings' ? 'text-brand-accent' : 'text-brand-muted'}`}>
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Sidebar */}
        <aside className="row-start-2 row-end-4 bg-brand-bg flex flex-col p-4 z-10">
          <div className="mb-6">
            <h3 className="text-[10px] text-brand-muted uppercase font-bold tracking-widest mb-4">Currency Pairs</h3>
            <div className="space-y-1">
              {["BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "ADAUSDT"].map((pair) => (
                <div 
                  key={pair}
                  onClick={() => setSettings(s => ({ ...s, selectedSymbol: pair }))}
                  className={`pair-row ${settings.selectedSymbol === pair ? 'active' : ''}`}
                >
                  <span className="text-sm font-medium">{pair.replace("USDT", "/USDT")}</span>
                  <span className={`font-mono text-xs ${settings.selectedSymbol === pair ? 'text-brand-success' : 'text-brand-muted'}`}>
                    {settings.selectedSymbol === pair ? `$${price.toFixed(2)}` : 'Active'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto">
            <h3 className="text-[10px] text-brand-muted uppercase font-bold tracking-widest mb-4">Broker API</h3>
            <div className="bg-brand-header p-3 rounded border border-brand-border">
              <div className="text-[10px] font-mono text-brand-muted opacity-60">API: {settings.apiKey ? `****${settings.apiKey.slice(-4)}` : 'NOT SET'}</div>
              <div className="text-[10px] font-mono text-brand-muted opacity-60 mt-1">Secret: •••••••••••</div>
              <button 
                onClick={() => setActiveTab("settings")}
                className="text-[10px] text-brand-accent font-bold mt-2 hover:underline flex items-center space-x-1"
              >
                <span>Configure Keys</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main View Area */}
        <main className="col-start-2 col-end-3 bg-brand-bg p-px overflow-hidden flex flex-col relative">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                key="error-popup"
                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="m-4 p-3 bg-brand-danger/10 border border-brand-danger/20 rounded flex items-center space-x-3 text-brand-danger z-50 absolute top-0 left-0 right-0"
              >
                <AlertTriangle className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase">{error}</span>
                <button onClick={() => setError(null)} className="ml-auto text-[10px] hover:underline">DISMISS</button>
              </motion.div>
            )}

            {activeTab === "dashboard" ? (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border header-bg">
                  <div className="flex space-x-2">
                    {(["1m", "5m", "10m", "30m", "1h"] as Timeframe[]).map((tf) => (
                      <button 
                        key={tf}
                        onClick={() => setSettings(s => ({ ...s, timeframe: tf }))}
                        className={`tf-btn ${settings.timeframe === tf ? 'active' : ''}`}
                      >
                        {tf.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="tag" style={{ border: '1px solid #3B82F6', color: '#3B82F6' }}>EMA 9/21</span>
                    <span className="tag" style={{ border: '1px solid #F59E0B', color: '#F59E0B' }}>VWAP</span>
                    <span className="tag" style={{ border: '1px solid #10B981', color: '#10B981' }}>RSI</span>
                  </div>
                </div>
                <div className="flex-1 relative">
                  <TradingChart candles={candles} timeframe={settings.timeframe} />
                  <div className="absolute top-4 left-4 pointer-events-none">
                    <div className="text-2xl font-bold font-mono tracking-tighter">
                      {price.toFixed(2)}
                      <span className="text-sm text-brand-success ml-2 font-medium">+0.42%</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === "settings" ? (
              <BotSettingsPanel settings={settings} onSave={setSettings} />
            ) : activeTab === "history" ? (
              <TradeHistory trades={trades} />
            ) : null}
          </AnimatePresence>
        </main>

        {/* Status Panel (Right Sidebar) */}
        <aside className="col-start-3 col-end-4 row-start-2 row-end-3 bg-brand-bg border-l border-brand-border p-4 overflow-y-auto custom-scrollbar">
          <h3 className="text-[10px] text-brand-muted uppercase font-bold tracking-widest mb-4">Execution Layers</h3>
          <SignalsPanel candles={candles} settings={settings} botState={state} />
        </aside>

        {/* Bottom Shelf (AI & Activity Slot) */}
        <section className="col-start-2 col-end-4 row-start-3 row-end-4 grid grid-cols-2 bg-brand-border gap-px">
          <div className="bg-brand-bg p-0 overflow-hidden">
             <AISnrAssistant candles={candles} minimal={true} />
          </div>
          <div className="bg-brand-bg p-0 overflow-hidden">
             <TradeHistory trades={trades} minimal={true} />
          </div>
        </section>
      </div>
    </div>
  );
}

function SignalsPanel({ candles, settings, botState }: { candles: Candle[], settings: BotSettings, botState: BotState }) {
  const analysis = useMemo(() => {
    if (candles.length < 50) return null;
    return TechnicalAnalysis.analyze(candles);
  }, [candles]);

  if (!analysis) return <div className="text-[10px] text-brand-muted italic uppercase">Syncing Market Layers...</div>;

  return (
    <div className="space-y-4">
      <div className="indicator-card">
        <div className="text-[11px] font-bold">Layer 1: Trend Bias</div>
        <div className="text-[10px] opacity-70 mt-1">Price {analysis.trend.priceAboveSma50 ? '>' : '<'} SMA 50 & VWAP</div>
        <div className="mt-2">
          <span className={`tag ${analysis.trend.priceAboveSma50 && analysis.trend.priceAboveVwap ? 'tag-green' : 'tag-red'}`}>
            {analysis.trend.priceAboveSma50 && analysis.trend.priceAboveVwap ? 'Aggressive 45°' : 'Flat/Bearish'}
          </span>
        </div>
      </div>

      <div className="indicator-card" style={{ borderLeftColor: '#F59E0B' }}>
        <div className="text-[11px] font-bold">Layer 2: Energy</div>
        <div className="text-[10px] opacity-70 mt-1">RSI: {analysis.momentum.rsiValue.toFixed(1)} (Momentum)</div>
        <div className="mt-2">
          <span className={`tag ${analysis.momentum.rsiBullish ? 'tag-green' : 'tag-blue'}`}>
            {analysis.momentum.rsiValue > 60 ? 'Trend Overheated' : analysis.momentum.rsiValue > 40 ? 'Stable Energy' : 'Low Velocity'}
          </span>
        </div>
      </div>

      <div className="indicator-card" style={{ borderLeftColor: '#10B981' }}>
        <div className="text-[11px] font-bold">Layer 3: Trigger</div>
        <div className="text-[10px] opacity-70 mt-1">ATR Stop Level: {analysis.execution.atrValue.toFixed(2)}</div>
        <div className="mt-2">
          <span className={`tag ${analysis.overallSignal ? 'tag-green' : 'tag-blue'}`}>
            {analysis.overallSignal || 'Scanning Pivot...'}
          </span>
        </div>
      </div>

      <div className="mt-4 bg-brand-accent/10 p-3 rounded border border-dashed border-brand-accent">
        <div className="text-[10px] text-brand-muted uppercase font-bold tracking-wider">Entry Target Setup</div>
        <div className="text-sm font-mono font-bold mt-1 text-brand-accent">$ {botState.isRunning ? 'MONITORING' : 'IDLE'}</div>
      </div>
    </div>
  );
}
