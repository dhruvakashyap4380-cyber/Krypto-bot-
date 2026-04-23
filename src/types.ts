export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface IndicatorData {
  ema9: number[];
  ema21: number[];
  sma50: number[];
  vwap: number[];
  rsi: number[];
  macd: {
    macd: number[];
    signal: number[];
    histogram: number[];
  };
  atr: number[];
  bollinger: {
    upper: number[];
    middle: number[];
    lower: number[];
  };
}

export type Timeframe = "1m" | "5m" | "10m" | "30m" | "1h";

export interface Trade {
  id: string;
  symbol: string;
  type: "BUY" | "SELL";
  entryPrice: number;
  exitPrice?: number;
  timestamp: number;
  status: "OPEN" | "CLOSED";
  result?: "PROFIT" | "LOSS";
  profit?: number;
  mode: "LIVE" | "DEMO";
}

export interface BotSettings {
  dailyTarget: number;
  maxLossesPerDay: number;
  tradeAmount: number;
  passkey: string;
  apiKey: string;
  apiSecret: string;
  selectedSymbol: string;
  timeframe: Timeframe;
  fixedEntryPrice?: number;
}

export interface BotState {
  isRunning: boolean;
  dailyProfit: number;
  todayLosses: number;
  consecutiveLosses: number;
  isLocked: boolean;
  isDemoMode: boolean;
  demoBalance: number;
  demoTotalTrades: number;
  demoWins: number;
}
