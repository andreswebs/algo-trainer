/*
 * Longest Word in Dictionary
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, hash-table, string, trie, sorting
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= words.length <= 1000
- 1 <= words[i].length <= 30
- words[i] consists of lowercase English letters.
 *
 * ## Problem
 * Given an array of strings `words`, return the longest word that can be built one letter at a time from other words in `words`. Each step adds a letter at the **end**, starting from the empty string.

If several words have the same length, return the one that comes first in alphabetical order. If there is none, return the empty string.
 *
 * See: https://leetcode.com/problems/longest-word-in-dictionary/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/longest-word-in-dictionary input.txt
 *
 * The Solution class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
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
    string longestWord(vector<string>& words) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::longestWord, argc, argv);
}
#endif
