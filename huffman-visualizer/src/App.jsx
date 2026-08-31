import React, { useState, useMemo, useEffect } from 'react';
import { Download, FileText, Share2, Binary, Cpu, Info, Upload, Box, Settings, CheckCircle, PlayCircle, BarChart2, GitCompare, BookOpen } from 'lucide-react';
import { buildHuffmanTree, buildHuffmanTreeFromFreq, generateCodes, encodeData, decodeData, createHuffmanFile, parseHuffmanFile, decompressHuffmanFile, formatHex, HuffmanNode } from './utils/huffman';
import StepByStepVisualizer from './components/StepByStepVisualizer';
import FrequencyChart from './components/FrequencyChart';
import AlgorithmComparison from './components/AlgorithmComparison';
import DAATheoryPanel from './components/DAATheoryPanel';

const TreeView = ({ node, x, y, level, dx }) => {
  if (!node) return null;

  const leftX = x - dx;
  const rightX = x + dx;
  const nextY = y + 80;
  const nextDx = dx * 0.5;

  return (
    <g>
      {node.left && (
        <>
          <line x1={x} y1={y} x2={leftX} y2={nextY} className="link-line" />
          <TreeView node={node.left} x={leftX} y={nextY} level={level + 1} dx={nextDx} />
          <text x={(x + leftX) / 2 - 10} y={(y + nextY) / 2} fill="#94a3b8" fontSize="10">0</text>
        </>
      )}
      {node.right && (
        <>
          <line x1={x} y1={y} x2={rightX} y2={nextY} className="link-line" />
          <TreeView node={node.right} x={rightX} y={nextY} level={level + 1} dx={nextDx} />
          <text x={(x + rightX) / 2 + 10} y={(y + nextY) / 2} fill="#94a3b8" fontSize="10">1</text>
        </>
      )}
      <circle cx={x} cy={y} r="22" className="node-circle" />
      <text x={x} y={y} className="node-text">
        {node.char ? (node.char === " " ? "SPC" : node.char) : node.freq}
      </text>
    </g>
  );
};

const FileInspector = ({ segments, file, onHover }) => {
  return (
    <div className="file-inspector">
      {segments.map((seg, i) => (
        <div 
          key={i} 
          className="seg-card" 
          style={{ borderLeft: `4px solid ${seg.color}` }}
          onMouseEnter={() => onHover(seg)}
          onMouseLeave={() => onHover(null)}
        >
          <div className="seg-info">
            <span className="seg-name">{seg.name}</span>
            <span className="seg-range">[{seg.start} - {seg.end}]</span>
          </div>
          <div className="seg-value">{seg.value}</div>
        </div>
      ))}
    </div>
  );
};

