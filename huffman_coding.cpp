#include <iostream>
#include <string>
#include <vector>
#include <queue>
#include <unordered_map>
#include <iomanip>

using namespace std;

// 1. Data structures
struct Node {
    char ch;
    int freq;
    Node *left, *right;

    Node(char c, int f) : ch(c), freq(f), left(nullptr), right(nullptr) {}
};

// Comparator for priority_queue (min-heap by freq)
struct Compare {
    bool operator()(Node* l, Node* r) {
        return l->freq > r->freq; // smallest freq first
    }
};

// Step D - Generate codes (DFS)
void generateCodes(Node* root, string str, unordered_map<char, string>& codes) {
    if (!root) return;

    if (!root->left && !root->right) {
        codes[root->ch] = str;
    }

    generateCodes(root->left, str + "0", codes);
    generateCodes(root->right, str + "1", codes);
}

// Memory cleanup
void deleteTree(Node* root) {
    if (!root) return;
    deleteTree(root->left);
    deleteTree(root->right);
    delete root;
}

int main() {
    string input;
    cout << "Enter string: ";
    getline(cin, input);

    // Step A — Frequency count
    if (input.empty()) {
        cout << "Empty string provided. Exiting." << endl;
        return 0;
    }

    unordered_map<char, int> freq;
    for (char c : input) {
        freq[c]++;
    }

    // Step B — Build min-heap
    priority_queue<Node*, vector<Node*>, Compare> minHeap;
    for (auto const& pair : freq) {
        minHeap.push(new Node(pair.first, pair.second));
    }

    // Step C — Build Huffman tree (core greedy)
    // Edge case: only 1 unique char -> create dummy parent
    if (minHeap.size() == 1) {
        Node* leftNode = minHeap.top();
        minHeap.pop();
        Node* parent = new Node('\0', leftNode->freq);
        parent->left = leftNode;
        minHeap.push(parent);
    } else {
        while (minHeap.size() > 1) {
            Node* x = minHeap.top(); minHeap.pop();
            Node* y = minHeap.top(); minHeap.pop();

            Node* parent = new Node('\0', x->freq + y->freq);
            parent->left = x;
            parent->right = y;
            minHeap.push(parent);
        }
    }

    Node* root = minHeap.top();

    // Step D — Generate codes (DFS)
    unordered_map<char, string> codes;
    generateCodes(root, "", codes);

    // Output: char -> code
    cout << "\nChar -> Code:" << endl;
    for (auto const& pair : codes) {
        cout << "'" << pair.first << "' -> " << pair.second << endl;
    }

    // Step E — Encode
    string encodedStr = "";
    for (char c : input) {
        encodedStr += codes[c];
    }
    cout << "\nEncoded string: " << encodedStr << endl;

    // Step F — Decode
    string decodedStr = "";
    Node* curr = root;
    for (char bit : encodedStr) {
        if (bit == '0') curr = curr->left;
        else curr = curr->right;

        if (!curr->left && !curr->right) {
            decodedStr += curr->ch;
            curr = root;
        }
    }
    cout << "Decoded string: " << decodedStr << endl;

    // Step G — Compression ratio
    double original_bits = input.length() * 8.0;
    double compressed_bits = 0;
    for (auto const& pair : freq) {
        compressed_bits += pair.second * codes[pair.first].length();
    }
    double ratio = compressed_bits / original_bits;

    cout << fixed << setprecision(4);
    cout << "\nCompression ratio: " << ratio << endl;

    // Cleanup
    deleteTree(root);

    return 0;
}
