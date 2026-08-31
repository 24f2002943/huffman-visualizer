export class HuffmanNode {
  constructor(char, freq, left = null, right = null) {
    this.char = char;
    this.freq = freq;
    this.left = left;
    this.right = right;
    this.minChar = char !== null ? char : Math.min(left.minChar, right.minChar);
  }
}

export const buildHuffmanTreeFromFreq = (freqMap, isBinary = false) => {
  const nodes = Object.entries(freqMap).map(([char, freq]) => {
    let actualChar;
    // Strictly detect numeric keys (bytes 0-255)
    if (/^\d+$/.test(char)) {
      const code = parseInt(char);
      actualChar = isBinary ? code : String.fromCharCode(code);
    } else {
      actualChar = char;
    }
    return new HuffmanNode(actualChar, freq);
  });

  if (nodes.length === 0) return null;
  if (nodes.length === 1) {
    const node = nodes[0];
    return new HuffmanNode(null, node.freq, node, null);
  }

  while (nodes.length > 1) {
    nodes.sort((a, b) => {
      if (a.freq !== b.freq) return a.freq - b.freq;
      return a.minChar - b.minChar;
    });
    const left = nodes.shift();
    const right = nodes.shift();
    const parent = new HuffmanNode(null, left.freq + right.freq, left, right);
    nodes.push(parent);
  }
  return nodes[0];
};

export const buildHuffmanTree = (data) => {
  if (!data || data.length === 0) return null;

  const freqMap = {};
  if (typeof data === 'string') {
    for (const char of data) {
      freqMap[char] = (freqMap[char] || 0) + 1;
    }
  } else {
    for (const byte of data) {
      freqMap[byte] = (freqMap[byte] || 0) + 1;
    }
  }

  const isBinary = data instanceof Uint8Array;
  return buildHuffmanTreeFromFreq(freqMap, isBinary);
};

export const getHuffmanBuildSteps = (data) => {
  if (!data || data.length === 0) return [];

  const freqMap = {};
  if (typeof data === 'string') {
    for (const char of data) {
      freqMap[char] = (freqMap[char] || 0) + 1;
    }
  } else {
    for (const byte of data) {
      freqMap[byte] = (freqMap[byte] || 0) + 1;
    }
  }

  const isBinary = data instanceof Uint8Array;
  const initialNodes = Object.entries(freqMap).map(([char, freq]) => {
    let actualChar;
    if (/^\d+$/.test(char)) {
      const code = parseInt(char);
      actualChar = isBinary ? code : String.fromCharCode(code);
    } else {
      actualChar = char;
    }
    return new HuffmanNode(actualChar, freq);
  });

  const steps = [];

  // Sort initial nodes min-heap style
  let nodes = [...initialNodes].sort((a, b) => {
    if (a.freq !== b.freq) return a.freq - b.freq;
    return a.minChar - b.minChar;
  });

  steps.push({
    stepIndex: 0,
    action: `Counted frequencies for ${Object.keys(freqMap).length} unique symbol(s) and initialized Min-Heap.`,
    heapState: [...nodes],
    popped: [],
    merged: null,
  });

  if (nodes.length === 1) {
    const single = nodes[0];
    const parent = new HuffmanNode(null, single.freq, single, null);
    steps.push({
      stepIndex: 1,
      action: `Single unique symbol found. Created dummy parent root for symbol '${single.char}'.`,
      heapState: [parent],
      popped: [single],
      merged: parent,
    });
    return steps;
  }

  let stepCounter = 1;
  while (nodes.length > 1) {
    nodes.sort((a, b) => {
      if (a.freq !== b.freq) return a.freq - b.freq;
      return a.minChar - b.minChar;
    });

    const left = nodes.shift();
    const right = nodes.shift();

    const parent = new HuffmanNode(null, left.freq + right.freq, left, right);

    const leftLabel = left.char !== null ? `'${left.char === ' ' ? 'SPACE' : left.char}' (${left.freq})` : `Internal Subtree (${left.freq})`;
    const rightLabel = right.char !== null ? `'${right.char === ' ' ? 'SPACE' : right.char}' (${right.freq})` : `Internal Subtree (${right.freq})`;

    steps.push({
      stepIndex: stepCounter++,
      action: `Popped two minimum frequency nodes: ${leftLabel} and ${rightLabel}. Created combined Parent node (Freq = ${parent.freq}). Pushed back into Min-Heap.`,
      heapState: [...nodes, parent].sort((a, b) => a.freq - b.freq),
      popped: [left, right],
      merged: parent,
    });

    nodes.push(parent);
  }

  steps.push({
    stepIndex: stepCounter,
    action: `Huffman Tree construction completed! Single root node remaining with total frequency ${nodes[0].freq}.`,
    heapState: [nodes[0]],
    popped: [],
    merged: nodes[0],
  });

  return steps;
};

