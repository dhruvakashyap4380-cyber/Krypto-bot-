import React, { useState } from "react";
import { Settings, Shield, Key, Terminal, Save, Target, AlertCircle } from "lucide-react";
import { BotSettings } from "../types";

export default function BotSettingsPanel({ settings, onSave }: { settings: BotSettings, onSave: (s: BotSettings) => void }) {
  const [formData, setFormData] = useState(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    alert("Terminal Configuration Updated.");
  };

  return (
    <div className="flex-1 p-8 overflow-y-auto custom-scrollbar bg-brand-bg">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center space-x-6 mb-12">
          <div className="w-16 h-16 bg-brand-header border border-brand-border rounded-xl flex items-center justify-center shadow-2xl">
            <Settings className="w-8 h-8 text-brand-accent" />
          </div>
          <div>
            <h2 className="text-3xl font-black tracking-tight text-brand-text">TERMINAL_CONFIG</h2>
            <p className="text-brand-muted text-xs font-mono uppercase tracking-widest mt-1">System Core / API Integration / Risk Safety</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-px bg-brand-border border border-brand-border rounded-xl overflow-hidden shadow-2xl">
          {/* Risk Management Section */}
          <div className="bg-brand-bg p-8 space-y-8">
            <div className="flex items-center space-x-3 text-brand-accent mb-4">
              <Shield className="w-5 h-5" />
              <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Risk Parameters</h3>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-brand-muted uppercase font-black tracking-widest">Daily Revenue Target (USD)</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted group-focus-within:text-brand-accent transition-colors">
                    <Target className="w-full h-full" />
                  </div>
                  <input 
                    type="number"
                    className="w-full bg-brand-header border border-brand-border rounded px-12 py-3 focus:border-brand-accent outline-none font-mono text-sm transition-all"
                    value={formData.dailyTarget}
                    onChange={e => setFormData(s => ({ ...s, dailyTarget: Number(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-brand-muted uppercase font-black tracking-widest">Max Session Losses (Shutdown)</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted group-focus-within:text-brand-danger transition-colors">
                    <AlertCircle className="w-full h-full" />
                  </div>
                  <input 
                    type="number"
                    className="w-full bg-brand-header border border-brand-border rounded px-12 py-3 focus:border-brand-accent outline-none font-mono text-sm transition-all"
                    value={formData.maxLossesPerDay}
                    onChange={e => setFormData(s => ({ ...s, maxLossesPerDay: Number(e.target.value) }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-brand-muted uppercase font-black tracking-widest">Fixed Position Size (USDT)</label>
                <input 
                  type="number"
                  className="w-full bg-brand-header border border-brand-border rounded px-4 py-3 focus:border-brand-accent outline-none font-mono text-sm transition-all"
                  value={formData.tradeAmount}
                  onChange={e => setFormData(s => ({ ...s, tradeAmount: Number(e.target.value) }))}
                />
              </div>
            </div>
          </div>

          {/* API Security Section */}
          <div className="bg-brand-bg p-8 space-y-8 border-l border-brand-border">
            <div className="flex items-center space-x-3 text-brand-accent mb-4">
              <Key className="w-5 h-5" />
              <h3 className="text-xs font-bold uppercase tracking-[0.2em]">Security Credentials</h3>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-brand-muted uppercase font-black tracking-widest">Broker API Key</label>
                <input 
                  type="password"
                  autoComplete="off"
                  className="w-full bg-brand-header border border-brand-border rounded px-4 py-3 focus:border-brand-accent outline-none font-mono text-xs tracking-wider"
                  value={formData.apiKey}
                  onChange={e => setFormData(s => ({ ...s, apiKey: e.target.value }))}
                  placeholder="X-CRYPTO-KEY-PRO"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-brand-muted uppercase font-black tracking-widest">Secret Signature</label>
                <input 
                  type="password"
                  autoComplete="off"
                  className="w-full bg-brand-header border border-brand-border rounded px-4 py-3 focus:border-brand-accent outline-none font-mono text-xs tracking-wider"
                  value={formData.apiSecret}
                  onChange={e => setFormData(s => ({ ...s, apiSecret: e.target.value }))}
                  placeholder="X-SECRET-AUTH"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] text-brand-muted uppercase font-black tracking-widest">Terminal Passkey</label>
                <input 
                  type="text"
                  className="w-full bg-brand-header border border-brand-border rounded px-4 py-3 focus:border-brand-accent outline-none font-mono text-sm transition-all bg-brand-accent/5 font-bold"
                  value={formData.passkey}
                  onChange={e => setFormData(s => ({ ...s, passkey: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="col-span-full border-t border-brand-border">
            <button 
              type="submit"
              className="w-full bg-brand-accent hover:bg-brand-accent/90 text-white font-black py-4 flex items-center justify-center space-x-3 transition-all active:scale-[0.99] uppercase tracking-[0.5em] text-xs"
            >
              <Save className="w-4 h-4" />
              <span>Overwrite System Config</span>
            </button>
          </div>
        </form>
        <div className="flex items-center space-x-2 text-brand-muted uppercase font-mono text-[9px] opacity-40 justify-center mt-4">
          <Terminal className="w-3 h-3" />
          <span>Quantum Scalper Core v4.2.0 - All changes require administrative restart</span>
        </div>
      </div>
    </div>
  );
}
