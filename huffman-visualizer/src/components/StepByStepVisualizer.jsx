import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Cpu, Layers } from 'lucide-react';
import { getHuffmanBuildSteps } from '../utils/huffman';

const MinHeapTreeRender = ({ node, x, y, dx }) => {
  if (!node) return null;
  const leftX = x - dx;
  const rightX = x + dx;
  const nextY = y + 60;
  const nextDx = dx * 0.5;

  return (
    <g>
      {node.left && (
        <>
          <line x1={x} y1={y} x2={leftX} y2={nextY} stroke="#475569" strokeWidth="2" />
          <MinHeapTreeRender node={node.left} x={leftX} y={nextY} dx={nextDx} />
          <text x={(x + leftX) / 2 - 8} y={(y + nextY) / 2} fill="#38bdf8" fontSize="10">0</text>
        </>
      )}
      {node.right && (
        <>
          <line x1={x} y1={y} x2={rightX} y2={nextY} stroke="#475569" strokeWidth="2" />
          <MinHeapTreeRender node={node.right} x={rightX} y={nextY} dx={nextDx} />
          <text x={(x + rightX) / 2 + 8} y={(y + nextY) / 2} fill="#38bdf8" fontSize="10">1</text>
        </>
      )}
      <circle cx={x} cy={y} r="18" fill={node.char ? "#0f766e" : "#1e293b"} stroke="#38bdf8" strokeWidth="2" />
      <text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
        {node.char ? (node.char === ' ' ? 'SPC' : node.char) : node.freq}
      </text>
    </g>
  );
};

