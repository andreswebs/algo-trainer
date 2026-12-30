/*
 * Implement Trie (Prefix Tree)
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * string, hash-table, design, trie
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= word.length, prefix.length <= 2000
- word and prefix consist only of lowercase English letters.
- At most 3 * 10^4 calls in total will be made to insert, search, and startsWith.
 *
 * ## Problem
 * A trie, or prefix tree, stores strings so that words with a common beginning share the same path. It is used for autocomplete and spell checking, for example.

Implement `Trie`:

- `Trie()` creates an empty trie.
- `insert(word)` adds `word`.
- `search(word)` returns `true` if `word` was inserted before.
- `startsWith(prefix)` returns `true` if a word that was inserted before starts with `prefix`.
 *
 * See: https://leetcode.com/problems/implement-trie-prefix-tree/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/implement-trie-prefix-tree input.txt
 *
 * The Trie class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Trie {
public:
    /*
     * ## Approach
     * TODO: Describe your approach in detail
     *
     * ## Algorithm
     * 1. TODO: Step 1
     * 2. TODO: Step 2
     *
     * ## Complexity Analysis
     * - Time:  O(?) — TODO: explain
     * - Space: O(?) — TODO: explain
     */
    Trie() {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    void insert(string word) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    bool search(string word) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    bool startsWith(string prefix) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<Trie()>{}
        .method("insert", &Trie::insert)
        .method("search", &Trie::search)
        .method("startsWith", &Trie::startsWith),
        argc, argv);
}
#endif