export const generateCodes = (node, prefix = "", codes = {}) => {
  if (!node) return codes;

  if (node.char !== null) {
    codes[node.char] = prefix;
  }

  generateCodes(node.left, prefix + "0", codes);
  generateCodes(node.right, prefix + "1", codes);

  return codes;
};

export const encodeData = (data, codes) => {
  let totalBits = 0;
  for (let i = 0; i < data.length; i++) {
    totalBits += codes[data[i]].length;
  }
  
  const padding = (8 - (totalBits % 8)) % 8;
  const packedData = new Uint8Array(Math.ceil(totalBits / 8));
  let bitPos = 0;

  for (let i = 0; i < data.length; i++) {
    const code = codes[data[i]];
    for (let j = 0; j < code.length; j++) {
      if (code[j] === '1') {
        packedData[bitPos >> 3] |= (1 << (7 - (bitPos & 7)));
      }
      bitPos++;
    }
  }
  return { packedData, padding, totalBits };
};

export const decodeData = (packedData, padding, tree, originalSize, isBinary = false) => {
  const result = isBinary ? new Uint8Array(originalSize) : [];
  let curr = tree;
  let resultOffset = 0;
  const totalBits = (packedData.length * 8) - padding;

  for (let i = 0; i < totalBits; i++) {
    const bit = (packedData[i >> 3] >> (7 - (i & 7))) & 1;
    curr = bit === 0 ? curr.left : curr.right;
    if (curr.char !== null) {
      if (isBinary) result[resultOffset++] = curr.char;
      else result.push(curr.char);
      curr = tree;
    }
  }
  return isBinary ? result : result.join("");
};

// Removed packBits in favor of direct encodeData packing

