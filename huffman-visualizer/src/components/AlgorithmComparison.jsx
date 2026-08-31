import React from 'react';
import { GitCompare, Award, HelpCircle } from 'lucide-react';
import { buildHuffmanTree, generateCodes, encodeData } from '../utils/huffman';

// Helper to simulate simple RLE
function simulateRLE(text) {
  if (!text || text.length === 0) return 0;
  let count = 1;
  let rleBits = 0;
  for (let i = 0; i < text.length; i++) {
    if (i < text.length - 1 && text[i] === text[i + 1]) {
      count++;
    } else {
      // 8 bits char + 8 bits count = 16 bits per run
      rleBits += 16;
      count = 1;
    }
  }
  return rleBits;
}

// Helper to simulate basic LZW
function simulateLZW(text) {
  if (!text || text.length === 0) return 0;
  const dict = {};
  for (let i = 0; i < 256; i++) dict[String.fromCharCode(i)] = i;
  let phrase = "";
  let codeCount = 0;
  let dictSize = 256;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (dict[phrase + c] !== undefined) {
      phrase += c;
    } else {
      codeCount++;
      dict[phrase + c] = dictSize++;
      phrase = c;
    }
  }
  if (phrase !== "") codeCount++;
  // 12-bit code outputs
  return codeCount * 12;
}

