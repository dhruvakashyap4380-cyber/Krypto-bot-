import React from "react";
import { History, TrendingUp, TrendingDown, Clock, Hash } from "lucide-react";
import { format } from "date-fns";
import { Trade } from "../types";

export default function TradeHistory({ trades, minimal = false }: { trades: Trade[], minimal?: boolean }) {
  if (minimal) {
    return (
      <div className="h-full flex flex-col p-4 bg-brand-bg">
        <div className="text-[10px] text-brand-muted uppercase font-bold tracking-widest mb-3">Live Trade Slot</div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="text-left border-b border-brand-border h-8">
                <th className="font-bold text-[10px] text-brand-muted uppercase opacity-50">Time</th>
                <th className="font-bold text-[10px] text-brand-muted uppercase opacity-50">Pair</th>
                <th className="font-bold text-[10px] text-brand-muted uppercase opacity-50">Mode</th>
                <th className="font-bold text-[10px] text-brand-muted uppercase opacity-50">Entry</th>
                <th className="font-bold text-[10px] text-brand-muted uppercase opacity-50 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/30">
              {trades.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-brand-muted italic opacity-50">No activity.</td>
                </tr>
              ) : (
                trades.map((trade) => (
                  <tr key={trade.id} className="h-10">
                    <td className="font-mono opacity-80">{format(trade.timestamp, 'HH:mm:ss')}</td>
                    <td className="font-bold text-brand-accent">{trade.symbol.replace('USDT', '')}</td>
                    <td>
                      <span className={`text-[9px] font-bold uppercase ${trade.mode === 'DEMO' ? 'text-brand-accent' : 'text-brand-success'}`}>
                        {trade.mode}
                      </span>
                    </td>
                    <td className="font-mono">${trade.entryPrice.toFixed(2)}</td>
                    <td className="text-right">
                      {trade.status === 'OPEN' ? (
                        <span className="tag tag-blue active-pulse">Active</span>
                      ) : (
                        <span className={`tag ${trade.result === 'PROFIT' ? 'tag-green' : 'tag-red'}`}>
                          {trade.result === 'PROFIT' ? '+' : ''}${trade.profit?.toFixed(2)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-brand-accent/10 rounded-xl">
              <History className="w-6 h-6 text-brand-accent" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Execution History</h2>
              <p className="text-brand-muted italic shrink-0">Live log of all bot interactions and trade results</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-[10px] text-brand-muted uppercase font-bold">Total Trades</div>
              <div className="text-xl font-mono font-bold text-brand-text">{trades.length}</div>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-brand-border/30 border-b border-brand-border">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Trade ID</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Mode</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Pair</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Side</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Entry Price</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Exit Price</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Result</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-brand-muted">Time (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/50">
              {trades.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-brand-muted italic">
                    No active trades recorded in this session.
                  </td>
                </tr>
              ) : (
                trades.map((trade) => (
                  <tr key={trade.id} className="hover:bg-brand-border/20 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs">{trade.id.slice(0, 8)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${trade.mode === 'DEMO' ? 'bg-brand-accent/20 text-brand-accent border border-brand-accent/30' : 'bg-brand-success/20 text-brand-success border border-brand-success/30'}`}>
                        {trade.mode}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-sm text-brand-accent">{trade.symbol}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${trade.type === 'BUY' ? 'bg-brand-success/10 text-brand-success' : 'bg-brand-danger/10 text-brand-danger'}`}>
                        {trade.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-sm">${trade.entryPrice.toFixed(2)}</td>
                    <td className="px-6 py-4 font-mono text-sm">
                      {trade.exitPrice ? `$${trade.exitPrice.toFixed(2)}` : '--'}
                    </td>
                    <td className="px-6 py-4">
                      {trade.status === 'OPEN' ? (
                        <span className="text-brand-accent animate-pulse text-[10px] font-bold uppercase">Active</span>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className={`font-bold ${trade.result === 'PROFIT' ? 'text-brand-success' : 'text-brand-danger'}`}>
                            {trade.result === 'PROFIT' ? '+' : ''}${trade.profit?.toFixed(2)}
                          </span>
                          {trade.result === 'PROFIT' ? <TrendingUp className="w-3 h-3 text-brand-success" /> : <TrendingDown className="w-3 h-3 text-brand-danger" />}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-[10px] text-brand-muted font-mono">
                      {format(trade.timestamp, 'HH:mm:ss')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