export const createHuffmanFile = (originalData, tree, codes, fileName = "archive.txt") => {
  const encoder = new TextEncoder();
  const isBinary = originalData instanceof Uint8Array;
  const freqMap = {};
  const getFreq = (node) => {
    if (node.char !== null) freqMap[node.char] = node.freq;
    if (node.left) getFreq(node.left);
    if (node.right) getFreq(node.right);
  };
  getFreq(tree);

  const nameBytes = encoder.encode(fileName);
  const entries = Object.entries(freqMap);
  const treeBytes = new Uint8Array(2 + entries.length * 5); // 2 count + [char 1, freq 4]
  const treeView = new DataView(treeBytes.buffer);
  treeView.setUint16(0, entries.length, true);
  entries.forEach(([char, freq], i) => {
    // For numeric keys (byte values like "37"), parse the integer.
    // For single-char string keys (like "h"), use charCodeAt.
    // Object.entries always returns string keys, so typeof is always 'string'.
    const charCode = /^\d+$/.test(char) ? parseInt(char) : char.charCodeAt(0);
    treeBytes[2 + i * 5] = charCode;
    treeView.setUint32(3 + i * 5, freq, true);
  });

  const { packedData, padding, totalBits } = encodeData(originalData, codes);

  const file = new Uint8Array(
    4 + // Magic (HUFF)
    1 + // Type (0: text, 1: binary)
    1 + // Name Len
    nameBytes.length +
    4 + // Original Size
    4 + // Tree Size (Binary Table)
    treeBytes.length +
    1 + // Padding
    packedData.length
  );

  let offset = 0;
  const view = new DataView(file.buffer);

  // Magic
  file.set(encoder.encode("HUFF"), offset); offset += 4;
  // Type
  file[offset] = isBinary ? 1 : 0; offset += 1;
  // Name
  file[offset] = nameBytes.length; offset += 1;
  file.set(nameBytes, offset); offset += nameBytes.length;
  // Original Size
  view.setUint32(offset, originalData.length, true); offset += 4;
  // Tree Size
  view.setUint32(offset, treeBytes.length, true); offset += 4;
  // Tree Data
  file.set(treeBytes, offset); offset += treeBytes.length;
  // Padding
  file[offset] = padding; offset += 1;
  // Data
  file.set(packedData, offset);

  return {
    file,
    segments: [
      { name: "Magic", start: 0, end: 4, value: "HUFF", color: "#60a5fa" },
      { name: "Type", start: 4, end: 5, value: isBinary ? "Binary" : "Text", color: "#6366f1" },
      { name: "Filename", start: 5, end: 5 + 1 + nameBytes.length, value: fileName, color: "#f87171" },
      { name: "Original Size", start: 6 + nameBytes.length, end: 10 + nameBytes.length, value: originalData.length, color: "#f472b6" },
      { name: "Tree Metadata", start: 10 + nameBytes.length, end: 14 + nameBytes.length, value: `${entries.length} entries`, color: "#fbbf24" },
      { name: "Tree Content", start: 14 + nameBytes.length, end: 14 + nameBytes.length + treeBytes.length, value: "Binary Freq Map", color: "#c084fc" },
      { name: "Padding", start: 14 + nameBytes.length + treeBytes.length, end: 15 + nameBytes.length + treeBytes.length, value: padding, color: "#4ade80" },
      { name: "Encoded Data", start: 15 + nameBytes.length + treeBytes.length, end: file.length, value: `${packedData.length} bytes`, color: "#2dd4bf" }
    ]
  };
};

export const parseHuffmanFile = (fileBuffer) => {
  const decoder = new TextDecoder();
  const view = new DataView(fileBuffer.buffer, fileBuffer.byteOffset, fileBuffer.byteLength);
  let offset = 0;

  const magic = decoder.decode(fileBuffer.slice(0, 4));
  if (magic !== "HUFF") throw new Error("Invalid Huffman file");
  offset += 4;

  const isBinary = fileBuffer[offset] === 1; offset += 1;

  const nameLen = fileBuffer[offset]; offset += 1;
  const fileName = decoder.decode(fileBuffer.slice(offset, offset + nameLen));
  offset += nameLen;

  const originalSize = view.getUint32(offset, true); offset += 4;
  const treeSize = view.getUint32(offset, true); offset += 4;
  
  const freqMap = {};
  const entryCount = view.getUint16(offset, true);
  for (let i = 0; i < entryCount; i++) {
    const charCode = fileBuffer[offset + 2 + i * 5];
    const freq = view.getUint32(offset + 3 + i * 5, true);
    freqMap[charCode] = freq;
  }
  offset += treeSize;

  const padding = fileBuffer[offset]; offset += 1;
  const encodedData = fileBuffer.slice(offset);

  return { isBinary, fileName, originalSize, freqMap, padding, encodedData };
};

export const decompressHuffmanFile = (fileBuffer) => {
  const { isBinary, fileName, originalSize, freqMap, padding, encodedData } = parseHuffmanFile(fileBuffer);
  const tree = buildHuffmanTreeFromFreq(freqMap, isBinary);
  const data = decodeData(encodedData, padding, tree, originalSize, isBinary);
  return { fileName, data };
};

export const formatHex = (byteArray) => {
  return Array.from(byteArray)
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join(" ");
};