export default function AlgorithmComparison({ inputData }) {
  const comparison = React.useMemo(() => {
    if (!inputData || inputData.length === 0) return null;
    const textStr = typeof inputData === 'string' ? inputData : new TextDecoder().decode(inputData);
    const originalBits = inputData.length * 8;

    // Huffman
    const tree = buildHuffmanTree(inputData);
    const codes = generateCodes(tree);
    const { totalBits: huffmanDataBits } = encodeData(inputData, codes);

    // Estimate tree header overhead (~5 bytes per unique char)
    const uniqueChars = Object.keys(codes).length;
    const treeOverheadBits = (15 + uniqueChars * 5) * 8;
    const huffmanTotalBits = huffmanDataBits + treeOverheadBits;

    // RLE
    const rleBits = simulateRLE(textStr);

    // LZW
    const lzwBits = simulateLZW(textStr);

    const algos = [
      {
        name: "Huffman Coding",
        type: "Greedy Prefix Code",
        bits: huffmanTotalBits,
        ratio: (huffmanTotalBits / originalBits).toFixed(3),
        saved: ((1 - huffmanTotalBits / originalBits) * 100).toFixed(1),
        time: "O(N log K)",
        space: "O(K)",
        ideal: "Natural text, general data with skewed character frequencies",
        badge: "Greedy Optimal"
      },
      {
        name: "Run-Length Encoding (RLE)",
        type: "Repetitive Sequence",
        bits: rleBits,
        ratio: (rleBits / originalBits).toFixed(3),
        saved: ((1 - rleBits / originalBits) * 100).toFixed(1),
        time: "O(N)",
        space: "O(1)",
        ideal: "Bitmap images, long runs of identical adjacent characters",
        badge: "Simple Linear"
      },
      {
        name: "LZW Encoding",
        type: "Dictionary Based",
        bits: lzwBits,
        ratio: (lzwBits / originalBits).toFixed(3),
        saved: ((1 - lzwBits / originalBits) * 100).toFixed(1),
        time: "O(N)",
        space: "O(D) [Dict]",
        ideal: "Repetitive words, GIF files, Unix compress utility",
        badge: "Adaptive Dict"
      }
    ];

    // Identify winner for current input
    const winner = [...algos].sort((a, b) => a.bits - b.bits)[0];

    return { algos, originalBits, winner };
  }, [inputData]);

  if (!comparison) {
    return <div className="p-4 text-center text-slate-400">Enter input text to view algorithm performance comparison.</div>;
  }

  return (
    <div className="algo-comp-card">
      <div className="comp-header">
        <h3 className="section-title"><GitCompare size={20} className="text-cyan-400" /> Algorithmic Benchmark & Comparison</h3>
        <div className="winner-badge">
          <Award size={16} /> Best for Current Input: {comparison.winner.name}
        </div>
      </div>

      <div className="comp-table-wrapper">
        <table className="comp-table">
          <thead>
            <tr>
              <th>Algorithm</th>
              <th>Category</th>
              <th>Compressed Size</th>
              <th>Ratio</th>
              <th>Saved %</th>
              <th>Time Complexity</th>
              <th>Space Complexity</th>
              <th>Best Use Case</th>
            </tr>
          </thead>
          <tbody>
            {comparison.algos.map((alg, idx) => (
              <tr key={idx} className={alg.name === comparison.winner.name ? 'row-winner' : ''}>
                <td className="font-bold">
                  {alg.name}
                  {alg.name === comparison.winner.name && <span className="winner-tag">BEST</span>}
                </td>
                <td><span className="type-tag">{alg.type}</span></td>
                <td className="font-mono">{alg.bits} bits</td>
                <td className="font-mono">{alg.ratio}</td>
                <td className={`font-bold ${parseFloat(alg.saved) > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {alg.saved}%
                </td>
                <td className="font-mono text-cyan-400">{alg.time}</td>
                <td className="font-mono text-purple-400">{alg.space}</td>
                <td className="text-xs text-slate-300">{alg.ideal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="insights-box">
        <h4><HelpCircle size={16} /> Engineering Insights for Viva / Presentation</h4>
        <ul>
          <li><strong>Huffman vs RLE:</strong> Huffman relies on <em>overall frequency distribution</em> regardless of char order, whereas RLE requires <em>consecutive repeated runs</em>.</li>
          <li><strong>Huffman vs LZW:</strong> Huffman is a <em>static/adaptive prefix code</em> requiring frequency counts. LZW builds a <em>dynamic phrase dictionary</em> on-the-fly without sending dictionary headers.</li>
          <li><strong>Optimality:</strong> Shannon-Fano & Huffman codes achieve maximum compression close to entropy $H(X) = -\sum p(x) \log_2 p(x)$.</li>
        </ul>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .algo-comp-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 1rem; padding: 1.5rem; margin-top: 1rem; }
        .comp-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
        .winner-badge { display: flex; align-items: center; gap: 0.4rem; background: rgba(251, 191, 36, 0.15); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.3); padding: 0.4rem 0.8rem; border-radius: 0.5rem; font-weight: 700; font-size: 0.85rem; }
        .comp-table-wrapper { overflow-x: auto; margin-bottom: 1.5rem; }
        .comp-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem; }
        .comp-table th { background: rgba(30, 41, 59, 0.8); color: #94a3b8; padding: 0.75rem; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid rgba(255,255,255,0.1); }
        .comp-table td { padding: 0.8rem 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.05); color: #f1f5f9; }
        .row-winner { background: rgba(56, 189, 248, 0.08); }
        .winner-tag { margin-left: 0.5rem; background: #fbbf24; color: #000; font-size: 0.65rem; font-weight: 900; padding: 0.1rem 0.4rem; border-radius: 0.25rem; }
        .type-tag { font-size: 0.75rem; background: rgba(255,255,255,0.1); padding: 0.2rem 0.5rem; border-radius: 0.25rem; color: #cbd5e1; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .font-bold { font-weight: 700; }
        .text-emerald-400 { color: #34d399 !important; }
        .text-rose-400 { color: #fb7185 !important; }
        .text-cyan-400 { color: #38bdf8 !important; }
        .text-purple-400 { color: #c084fc !important; }
        .insights-box { background: rgba(30, 41, 59, 0.5); border-radius: 0.75rem; padding: 1rem; border: 1px solid rgba(148, 163, 184, 0.15); }
        .insights-box h4 { display: flex; align-items: center; gap: 0.5rem; color: #38bdf8; margin: 0 0 0.5rem 0; font-size: 0.9rem; }
        .insights-box ul { margin: 0; padding-left: 1.25rem; color: #cbd5e1; font-size: 0.82rem; line-height: 1.6; }
      `}} />
    </div>
  );
}
