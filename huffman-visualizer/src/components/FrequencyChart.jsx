import React from 'react';
import { BarChart2, Zap } from 'lucide-react';
import { generateCodes, buildHuffmanTree } from '../utils/huffman';

export default function FrequencyChart({ inputData }) {
  const stats = React.useMemo(() => {
    if (!inputData || inputData.length === 0) return null;
    const freqMap = {};
    if (typeof inputData === 'string') {
      for (const char of inputData) {
        freqMap[char] = (freqMap[char] || 0) + 1;
      }
    } else {
      for (const byte of inputData) {
        freqMap[byte] = (freqMap[byte] || 0) + 1;
      }
    }

    const tree = buildHuffmanTree(inputData);
    const codes = generateCodes(tree);

    const items = Object.entries(freqMap).map(([char, freq]) => {
      const code = codes[char] || '';
      const displayChar = char === ' ' ? 'SPACE' : (char === '\n' ? '\\n' : char);
      const percentage = ((freq / inputData.length) * 100).toFixed(1);
      return {
        char: displayChar,
        freq,
        code,
        bitLength: code.length,
        percentage
      };
    });

    items.sort((a, b) => b.freq - a.freq);
    const maxFreq = Math.max(...items.map(i => i.freq), 1);

    return { items, totalSymbols: inputData.length, uniqueCount: items.length, maxFreq };
  }, [inputData]);

  if (!stats) {
    return <div className="p-4 text-center text-slate-400">Enter input text to view symbol frequency distribution.</div>;
  }

  return (
    <div className="freq-analytics-card">
      <div className="freq-header">
        <h3 className="section-title"><BarChart2 size={20} className="text-cyan-400" /> Symbol Frequency & Prefix Code Allocation</h3>
        <div className="freq-stats-badge">
          <span>{stats.uniqueCount} Unique Symbols</span> | <span>{stats.totalSymbols} Total Characters</span>
        </div>
      </div>

      <div className="info-box-cyan">
        <Zap size={16} />
        <span>
          <strong>DAA Greedy Property:</strong> Symbols with <em>higher frequencies</em> (top bars) are assigned <em>shorter bit lengths</em> to minimize total weighted path length $WPL = \sum (f_i \times d_i)$.
        </span>
      </div>

      <div className="chart-bars-container">
        {stats.items.map((item, idx) => (
          <div key={idx} className="chart-row">
            <div className="symbol-label">
              <span className="char-badge">{item.char}</span>
              <span className="char-count">{item.freq}x ({item.percentage}%)</span>
            </div>

            <div className="bar-track">
              <div 
                className="bar-fill" 
                style={{ width: `${(item.freq / stats.maxFreq) * 100}%` }}
              >
                <span className="bar-val">{item.freq}</span>
              </div>
            </div>

            <div className="code-allocation">
              <span className="code-bits">{item.code}</span>
              <span className="code-len">({item.bitLength} bit{item.bitLength > 1 ? 's' : ''})</span>
            </div>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .freq-analytics-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 1rem; padding: 1.5rem; margin-top: 1rem; }
        .freq-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
        .freq-stats-badge { background: rgba(56, 189, 248, 0.1); color: #38bdf8; font-size: 0.8rem; font-weight: 700; padding: 0.4rem 0.8rem; border-radius: 0.5rem; border: 1px solid rgba(56, 189, 248, 0.2); }
        .info-box-cyan { display: flex; align-items: flex-start; gap: 0.75rem; background: rgba(6, 182, 212, 0.08); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: 0.75rem; padding: 0.9rem; font-size: 0.85rem; color: #67e8f9; margin-bottom: 1.5rem; line-height: 1.5; }
        .info-box-cyan strong { color: #fff; }
        .chart-bars-container { display: flex; flex-direction: column; gap: 0.75rem; max-height: 450px; overflow-y: auto; padding-right: 0.5rem; }
        .chart-row { display: grid; grid-template-columns: 140px 1fr 150px; gap: 1rem; align-items: center; background: rgba(30, 41, 59, 0.4); padding: 0.6rem 1rem; border-radius: 0.5rem; border: 1px solid rgba(255,255,255,0.05); }
        .symbol-label { display: flex; flex-direction: column; }
        .char-badge { font-weight: 800; font-family: 'JetBrains Mono', monospace; color: #f8fafc; font-size: 0.95rem; }
        .char-count { font-size: 0.7rem; color: #94a3b8; }
        .bar-track { height: 22px; background: rgba(0,0,0,0.3); border-radius: 0.35rem; overflow: hidden; position: relative; }
        .bar-fill { height: 100%; background: linear-gradient(90deg, #0284c7, #38bdf8); border-radius: 0.35rem; transition: width 0.4s ease; display: flex; align-items: center; justify-content: flex-end; padding-right: 0.5rem; }
        .bar-val { font-size: 0.7rem; font-weight: 800; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.8); }
        .code-allocation { display: flex; align-items: center; justify-content: space-between; background: rgba(0,0,0,0.25); padding: 0.3rem 0.6rem; border-radius: 0.35rem; border: 1px solid rgba(56, 189, 248, 0.2); }
        .code-bits { font-family: 'JetBrains Mono', monospace; font-weight: 800; color: #38bdf8; font-size: 0.85rem; }
        .code-len { font-size: 0.7rem; color: #94a3b8; }
      `}} />
    </div>
  );
}
