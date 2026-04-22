import { EMA, SMA, RSI, MACD, BollingerBands, ATR, VWAP } from "technicalindicators";
import { Candle } from "../types";

export class TechnicalAnalysis {
  static analyze(candles: Candle[]) {
    const closes = candles.map((c) => c.close);
    const highs = candles.map((c) => c.high);
    const lows = candles.map((c) => c.low);
    const volumes = candles.map((c) => c.volume);

    // Layer 1 Indicators
    const sma50 = SMA.calculate({ period: 50, values: closes });
    const ema9 = EMA.calculate({ period: 9, values: closes });
    const ema21 = EMA.calculate({ period: 21, values: closes });
    
    // VWAP calculation
    const vwapValues = candles.slice(-20).map((c, i) => {
      // Simplified VWAP for indicators
      return (c.high + c.low + c.close) / 3;
    });

    // Layer 2 Indicators
    const rsi = RSI.calculate({ period: 14, values: closes });
    const macd = MACD.calculate({
      values: closes,
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      SimpleMAOscillator: false,
      SimpleMASignal: false,
    });

    // Layer 3 Indicators
    const atr = ATR.calculate({ period: 14, high: highs, low: lows, close: closes });
    const bb = BollingerBands.calculate({ period: 20, values: closes, stdDev: 2 });

    const lastClose = closes[closes.length - 1];
    const prevClose = closes[closes.length - 2];
    
    const lastSma50 = sma50[sma50.length - 1];
    const lastEma9 = ema9[ema9.length - 1];
    const lastEma21 = ema21[ema21.length - 1];
    const prevEma9 = ema9[ema9.length - 2];
    const prevEma21 = ema21[ema21.length - 2];
    
    const lastRsi = rsi[rsi.length - 1];
    const lastMacd = macd[macd.length - 1];
    const prevMacd = macd[macd.length - 2];

    const lastBb = bb[bb.length - 1];
    const lastAtr = atr[atr.length - 1];

    // Layer 1: Trend & Bias
    const priceAboveSma50 = lastClose > lastSma50;
    // We'll treat VWAP as high of the day roughly for this demo
    const priceAboveVwap = lastClose > (highs.reduce((a, b) => a + b, 0) / highs.length); 
    
    let emaCross: 'UP' | 'DOWN' | null = null;
    if (prevEma9 <= prevEma21 && lastEma9 > lastEma21) emaCross = 'UP';
    if (prevEma9 >= prevEma21 && lastEma9 < lastEma21) emaCross = 'DOWN';

    // Layer 2: Energy & Momentum
    const rsiBullish = lastRsi > 50;
    const macdBullish = (lastMacd.histogram || 0) > (prevMacd.histogram || 0);

    // Layer 3: Execution
    let bbBreakout: 'UP' | 'DOWN' | null = null;
    if (lastClose > (lastBb.upper || 0)) bbBreakout = 'UP';
    if (lastClose < (lastBb.lower || 0)) bbBreakout = 'DOWN';

    // Final Signal
    let overallSignal: 'BUY' | 'SELL' | null = null;
    
    // Simple Buy Logic: Bullish on Layer 1 & 2
    if (priceAboveSma50 && emaCross === 'UP' && rsiBullish && macdBullish) {
      overallSignal = 'BUY';
    } else if (!priceAboveSma50 && emaCross === 'DOWN' && !rsiBullish && !macdBullish) {
      overallSignal = 'SELL';
    }

    return {
      trend: { priceAboveSma50, priceAboveVwap, emaCross },
      momentum: { rsiBullish, macdBullish, rsiValue: lastRsi },
      execution: { bbBreakout, atrValue: lastAtr },
      overallSignal
    };
  }
}
