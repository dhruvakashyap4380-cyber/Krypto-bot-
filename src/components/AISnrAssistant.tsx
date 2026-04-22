import React, { useState } from "react";
import { GoogleGenAI } from "@google/genai";
import { Send, Bot, User, Brain } from "lucide-react";
import { motion } from "motion/react";
import { Candle } from "../types";

export default function AISnrAssistant({ candles, minimal = false }: { candles: Candle[], minimal?: boolean }) {
  const [messages, setMessages] = useState<{ role: "user" | "bot"; content: string }[]>([
    { role: "bot", content: "AI Sync Active. Monitoring SnR zones..." }
  ]);
  const [loading, setLoading] = useState(false);

  const analyzeSnR = async () => {
    if (candles.length < 20) return;

    setLoading(true);
    setMessages(prev => [...prev, { role: "user", content: "Scan SnR." }]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const candleData = candles.slice(-20).map(c => 
        `O:${c.open},H:${c.high},L:${c.low},C:${c.close}`
      ).join("|");

      const prompt = `Identify Support and Resistance levels from this data: ${candleData}. Respond with 2 Support, 2 Resistance and a very brief context. Be concise.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-latest",
        contents: prompt,
      });

      const result = response.text || "Analysis failed.";
      setMessages(prev => [...prev, { role: "bot", content: result }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: "bot", content: "Sync Error." }]);
    } finally {
      setLoading(false);
    }
  };

  if (minimal) {
    return (
      <div className="h-full flex flex-col p-4 bg-brand-header">
        <div className="flex justify-between items-center mb-3">
          <div className="text-[10px] text-brand-muted uppercase font-bold tracking-widest">AI SnR Pattern Analyzer</div>
          <span className="tag tag-blue" style={{ fontSize: '9px' }}>Gemini Integrated</span>
        </div>
        <div className="flex-1 bg-brand-bg rounded p-3 text-[11px] border border-brand-border overflow-y-auto custom-scrollbar">
          {messages.slice(-1).map((m, i) => (
             <div key={i}>
                <span className="text-brand-accent font-bold uppercase mr-2">AI Analysis:</span>
                <span className="text-brand-text/80">{m.content}</span>
             </div>
          ))}
          {loading && <div className="text-brand-muted animate-pulse mt-1">Analyzing...</div>}
        </div>
        <div className="mt-3 flex items-center justify-between">
           <div className="text-[9px] italic text-brand-muted opacity-50">Pattern scanning only. No move calculations.</div>
           <button 
            onClick={analyzeSnR}
            disabled={loading}
            className="text-[10px] text-brand-accent font-bold hover:underline disabled:opacity-30"
           >
            REFRESH SCAN
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-brand-bg p-6 overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-brand-accent rounded-lg shadow-lg shadow-brand-accent/20">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">AI SnR Pattern Finder</h2>
            <p className="text-xs text-brand-muted">Identifying concrete floors and ceilings in real-time</p>
          </div>
        </div>
        <button 
          onClick={analyzeSnR}
          disabled={loading || candles.length < 20}
          className="px-4 py-2 bg-brand-accent hover:bg-brand-accent/90 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all active:scale-95"
        >
          {loading ? "Analyzing..." : "Analyze Last 20 Candles"}
        </button>
      </div>

      <div className="flex-1 glass-panel rounded-2xl p-6 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
          {messages.map((m, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: m.role === 'user' ? 10 : -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-start space-x-3 ${m.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div className={`p-2 rounded-lg shrink-0 ${m.role === 'user' ? 'bg-brand-border' : 'bg-brand-accent/20'}`}>
                {m.role === 'user' ? <User className="w-4 h-4 text-brand-text" /> : <Bot className="w-4 h-4 text-brand-accent" />}
              </div>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-brand-border text-brand-text' : 'bg-brand-bg/50 border border-brand-border text-brand-text/90'}`}>
                <pre className="whitespace-pre-wrap font-sans">{m.content}</pre>
              </div>
            </motion.div>
          ))}
          {loading && (
            <div className="flex items-center space-x-2 text-brand-muted italic text-xs ml-12">
              <span className="w-1 h-1 bg-brand-muted rounded-full animate-bounce"></span>
              <span className="w-1 h-1 bg-brand-muted rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1 h-1 bg-brand-muted rounded-full animate-bounce [animation-delay:0.4s]"></span>
              <span>Scanning candlesticks...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
