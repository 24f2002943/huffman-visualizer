import React, { useState } from 'react';
import { BookOpen, CheckCircle, HelpCircle, ChevronDown, ChevronUp, Code2 } from 'lucide-react';

const vivaQuestions = [
  {
    q: "Why is Huffman Coding classified as a Greedy Algorithm?",
    a: "It makes locally optimal choices at every step: repeatedly selecting the two tree nodes with the smallest frequencies and combining them. This local greedy choice guarantees a globally optimal minimum weighted external path length (prefix-free code)."
  },
  {
    q: "What is the Time and Space Complexity of Huffman Coding?",
    a: "Building frequency map takes O(N) time for input length N. Building the tree using a Min-Heap (priority queue) of K unique characters takes O(K log K) time. Overall Time Complexity: O(N + K log K). Space Complexity: O(K) to store the tree and frequency hash map."
  },
  {
    q: "What is a Prefix-Free Code and why is it important?",
    a: "A prefix-free code ensures no valid codeword is a prefix of any other codeword. For example, if 'A' is '0', no other character can start with '0'. This eliminates ambiguity during decoding without needing separator characters."
  },
  {
    q: "What happens when all input characters have equal frequency?",
    a: "If all characters have equal frequency, the Huffman Tree becomes a complete balanced binary tree. Every character receives a code of length approximately log2(K) bits, behaving like a standard fixed-length encoding."
  },
  {
    q: "What is Entropy in Information Theory and how does Huffman approach it?",
    a: "Shannon Entropy H(X) = - ∑ p_i log2(p_i) represents the theoretical minimum average bits required per symbol. Huffman coding achieves an average code length L such that H(X) ≤ L < H(X) + 1, making it provably optimal for character-by-character coding."
  },
  {
    q: "Why can small files become larger after compression?",
    a: "Huffman compression stores the tree metadata (header/dictionary) inside the compressed file so the decompressor can reconstruct the tree. For tiny inputs, the header overhead exceeds the bits saved during bit-packing."
  }
];

export default function DAATheoryPanel() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="daa-theory-card">
      <div className="theory-header">
        <h3 className="section-title"><BookOpen size={20} className="text-cyan-400" /> Design & Analysis of Algorithms (DAA) Theoretical Foundation</h3>
        <span className="course-tag">CS / IT 3rd Year DAA Syllabus</span>
      </div>

      {/* Grid of Theory Pillars */}
      <div className="pillars-grid">
        <div className="pillar-card">
          <div className="pillar-icon"><CheckCircle size={20} color="#38bdf8" /></div>
          <h4>Greedy Choice Property</h4>
          <p>
            Let <code>C</code> be an alphabet of <code>K</code> characters where symbol <code>c</code> has frequency <code>f[c]</code>. 
            The two symbols <code>x, y</code> with lowest frequencies are guaranteed to appear as sibling leaves at maximum depth in an optimal code tree.
          </p>
        </div>

        <div className="pillar-card">
          <div className="pillar-icon"><Code2 size={20} color="#c084fc" /></div>
          <h4>Optimal Substructure</h4>
          <p>
            If tree <code>T'</code> is an optimal tree for alphabet <code>C' = (C \ {'{x,y}'}) U {'{z}'}</code> with frequency <code>f[z] = f[x] + f[y]</code>, 
            then tree <code>T</code> obtained by expanding <code>z</code> into children <code>x, y</code> is an optimal tree for <code>C</code>.
          </p>
        </div>

        <div className="pillar-card">
          <div className="pillar-icon"><BookOpen size={20} color="#34d399" /></div>
          <h4>Complexity Bounds</h4>
          <ul className="text-xs space-y-1">
            <li><strong>Min-Heap Insertion:</strong> $O(\log K)$ per merge</li>
            <li><strong>Total Merges:</strong> $K - 1$ steps</li>
            <li><strong>Overall Time:</strong> $O(N + K \log K)$</li>
            <li><strong>Auxiliary Space:</strong> $O(K)$ nodes</li>
          </ul>
        </div>
      </div>

      {/* Pseudocode Block */}
      <div className="pseudocode-container">
        <h4><Code2 size={16} /> C++ / DAA Standard Pseudocode</h4>
        <pre className="pseudocode-block">
{`HUFFMAN(C):
  n = |C|
  Q = MIN-HEAP(C)          // Build min-heap by frequency in O(K)
  for i = 1 to n - 1:
      allocate new node z
      z.left  = x = EXTRACT-MIN(Q)   // O(log K)
      z.right = y = EXTRACT-MIN(Q)   // O(log K)
      z.freq  = x.freq + y.freq
      INSERT(Q, z)                  // O(log K)
  return EXTRACT-MIN(Q)            // Return Root Node`}
        </pre>
      </div>

      {/* Viva Q&A Accordion */}
      <div className="viva-container">
        <h4><HelpCircle size={18} /> Essential Viva Q&A Guide for Practical Exam</h4>
        <div className="accordion-list">
          {vivaQuestions.map((qa, i) => (
            <div key={i} className="accordion-item">
              <button 
                className="accordion-header" 
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
              >
                <span>{i + 1}. {qa.q}</span>
                {openIdx === i ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openIdx === i && (
                <div className="accordion-body">
                  {qa.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .daa-theory-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 1rem; padding: 1.5rem; margin-top: 1rem; }
        .theory-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem; }
        .course-tag { background: rgba(192, 132, 252, 0.15); color: #c084fc; font-size: 0.75rem; font-weight: 800; padding: 0.3rem 0.75rem; border-radius: 999px; border: 1px solid rgba(192, 132, 252, 0.3); }
        .pillars-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
        .pillar-card { background: rgba(30, 41, 59, 0.5); border: 1px solid rgba(255,255,255,0.08); padding: 1rem; border-radius: 0.75rem; }
        .pillar-icon { margin-bottom: 0.5rem; }
        .pillar-card h4 { margin: 0 0 0.4rem 0; font-size: 0.95rem; color: #f8fafc; }
        .pillar-card p { margin: 0; color: #cbd5e1; font-size: 0.8rem; line-height: 1.5; }
        .pseudocode-container { background: rgba(0,0,0,0.4); border-radius: 0.75rem; padding: 1rem; border: 1px solid rgba(56, 189, 248, 0.2); margin-bottom: 1.5rem; }
        .pseudocode-container h4 { display: flex; align-items: center; gap: 0.4rem; color: #38bdf8; margin: 0 0 0.5rem 0; font-size: 0.85rem; }
        .pseudocode-block { margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; color: #34d399; line-height: 1.5; overflow-x: auto; }
        .viva-container { background: rgba(30, 41, 59, 0.3); border-radius: 0.75rem; padding: 1rem; }
        .viva-container h4 { display: flex; align-items: center; gap: 0.5rem; color: #fbbf24; margin: 0 0 1rem 0; font-size: 0.95rem; }
        .accordion-list { display: flex; flex-direction: column; gap: 0.5rem; }
        .accordion-item { border: 1px solid rgba(255,255,255,0.08); border-radius: 0.5rem; overflow: hidden; background: rgba(15, 23, 42, 0.5); }
        .accordion-header { width: 100%; display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: none; border: none; color: #f1f5f9; font-weight: 600; text-align: left; font-size: 0.85rem; cursor: pointer; }
        .accordion-header:hover { background: rgba(255,255,255,0.05); }
        .accordion-body { padding: 0.75rem 1rem; border-top: 1px solid rgba(255,255,255,0.05); color: #cbd5e1; font-size: 0.82rem; line-height: 1.6; background: rgba(0,0,0,0.2); }
      `}} />
    </div>
  );
}
