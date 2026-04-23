import { EMA, SMA, RSI, MACD, ATR, VWAP } from "technicalindicators";
import { Candle } from "../types";

export interface ConfluenceReport {
  sma200: { signal: 'BULLISH' | 'BEARISH'; value: number };
  emaCross: { signal: 'BULLISH' | 'BEARISH'; ema9: number; ema21: number };
  vwap: { signal: 'BULLISH' | 'BEARISH'; value: number };
  rsi: { signal: 'BULLISH' | 'BEARISH' | 'NEUTRAL'; value: number };
  macd: { signal: 'BULLISH' | 'BEARISH'; histogram: number };
  atr: number;
  score: number;
  overallSignal: 'BUY' | 'SELL' | null;
}

export class TechnicalAnalysis {
  static analyze(candles: Candle[]): ConfluenceReport {
    const closes = candles.map((c) => c.close);
    const highs = candles.map((c) => c.high);
    const lows = candles.map((c) => c.low);
    const volumes = candles.map((c) => c.volume);

    // 1. SMA 200
    const sma200Arr = SMA.calculate({ period: Math.min(200, closes.length), values: closes });
    const lastSma200 = sma200Arr[sma200Arr.length - 1];
    const lastClose = closes[closes.length - 1];
    const sma200Signal = lastClose > lastSma200 ? 'BULLISH' : 'BEARISH';

    // 2. EMA 9 & 21
    const ema9Arr = EMA.calculate({ period: 9, values: closes });
    const ema21Arr = EMA.calculate({ period: 21, values: closes });
    const lastEma9 = ema9Arr[ema9Arr.length - 1];
    const lastEma21 = ema21Arr[ema21Arr.length - 1];
    const emaSignal = lastEma9 > lastEma21 ? 'BULLISH' : 'BEARISH';

    // 3. VWAP
    // simplified calculation for the last candle relative to the lookback
    const vwapValues = VWAP.calculate({
      high: highs,
      low: lows,
      close: closes,
      volume: volumes
    });
    const lastVwap = vwapValues[vwapValues.length - 1] || lastClose;
    const vwapSignal = lastClose > lastVwap ? 'BULLISH' : 'BEARISH';

    // 4. RSI (60/40 logic)
    const rsiArr = RSI.calculate({ period: 14, values: closes });
    const lastRsi = rsiArr[rsiArr.length - 1];
    let rsiSignal: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
    if (lastRsi > 60) rsiSignal = 'BULLISH';
    else if (lastRsi < 40) rsiSignal = 'BEARISH';

    // 5. MACD
    const macdArr = MACD.calculate({
      values: closes,
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      SimpleMAOscillator: false,
      SimpleMASignal: false,
    });
    const lastMacd = macdArr[macdArr.length - 1];
    const macdSignal = (lastMacd?.histogram || 0) > 0 ? 'BULLISH' : 'BEARISH';

    // 6. ATR for SL/TP
    const atrArr = ATR.calculate({ period: 14, high: highs, low: lows, close: closes });
    const lastAtr = atrArr[atrArr.length - 1];

    // Scoring (7-Point system)
    let score = 0;
    if (sma200Signal === 'BULLISH') score++;
    if (emaSignal === 'BULLISH') score++;
    if (vwapSignal === 'BULLISH') score++;
    if (rsiSignal === 'BULLISH') score++;
    if (macdSignal === 'BULLISH') score++;
    
    // We assume AI SnR Vision is positive if the price is above recent support (simplified mapping for TA engine)
    // In a real scenario, this comes from the AISnrAssistant
    const pivotHigh = Math.max(...highs.slice(-10));
    const pivotLow = Math.min(...lows.slice(-10));
    const priceNearSupport = (lastClose - pivotLow) < (pivotHigh - pivotLow) * 0.3;
    const priceNearResistance = (pivotHigh - lastClose) < (pivotHigh - pivotLow) * 0.3;

    if (priceNearSupport) score++; // AI Logic: Buying at support
    if (!priceNearResistance) score++; // AI Logic: Not near resistance exhaustion

    let overallSignal: 'BUY' | 'SELL' | null = null;
    if (score >= 6) overallSignal = 'BUY';
    if (score <= 1) overallSignal = 'SELL';

    return {
      sma200: { signal: sma200Signal, value: lastSma200 },
      emaCross: { signal: emaSignal, ema9: lastEma9, ema21: lastEma21 },
      vwap: { signal: vwapSignal, value: lastVwap },
      rsi: { signal: rsiSignal, value: lastRsi },
      macd: { signal: macdSignal, histogram: lastMacd?.histogram || 0 },
      atr: lastAtr,
      score,
      overallSignal
    };
  }
}
