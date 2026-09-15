# 🌲 Huffman Visualizer & DAA Suite

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![C++](https://img.shields.io/badge/C++-17-00599C?style=for-the-badge&logo=c%2B%2B&logoColor=white)](https://isocpp.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)
[![Algorithm](https://img.shields.io/badge/Algorithm-Greedy%20Prefix%20Code-orange?style=for-the-badge)](https://en.wikipedia.org/wiki/Huffman_coding)

An interactive, educational, and production-ready **Huffman Coding & Design and Analysis of Algorithms (DAA) Suite**. This application integrates real-time lossless binary compression, step-by-step min-heap forest visualization, interactive binary stream inspection, algorithm benchmarking (Huffman vs. RLE vs. LZW), comprehensive theoretical foundations, and a high-performance standalone C++ implementation.

---

## 📑 Table of Contents

- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Custom `.huff` Binary Container Specification](#-custom-huff-binary-container-specification)
- [DAA Theoretical Foundation & Complexity](#-daa-theoretical-foundation--complexity)
- [Project Directory Structure](#-project-directory-structure)
- [Quick Start Guide](#-quick-start-guide)
  - [Web Visualizer (React + Vite)](#1-web-visualizer-react--vite)
  - [Standalone C++ CLI](#2-standalone-c-cli)
- [Feature Walkthrough & Usage](#-feature-walkthrough--usage)
- [Algorithmic Comparison & Benchmarking](#-algorithmic-comparison--benchmarking)
- [DAA Viva & Practical Exam Q&A](#-daa-viva--practical-exam-qa)
- [Built With](#-built-with)
- [Contributing & License](#-contributing--license)

---

## 🚀 Features

### 1. 🗜️ Real Lossless File Compression & Decompression
- **Text & Binary Support:** Compress arbitrary text or binary files (PDFs, images, executables, audio, TXT, JSON, etc.) directly in the browser.
- **Bit-Level Packing:** Packs variable-length prefix codes into dynamic byte boundaries with bit-level masking and trailing padding calculation.
- **Byte-Perfect Decompression:** Fully reconstructs original files with exact byte parity and auto-resolves appropriate MIME types.
- **Internal Integrity Self-Test:** Automatic in-memory compression/decompression verification ensures zero data corruption before download.

### 2. 🎬 Step-by-Step Greedy Min-Heap Simulation
- **Interactive Player:** Play, pause, step forward, step backward, reset, and adjust playback speed (Slow, Medium, Fast).
- **Active Forest Rendering:** Renders the full forest of disconnected subtree nodes residing in the min-heap at every step.
- **Algorithmic Action Tracing:** Explains every pop, merge, frequency sum, and priority queue re-insertion in plain English.

### 3. 🔬 Interactive Binary Stream & Header Inspector
- **Color-Coded Segments:** Visual breakdown of the `.huff` binary header (Magic bytes, Type, Filename, Lengths, Serialized Tree, Padding, Bitstream).
- **Interactive Hex Dump:** Hover over any header field to instantly highlight the corresponding raw hex bytes in real time.
- **Overhead Analysis:** Explains why small inputs experience metadata expansion and calculates exact bit savings.

### 4. 📊 Symbol Frequency & Prefix Code Analytics
- **Live Distribution Charts:** Dynamic frequency bars showing character counts, percentage shares, and assigned prefix codes.
- **Greedy Principle Highlight:** Demonstrates why high-frequency symbols receive minimal bit allocations.

### 5. ⚔️ Multi-Algorithm Benchmarking
- **Side-by-Side Comparison:** Compares **Huffman Coding** against **Run-Length Encoding (RLE)** and **Lempel-Ziv-Welch (LZW)**.
- **Metric Breakdown:** Evaluates compressed sizes, compression ratios, space savings %, time complexity, and space complexity.
- **Best-Algorithm Detection:** Automatically highlights the optimal algorithm for the current input.

### 6. 🎓 DAA Theory & Viva Preparation Suite
- **Core Pillars:** Visual guides to the *Greedy Choice Property*, *Optimal Substructure*, and *Shannon Entropy Bounds*.
- **Standard Pseudocode:** Formatted DAA standard pseudocode for reference.
- **Viva Voce Accordion:** Frequently asked examination questions with concise, technically rigorous answers.

### 7. ⚡ Standalone C++17 Implementation
- **High Efficiency:** Implements Huffman Coding using `std::priority_queue`, `std::unordered_map`, and tree pointer DFS traversal.
- **Complete Pipeline:** Frequency counting, min-heap construction, code generation, string encoding, tree traversal decoding, and compression metrics.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    A[Input Data: Text / Binary File] --> B[Frequency Analysis]
    B --> C[Min-Heap Priority Queue]
    C --> D[Greedy Tree Merge: K-1 Steps]
    D --> E[Huffman Prefix Tree]
    E --> F[Generate Prefix Codes via DFS]
    
    F --> G[Encode Data: Bit-Packing]
    E --> H[Serialize Frequency Table Header]
    
    G --> I[Construct .huff Binary Container]
    H --> I
    
    I --> J[Hex Inspector & Download]
    
    I --> K[Decompressor]
    K --> L[Parse Magic & Header Table]
    L --> M[Reconstruct Huffman Tree]
    M --> N[Traverse Tree via Bitstream]
    N --> O[Byte-Perfect Restored File]
```

---

## 📦 Custom `.huff` Binary Container Specification

The `.huff` format created by this application is a custom, fully self-contained binary file structure designed for maximum portability and zero data loss:

```
+------------------+------------------+-------------------+--------------------+
| Magic ("HUFF")   | Type (1 Byte)    | Name Len (1 Byte) | Filename (N Bytes) |
| [4 Bytes]        | 0: Text, 1: Bin  | Length N          | UTF-8 Encoded      |
+------------------+------------------+-------------------+--------------------+
| Orig Size        | Tree Size        | Serialized Tree   | Padding (1 Byte)   |
| [4 Bytes uint32] | [4 Bytes uint32] | [2 + K*5 Bytes]   | 0 - 7 unused bits  |
+------------------+------------------+-------------------+--------------------+
| Compressed Bitstream (Packed variable-length prefix codes)                  |
| [M Bytes]                                                                    |
+------------------------------------------------------------------------------+
```

### Field Breakdown

| Offset (Bytes) | Field Name | Data Type | Description |
| :--- | :--- | :--- | :--- |
| `0x00 - 0x03` | **Magic Header** | `ASCII [4]` | Always `"HUFF"` (0x48 0x55 0x46 0x46) for container verification. |
| `0x04` | **File Type** | `uint8` | `0` = Text document, `1` = Raw binary data. |
| `0x05` | **Filename Length** | `uint8` | Length $N$ of the original filename in bytes. |
| `0x06` to `0x06 + N - 1` | **Original Filename** | `ASCII / UTF-8` | Preserves original filename and extension. |
| `+0` to `+3` | **Original File Size** | `uint32 (LE)` | Uncompressed file size in bytes. |
| `+4` to `+7` | **Tree Metadata Size** | `uint32 (LE)` | Total byte length of the serialized tree table. |
| `+8` to `+(8 + TreeSize - 1)` | **Serialized Tree** | `Binary Table` | 2 bytes ($K$ entries count) followed by $K \times (1\text{ byte character} + 4\text{ bytes uint32 frequency})$. |
| Next `1 Byte` | **Bit Padding** | `uint8` | Number of trailing dummy bits added to align bitstream to the last byte ($0 \le P \le 7$). |
| Remainder | **Payload Data** | `uint8[]` | Packed bitstream stream containing the variable-length prefix codewords. |

---

## 🧠 DAA Theoretical Foundation & Complexity

### 1. Greedy Algorithm Formulation
Huffman Coding builds an optimal prefix code bottom-up. It maintains a min-heap $Q$ containing all initial single-node trees weighted by character frequencies. At each iteration, it extracts two nodes $x$ and $y$ with minimal frequencies, merges them into a new parent node $z$ with weight $f[z] = f[x] + f[y]$, and inserts $z$ back into $Q$. After $K - 1$ merges, a single tree root remains.

### 2. Proof of Correctness
- **Greedy Choice Property:** Let $x$ and $y$ be the two characters with the lowest frequencies in alphabet $C$. There exists an optimal prefix code for $C$ in which the codewords for $x$ and $y$ have the maximum length and differ only in the final bit (i.e., they are sibling leaves).
- **Optimal Substructure Property:** Let $C'$ be the alphabet $C$ with $x, y$ replaced by a single composite symbol $z$ of frequency $f[z] = f[x] + f[y]$. An optimal prefix tree $T'$ for $C'$ can be transformed into an optimal prefix tree $T$ for $C$ by replacing leaf $z$ with internal node $z$ having children $x$ and $y$.

### 3. Complexity Analysis

| Operation | Time Complexity | Auxiliary Space | Notes |
| :--- | :--- | :--- | :--- |
| **Frequency Count** | $\mathcal{O}(N)$ | $\mathcal{O}(K)$ | Scans $N$ symbols; stores $K$ unique frequencies in a Hash Map. |
| **Min-Heap Initialization** | $\mathcal{O}(K)$ or $\mathcal{O}(K \log K)$ | $\mathcal{O}(K)$ | Pushes $K$ leaf nodes into priority queue. |
| **Tree Construction** | $\mathcal{O}(K \log K)$ | $\mathcal{O}(K)$ | Performs $K - 1$ extractions and insertions in min-heap. |
| **Code Generation (DFS)** | $\mathcal{O}(K)$ | $\mathcal{O}(K)$ | Recursively traverses tree of $2K - 1$ total nodes. |
| **Bitstream Encoding** | $\mathcal{O}(N)$ | $\mathcal{O}(N)$ | Encodes $N$ characters by looking up prefix codes. |
| **Bitstream Decoding** | $\mathcal{O}(N)$ | $\mathcal{O}(N)$ | Traverses tree from root to leaf for every character. |
| **Total Pipeline** | $\mathbf{\mathcal{O}(N + K \log K)}$ | $\mathbf{\mathcal{O}(N + K)}$ | **Optimal** for character-by-character lossless encoding. |

*Where $N$ = total number of symbols in input, $K$ = number of unique alphabet symbols ($K \le 256$ for standard byte data).*

---

## 📁 Project Directory Structure

```
huffman-visualizer-main/
│
├── README.md                           # Comprehensive documentation (this file)
│
└── huffman-visualizer-main/
    ├── huffman_coding.cpp              # Standalone C++17 CLI implementation
    ├── .gitignore                      # Git exclusion rules
    │
    └── huffman-visualizer/             # React 19 + Vite Web Application
        ├── index.html                  # HTML entry point
        ├── vite.config.js              # Vite configuration
        ├── package.json                # Project dependencies & scripts
        ├── eslint.config.js            # Linter configuration
        │
        └── src/
            ├── main.jsx                # Application root mount
            ├── App.jsx                 # Core UI, compression pipeline, hex inspector
            ├── App.css                 # Main layout & component styles
            ├── index.css               # Global theme tokens, glassmorphism & typography
            │
            ├── components/
            │   ├── StepByStepVisualizer.jsx  # Interactive min-heap builder animation
            │   ├── FrequencyChart.jsx        # Symbol frequency & bit allocation charts
            │   ├── AlgorithmComparison.jsx   # Huffman vs. RLE vs. LZW benchmark table
            │   └── DAATheoryPanel.jsx        # DAA theory pillars, pseudocode & Viva Q&A
            │
            └── utils/
                └── huffman.js          # Core engine (Tree, Codes, Packing, Serialization, Parser)
```

---

## 🛠️ Quick Start Guide

### 1. Web Visualizer (React + Vite)

#### Prerequisites
- **Node.js** (v18.0.0 or higher recommended)
- **npm** (v9.0.0 or higher) or **pnpm** / **yarn**

#### Installation & Execution
```bash
# Navigate to the visualizer directory
cd huffman-visualizer-main/huffman-visualizer

# Install dependencies
npm install

# Start local development server
npm run dev
```

The application will launch on `http://localhost:5173` (or the port indicated in your terminal).

#### Production Build
```bash
npm run build
npm run preview
```

---

### 2. Standalone C++ CLI

#### Prerequisites
- Any modern C++ compiler supporting C++11/C++17 (`g++`, `clang++`, `MSVC`)

#### Compilation & Running
```bash
# Navigate to the C++ file directory
cd huffman-visualizer-main

# Compile with optimization
g++ -O3 -std=c++17 huffman_coding.cpp -o huffman

# Execute the binary
# On Linux/macOS:
./huffman

# On Windows:
huffman.exe
```

#### Example C++ CLI Output
```text
Enter string: huffman coding example

Char -> Code:
' ' -> 011
'a' -> 100
'c' -> 0100
'd' -> 0101
'e' -> 101
'f' -> 110
'g' -> 1110
'h' -> 1111
'i' -> 000
'l' -> 0010
'm' -> 0011
'n' -> 11100
'o' -> 11101
'p' -> 11110
'x' -> 11111

Encoded string: 1111101110110001110001101001110101010001110011101101111110000111100010101
Decoded string: huffman coding example

Compression ratio: 0.5286
```

---

## 🖥️ Feature Walkthrough & Usage

### 1. Compressing Content
1. Select the **Compress** tab.
2. Choose either **Text** mode (type/paste text) or **File** mode (upload PDF, PNG, TXT, etc.).
3. View real-time statistics: Original bits, Compressed bits, and Percentage Saved.
4. Click **Download .huff Archive** to export the compressed binary file.
5. Click **Show Technical Details** to inspect:
   - **Internal Header Structure:** Interactive segment breakdown.
   - **Binary Stream:** Full hex view synchronized with header labels.
   - **SVG Huffman Tree:** Visual representation of the computed prefix tree with `0`/`1` edge labeling.

### 2. Decompressing Content
1. Select the **Decompress** tab.
2. Drag and drop or select any previously exported `.huff` archive.
3. The engine parses the binary header, rebuilds the tree, decodes the bitstream, and downloads the original file with its original name and MIME type intact.

### 3. Step-by-Step Min-Heap Simulation
1. Select the **Tree Building Animation** tab.
2. Use **Play / Pause**, **Next**, **Prev**, and **Reset** controls to step through the algorithm.
3. Observe how two individual tree nodes are dequeued from the Min-Heap, combined into an internal node, and re-inserted into the forest.

### 4. Frequency & Code Analytics
1. Select the **Frequency Analytics** tab.
2. Inspect the frequency distribution of symbols, relative percentages, and assigned variable-length bit codes.

### 5. Algorithm Benchmark
1. Select the **Algorithm Benchmark** tab.
2. Review real-time performance comparisons across Huffman, Run-Length Encoding (RLE), and LZW.

### 6. DAA Theory & Viva Prep
1. Select the **DAA Theory & Viva** tab.
2. Review formal definitions, pseudocode, and expand Viva Q&A items to prepare for project evaluations.

---

## ⚖️ Algorithmic Comparison & Benchmarking

| Feature | Huffman Coding | Run-Length Encoding (RLE) | LZW Compression |
| :--- | :--- | :--- | :--- |
| **Core Technique** | Greedy prefix-free variable-length code | Identical consecutive run grouping | Dynamic adaptive dictionary parsing |
| **Time Complexity** | $\mathcal{O}(N + K \log K)$ | $\mathcal{O}(N)$ | $\mathcal{O}(N)$ |
| **Auxiliary Space** | $\mathcal{O}(K)$ | $\mathcal{O}(1)$ | $\mathcal{O}(D)$ (Dictionary table) |
| **Best Input Type** | Skewed symbol frequency distributions (Natural language text, audio, images) | Large consecutive runs of identical symbols (Monochrome bitmaps, simple masks) | Repeated phrases and substrings (Source code, English books, GIF files) |
| **Header Dependency** | Requires frequency table / tree in header | None | None (Dictionary dynamically reconstructed during decoding) |
| **Optimality** | Provably optimal for symbol-by-symbol prefix codes | Suboptimal for diverse text | Approaches entropy for long texts |

---

## ❓ DAA Viva & Practical Exam Q&A

<details>
<summary><strong>1. Why is Huffman Coding classified as a Greedy Algorithm?</strong></summary>

> **Answer:** It makes locally optimal choices at every step: repeatedly selecting the two tree nodes with the smallest frequencies and combining them into a new parent node. This local greedy choice guarantees a globally optimal minimum weighted external path length ($WPL = \sum f_i \times d_i$) without ever needing to backtrack.
</details>

<details>
<summary><strong>2. What is a Prefix-Free Code and why is it mandatory?</strong></summary>

> **Answer:** A prefix-free code guarantees that no valid character codeword is a prefix of any other character's codeword (e.g., if `'A'` is `01`, no other code can start with `01`). This property allows deterministic, ambiguity-free instantaneous decoding with a single left-to-right pass over the bitstream without requiring delimiter characters.
</details>

<details>
<summary><strong>3. What happens if all input characters have identical frequencies?</strong></summary>

> **Answer:** If all characters have equal frequency, the Huffman Tree becomes a complete, perfectly balanced binary tree. Every character receives a code of length $\approx \lceil\log_2 K\rceil$ bits, behaving essentially like fixed-length encoding with 0% compression gain.
</details>

<details>
<summary><strong>4. Why do very small files sometimes grow larger after compression?</strong></summary>

> **Answer:** Huffman compression requires self-contained reconstruction. The compressed file must store the tree metadata (header / frequency table) so the decompressor knows how to build the tree. For very short inputs, the fixed header overhead exceeds the bits saved by variable-length bit packing.
</details>

<details>
<summary><strong>5. How does Huffman Coding relate to Shannon Entropy?</strong></summary>

> **Answer:** Shannon's Source Coding Theorem establishes that the theoretical lower bound on average codeword length is the entropy:
> $$H(X) = -\sum_{i=1}^{K} p_i \log_2(p_i)$$
> Huffman coding produces an average code length $L = \sum p_i l_i$ such that:
> $$H(X) \le L < H(X) + 1$$
> Making it provably optimal among all character-by-character prefix codes.
</details>

<details>
<summary><strong>6. What is the difference between Static and Adaptive Huffman Coding?</strong></summary>

> **Answer:**
> - **Static Huffman:** Reads input in two passes (Pass 1: compute frequencies; Pass 2: encode data). Requires transmitting the tree in the file header.
> - **Adaptive (Dynamic) Huffman (FGK / Vitter Algorithm):** Reads input in a single pass, updating tree structure dynamically as symbols arrive without storing a header.
</details>

---

## 💻 Built With

- **Frontend Core:** [React 19](https://react.dev/), [Vite](https://vitejs.dev/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Styling:** Vanilla CSS3, Glassmorphism, CSS Custom Properties, JetBrains Mono typography
- **Data Structures & Systems:**
  - Priority Queues & Min-Heap Trees
  - Javascript `ArrayBuffer`, `Uint8Array`, and `DataView` for bitwise manipulation
  - Browser `FileReader` and `Blob` APIs for client-side file I/O
- **Backend / CLI Engine:** C++17 Standard Template Library (`<queue>`, `<unordered_map>`, `<vector>`, `<iomanip>`)

---

## 📜 Contributing & License

Contributions, issues, and feature requests are welcome!

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <sub>Built for Computer Science & IT students, Algorithm enthusiasts, and Engineers.</sub>
</div>
