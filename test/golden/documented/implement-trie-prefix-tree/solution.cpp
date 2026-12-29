/*
 * Implement Trie (Prefix Tree) (medium)
 * Tags: string, hash-table, design, trie
 * See: https://leetcode.com/problems/implement-trie-prefix-tree/
 * Date: 2026-01-01
 *
 * The Trie class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/implement-trie-prefix-tree input.txt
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
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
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