function App() {
  const [activeTab, setActiveTab] = useState('compress');
  const [mode, setMode] = useState('text');
  const [input, setInput] = useState("huffman coding is an efficient greedy algorithm for data compression");
  const [binaryFile, setBinaryFile] = useState(null);
  const [hoveredSeg, setHoveredSeg] = useState(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const HEX_LIMIT = 5000; // Limit rendering bytes to avoid lag
  
  const huffmanData = useMemo(() => {
    const encoder = new TextEncoder();
    // Always use Uint8Array for binary files to preserve byte values correctly
    const data = binaryFile ? binaryFile.buffer : encoder.encode(input);
    if (!data || data.length === 0) return null;

    const tree = buildHuffmanTree(data);
    const codes = generateCodes(tree);
    const fileName = mode === 'text' ? "text.txt" : binaryFile.name;
    const { file, segments } = createHuffmanFile(data, tree, codes, fileName);
    const hex = formatHex(file);
    
    // For the UI we only show a preview of bits if the file is small
    let previewBits = "";
    if (data.length < 5000) {
      for (let i = 0; i < data.length; i++) {
        previewBits += codes[data[i]];
      }
    } else {
      previewBits = "Binary stream too large for web preview...";
    }
    
    const originalSize = data.length * 8;
    const compressedSize = file.length * 8;
    const ratio = (compressedSize / originalSize).toFixed(4);
    const saved = ((1 - (compressedSize / originalSize)) * 100).toFixed(1);

    // INTEGRITY SELF-TEST (Internal Quality Control)
    const selfTest = decompressHuffmanFile(file);
    let isIdentical = true;
    if (selfTest.data.length !== data.length) {
      isIdentical = false;
    } else {
      for (let i = 0; i < data.length; i++) {
        if (selfTest.data[i] !== data[i]) {
          console.error(`INTEGRITY FAILED at byte ${i}: Expected ${data[i]}, Got ${selfTest.data[i]}`);
          isIdentical = false;
          break;
        }
      }
    }

    if (!isIdentical) {
      console.error("CRITICAL: Compression integrity check failed!");
      const previewLen = Math.min(50, data.length);
      console.log("Original (first 50 bytes):", Array.from(data.slice(0, previewLen)).map(b => b.toString(16).padStart(2, '0')).join(' '));
      console.log("Reconstructed (first 50 bytes):", Array.from(selfTest.data.slice(0, previewLen)).map(b => b.toString(16).padStart(2, '0')).join(' '));
    }

    return { 
      tree, codes, bitString: previewBits, file, hex, segments, fileName, isIdentical, rawData: data,
      stats: { originalSize, compressedSize, ratio, saved, type: mode } 
    };
  }, [input, binaryFile, mode]);

  const downloadFile = () => {
    if (!huffmanData) return;
    const blob = new Blob([huffmanData.file], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${huffmanData.fileName}.huff`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleUploadForCompression = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setBinaryFile({
        name: file.name,
        buffer: new Uint8Array(event.target.result)
      });
      setMode('file');
    };
    reader.readAsArrayBuffer(file);
  };

  const getMimeType = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    const mimeMap = {
      'pdf':  'application/pdf',
      'txt':  'text/plain',
      'png':  'image/png',
      'jpg':  'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif':  'image/gif',
      'mp3':  'audio/mpeg',
      'mp4':  'video/mp4',
      'zip':  'application/zip',
      'json': 'application/json',
      'html': 'text/html',
      'csv':  'text/csv',
    };
    return mimeMap[ext] || 'application/octet-stream';
  };

  const handleDecompression = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = new Uint8Array(event.target.result);
        const { fileName, data } = decompressHuffmanFile(buffer);

        // Use correct MIME type so the browser opens/renders it properly
        const mimeType = getMimeType(fileName);
        const blob = new Blob([data instanceof Uint8Array ? data : new TextEncoder().encode(data)], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        alert(`✅ Successfully decompressed: ${fileName}\nMIME type: ${mimeType}\nSize: ${data.length} bytes`);
      } catch (err) {
        console.error('Decompression error:', err);
        alert(`❌ Failed to decompress: ${err.message}\n\nMake sure you are uploading a valid .huff file created by this tool.`);
      }
    };
    reader.readAsArrayBuffer(file);
  };


  return (
    <div className="app-container">
      <header>
        <h1>Huffman Visualizer & DAA Suite</h1>
        <p className="subtitle">Interactive Greedy Algorithm Simulator, File Compressor & Benchmarking Tool</p>
      </header>

      <div className="main-tabs">
        <button className={activeTab === 'compress' ? 'active' : ''} onClick={() => setActiveTab('compress')}>
          <FileText size={16} /> Compress
        </button>
        <button className={activeTab === 'decompress' ? 'active' : ''} onClick={() => setActiveTab('decompress')}>
          <Upload size={16} /> Decompress
        </button>
        <button className={activeTab === 'animation' ? 'active' : ''} onClick={() => setActiveTab('animation')}>
          <PlayCircle size={16} /> Tree Building Animation
        </button>
        <button className={activeTab === 'frequency' ? 'active' : ''} onClick={() => setActiveTab('frequency')}>
          <BarChart2 size={16} /> Frequency Analytics
        </button>
        <button className={activeTab === 'comparison' ? 'active' : ''} onClick={() => setActiveTab('comparison')}>
          <GitCompare size={16} /> Algorithm Benchmark
        </button>
        <button className={activeTab === 'theory' ? 'active' : ''} onClick={() => setActiveTab('theory')}>
          <BookOpen size={16} /> DAA Theory & Viva
        </button>
      </div>

      <div className="focused-container">
        {activeTab === 'animation' ? (
          <StepByStepVisualizer inputData={huffmanData?.rawData || input} />
        ) : activeTab === 'frequency' ? (
          <FrequencyChart inputData={huffmanData?.rawData || input} />
        ) : activeTab === 'comparison' ? (
          <AlgorithmComparison inputData={huffmanData?.rawData || input} />
        ) : activeTab === 'theory' ? (
          <DAATheoryPanel />
        ) : activeTab === 'compress' ? (

          <section className="glass-card full-width">
            <div className="flex-between">
              <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                <h2 className="section-title"><FileText size={20} /> Input</h2>
                <div className="toggle-group">
                  <button className={mode === 'text' ? 'active' : ''} onClick={() => setMode('text')}>Text</button>
                  <button className={mode === 'file' ? 'active' : ''} onClick={() => { if (!binaryFile) document.getElementById('binary-up').click(); else setMode('file'); }}>File</button>
                </div>
              </div>
              <label className="upload-label">
                <Upload size={16} /> Change File
                <input id="binary-up" type="file" onChange={handleUploadForCompression} hidden />
              </label>
            </div>
            
            {mode === 'text' && (
              <div style={{textAlign: 'right', marginTop: '-0.5rem', marginBottom: '0.5rem'}}>
                <button 
                  className="text-btn" 
                  style={{fontSize: '0.7rem'}}
                  onClick={() => setInput("Huffman coding is an efficient method of compressing data without losing any information. It is a greedy algorithm that assigns shorter binary codes to more frequent characters and longer codes to less frequent ones. This method was developed by David Huffman in 1952. By assigning shorter codes to common characters like 'e' and 't', and longer codes to rare ones like 'z' or 'q', the total number of bits required to represent the message is significantly reduced. In real-world scenarios, this technique is a core part of formats like JPEG and ZIP. However, it requires storing the 'dictionary' (the tree) inside the file, which adds a small fixed overhead. For very short messages, this overhead can sometimes be larger than the bits saved, as you'll see with tiny sentences!")}
                >
                  <Share2 size={12} /> Load Long Sample (Better Compression)
                </button>
              </div>
            )}

            {mode === 'text' ? (
              <textarea 
                value={input} 
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type something to compress..."
                className="minimal-textarea"
              />
            ) : (
              <div className="file-preview-compact">
                <Box size={32} color="var(--accent-primary)" />
                <div style={{flex: 1}}>
                  <div style={{fontWeight: 700}}>{binaryFile?.name}</div>
                  <div style={{color: 'var(--text-muted)', fontSize: '0.7rem'}}>{binaryFile?.buffer.length} bytes</div>
                </div>
                <button className="upload-label" onClick={() => setBinaryFile(null) || setMode('text')}>✕</button>
              </div>
            )}
            
            {huffmanData && (
              <div className="summary-row">
                {huffmanData?.stats.type === 'file' ? <CheckCircle className="nav-icon" /> : <Settings className="nav-icon" />}
                <div className="summary-item">
                  <span className="summary-label">Original</span>
                  <span className="summary-value">{huffmanData.stats.originalSize} bits</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Compressed</span>
                  <span className="summary-value">{huffmanData.stats.compressedSize} bits</span>
                </div>
                <div className="summary-item highlight">
                  <span className="summary-label">Saved</span>
                  <span className={`summary-value ${parseFloat(huffmanData.stats.saved) < 0 ? 'text-red' : ''}`}>
                    {huffmanData.stats.saved}%
                  </span>
                </div>
              </div>
            )}

            {huffmanData && parseFloat(huffmanData.stats.saved) < 0 && (
              <div className="info-box mb-4">
                <Info size={16} />
                <span>
                  <strong>Overhead Alert:</strong> Small inputs like this often result in a larger file because we must store the <strong>Huffman Tree</strong> (header metadata) to allow decompression later. Try a longer paragraph!
                </span>
              </div>
            )}
            
            <button className="download-btn-hero" onClick={downloadFile} disabled={!huffmanData}>
              <Download size={24} /> Download .huff Archive
            </button>

            <div className="advanced-toggle">
              <button 
                className={`text-btn ${showAdvanced ? 'active' : ''}`}
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                {showAdvanced ? 'Hide Technical Details ▴' : 'Show Technical Details ▾'}
              </button>
            </div>

            {showAdvanced && huffmanData && (
              <div className="technical-deep-dive">
                <hr className="divider" />
                <div className="tech-grid">
                  <div className="tech-col">
                    <h3 className="section-title"><Box size={18} /> Internal Structure</h3>
                    <FileInspector segments={huffmanData.segments} file={huffmanData.file} onHover={setHoveredSeg} />
                  </div>
                  <div className="tech-col">
                    <h3 className="section-title"><Binary size={18} /> Binary Stream</h3>
                    <div className="binary-viewer mini">
                      {huffmanData.file.length > HEX_LIMIT ? (
                        <div className="hex-alert">File too large to render bytes efficiently ({huffmanData.file.length} bytes)</div>
                      ) : (
                        huffmanData.hex.split(" ").map((byte, i) => {
                          const seg = huffmanData.segments.find(s => i >= s.start && i < s.end);
                          const isHovered = hoveredSeg && i >= hoveredSeg.start && i < hoveredSeg.end;
                          return (
                            <span 
                              key={i} 
                              className={`byte ${isHovered ? 'byte-hovered' : ''}`}
                              style={{ color: seg ? seg.color : 'inherit', opacity: hoveredSeg && !isHovered ? 0.3 : 1 }}
                            >
                              {byte}
                            </span>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
                <div className="full-width mt-4">
                  <h3 className="section-title"><Cpu size={18} /> Huffman Tree</h3>
                  <div className="tree-container small">
                    <svg width="100%" height="400" viewBox="0 0 800 400">
                      <TreeView node={huffmanData.tree} x={400} y={40} level={0} dx={180} />
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="glass-card full-width">
            <div className="decompress-hero">
              <Cpu size={48} color="var(--accent-primary)" />
              <h2>Restore Original File</h2>
              <p>Upload any .huff archive to perfectly recover your content.</p>
              
              <div className="drop-zone-hero" onClick={() => document.getElementById('decompress-up').click()}>
                <Upload size={32} />
                <span>Select Huffman Archive</span>
                <input id="decompress-up" type="file" onChange={handleDecompression} accept=".huff" hidden />
              </div>
            </div>
          </section>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .focused-container { max-width: 900px; margin: 0 auto; width: 100%; }
        .full-width { grid-column: span 2; }
        .minimal-textarea { min-height: 120px; font-size: 1.1rem; border: 1px solid var(--border-color); }
        .file-preview-compact { display: flex; align-items: center; gap: 1rem; background: rgba(0, 0, 0, 0.3); padding: 1rem; border-radius: 0.75rem; border: 1px solid var(--accent-primary); }
        .summary-row { display: flex; justify-content: space-around; background: rgba(0, 242, 255, 0.05); padding: 1.5rem; border-radius: 1rem; margin: 1.5rem 0; border: 1px solid rgba(0, 242, 255, 0.1); }
        .summary-item { display: flex; flex-direction: column; align-items: center; }
        .summary-label { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; }
        .summary-value { font-size: 1.2rem; font-weight: 700; color: var(--text-main); }
        .summary-item.highlight .summary-value { color: var(--accent-primary); }
        .download-btn-hero { width: 100%; display: flex; align-items: center; justify-content: center; gap: 1rem; background: var(--accent-primary); color: #000; border: none; padding: 1.25rem; border-radius: 1rem; font-size: 1.2rem; font-weight: 800; cursor: pointer; transition: all 0.3s; box-shadow: 0 0 20px rgba(0, 242, 255, 0.3); }
        .download-btn-hero:hover:not(:disabled) { transform: translateY(-3px); box-shadow: 0 0 30px rgba(0, 242, 255, 0.5); }
        .download-btn-hero:disabled { opacity: 0.5; cursor: not-allowed; filter: grayscale(1); }
        .advanced-toggle { text-align: center; margin-top: 1.5rem; }
        .text-btn { background: none; border: none; color: var(--accent-primary); cursor: pointer; opacity: 0.7; transition: 0.2s; font-size: 0.9rem; }
        .text-btn:hover { opacity: 1; text-decoration: underline; }
        .tech-grid { display: grid; grid-template-columns: 1fr 1.5fr; gap: 2rem; margin-top: 1.5rem; }
        .binary-viewer.mini { height: 250px; font-size: 0.7rem; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 4px; overflow-y: auto; padding: 0.5rem; background: rgba(0, 0, 0, 0.2); border-radius: 0.5rem; }
        .tree-container.small { height: 400px; }
        .divider { border: none; border-top: 1px solid var(--border-color); margin: 2rem 0; }
        .hex-alert { height: 100%; display: flex; align-items: center; justify-content: center; color: var(--text-muted); font-style: italic; background: rgba(0,0,0,0.2); border-radius: 0.5rem; padding: 1rem; text-align: center; }
        .decompress-hero { text-align: center; padding: 2rem 0; }
        .decompress-hero h2 { margin: 1rem 0 0.5rem; color: var(--text-main); }
        .decompress-hero p { color: var(--text-muted); margin-bottom: 2rem; }
        .drop-zone-hero { border: 2px dashed var(--accent-primary); border-radius: 1.5rem; padding: 3rem; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 1rem; transition: all 0.3s; background: rgba(0, 242, 255, 0.03); max-width: 400px; margin: 0 auto; }
        .drop-zone-hero:hover { background: rgba(0, 242, 255, 0.08); transform: scale(1.03); }
        .drop-zone-hero span { font-weight: 700; color: var(--accent-primary); }
        .upload-label { cursor: pointer; color: var(--accent-primary); font-size: 0.8rem; display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; border: 1px solid var(--border-color); border-radius: 0.5rem; transition: all 0.2s; }
        .upload-label:hover { background: rgba(0, 242, 255, 0.1); border-color: var(--accent-primary); }
        .text-red { color: #ff4d4d !important; }
        .info-box { display: flex; align-items: flex-start; gap: 0.75rem; background: rgba(255, 191, 0, 0.05); border: 1px solid rgba(255, 191, 0, 0.2); padding: 1rem; border-radius: 0.75rem; font-size: 0.85rem; color: #fbbf24; line-height: 1.4; }
        .info-box strong { color: #fff; }
        .file-inspector { display: grid; gap: 0.75rem; }
        .seg-card { background: rgba(0, 0, 0, 0.2); padding: 1rem; border-radius: 0.75rem; cursor: crosshair; transition: transform 0.2s; }
        .seg-card:hover { transform: translateX(5px); background: rgba(255, 255, 255, 0.05); }
        .seg-info { display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-muted); margin-bottom: 0.25rem; }
        .seg-name { font-weight: 700; text-transform: uppercase; }
        .seg-value { font-size: 1rem; color: var(--text-main); font-family: 'JetBrains Mono', monospace; }
        .byte-hovered { background: rgba(255, 255, 255, 0.1); border-radius: 4px; box-shadow: 0 0 10px rgba(255, 255, 255, 0.2); }
        .code-table { display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .code-item { background: rgba(0, 0, 0, 0.3); padding: 0.4rem 0.8rem; border-radius: 0.5rem; display: flex; align-items: center; gap: 0.5rem; border: 1px solid var(--border-color); }
        .code-value { font-family: 'JetBrains Mono', monospace; color: var(--accent-primary); font-size: 0.8rem; }
        .mb-2 { margin-bottom: 2rem; }
        .mt-4 { margin-top: 1.5rem; }
      `}} />
    </div>
  );
}

export default App;