export default function StepByStepVisualizer({ inputData }) {
  const steps = React.useMemo(() => getHuffmanBuildSteps(inputData), [inputData]);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1200);

  useEffect(() => {
    setCurrentStepIdx(0);
    setIsPlaying(false);
  }, [inputData]);

  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      if (currentStepIdx < steps.length - 1) {
        timer = setTimeout(() => {
          setCurrentStepIdx((prev) => prev + 1);
        }, speed);
      } else {
        setIsPlaying(false);
      }
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIdx, steps.length, speed]);

  if (!steps || steps.length === 0) {
    return <div className="p-4 text-center text-slate-400">Provide input text to visualize Huffman Tree construction step-by-step.</div>;
  }

  const step = steps[currentStepIdx] || steps[0];

  return (
    <div className="step-visualizer-card">
      <div className="visualizer-header">
        <h3 className="section-title">
          <Cpu size={20} className="text-cyan-400" /> Step-by-Step Greedy Min-Heap Simulation
        </h3>
        <div className="step-badge">
          Step {currentStepIdx + 1} of {steps.length}
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="controls-bar">
        <button 
          className="btn-control" 
          onClick={() => { setCurrentStepIdx(0); setIsPlaying(false); }}
          title="Reset"
        >
          <RotateCcw size={16} /> Reset
        </button>

        <button 
          className="btn-control" 
          disabled={currentStepIdx === 0} 
          onClick={() => { setCurrentStepIdx(p => Math.max(0, p - 1)); setIsPlaying(false); }}
        >
          <SkipBack size={16} /> Prev
        </button>

        <button 
          className="btn-control highlight" 
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          {isPlaying ? 'Pause' : 'Play Simulation'}
        </button>

        <button 
          className="btn-control" 
          disabled={currentStepIdx >= steps.length - 1} 
          onClick={() => { setCurrentStepIdx(p => Math.min(steps.length - 1, p + 1)); setIsPlaying(false); }}
        >
          Next <SkipForward size={16} />
        </button>

        <div className="speed-selector">
          <span className="speed-label">Speed:</span>
          <button className={`speed-btn ${speed === 2000 ? 'active' : ''}`} onClick={() => setSpeed(2000)}>Slow</button>
          <button className={`speed-btn ${speed === 1200 ? 'active' : ''}`} onClick={() => setSpeed(1200)}>Med</button>
          <button className={`speed-btn ${speed === 500 ? 'active' : ''}`} onClick={() => setSpeed(500)}>Fast</button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="progress-track">
        <div 
          className="progress-fill" 
          style={{ width: `${((currentStepIdx + 1) / steps.length) * 100}%` }}
        />
      </div>

      {/* Current Step Description Callout */}
      <div className="action-box">
        <div className="action-tag">Algorithmic Action</div>
        <p className="action-text">{step.action}</p>
      </div>

      {/* Min-Heap Active Forest Render */}
      <div className="heap-container">
        <div className="heap-header">
          <Layers size={16} /> Current Min-Heap Forest ({step.heapState.length} tree node{step.heapState.length > 1 ? 's' : ''})
        </div>
        <div className="heap-nodes-grid">
          {step.heapState.map((treeRoot, idx) => (
            <div key={idx} className="tree-card">
              <div className="tree-card-badge">Min-Heap Pos #{idx + 1} (Freq: {treeRoot.freq})</div>
              <svg width="100%" height="220" viewBox="0 0 200 220">
                <MinHeapTreeRender node={treeRoot} x={100} y={30} dx={45} />
              </svg>
            </div>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .step-visualizer-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(56, 189, 248, 0.2); border-radius: 1rem; padding: 1.5rem; margin-top: 1rem; }
        .visualizer-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .step-badge { background: rgba(56, 189, 248, 0.15); color: #38bdf8; padding: 0.25rem 0.75rem; border-radius: 999px; font-weight: 700; font-size: 0.85rem; border: 1px solid rgba(56, 189, 248, 0.3); }
        .controls-bar { display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; margin-bottom: 1rem; }
        .btn-control { display: flex; align-items: center; gap: 0.5rem; background: rgba(30, 41, 59, 0.8); border: 1px solid rgba(148, 163, 184, 0.2); color: #f8fafc; padding: 0.5rem 1rem; border-radius: 0.5rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
        .btn-control:hover:not(:disabled) { background: rgba(51, 65, 85, 1); border-color: #38bdf8; }
        .btn-control:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-control.highlight { background: #38bdf8; color: #0f172a; border-color: #38bdf8; }
        .btn-control.highlight:hover { background: #0284c7; color: #fff; }
        .speed-selector { margin-left: auto; display: flex; align-items: center; gap: 0.4rem; background: rgba(0,0,0,0.3); padding: 0.25rem; border-radius: 0.5rem; }
        .speed-label { font-size: 0.75rem; color: #94a3b8; margin-right: 0.25rem; }
        .speed-btn { background: none; border: none; color: #94a3b8; font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 0.25rem; cursor: pointer; }
        .speed-btn.active { background: #38bdf8; color: #0f172a; font-weight: 700; }
        .progress-track { height: 6px; background: rgba(255,255,255,0.1); border-radius: 999px; overflow: hidden; margin-bottom: 1.25rem; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #38bdf8, #818cf8); transition: width 0.3s ease; }
        .action-box { background: rgba(14, 165, 233, 0.08); border-left: 4px solid #38bdf8; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1.5rem; }
        .action-tag { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 1px; color: #38bdf8; font-weight: 800; margin-bottom: 0.25rem; }
        .action-text { color: #f1f5f9; font-size: 0.95rem; line-height: 1.5; margin: 0; }
        .heap-container { background: rgba(0,0,0,0.25); border-radius: 0.75rem; padding: 1rem; }
        .heap-header { font-size: 0.85rem; color: #94a3b8; font-weight: 700; display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; }
        .heap-nodes-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
        .tree-card { background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(255,255,255,0.1); border-radius: 0.5rem; padding: 0.5rem; text-align: center; }
        .tree-card-badge { font-size: 0.7rem; color: #fbbf24; font-weight: 700; margin-bottom: 0.5rem; }
      `}} />
    </div>
  );
}
