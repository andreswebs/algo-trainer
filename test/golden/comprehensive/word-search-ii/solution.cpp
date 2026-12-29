/*
 * Word Search II
 *
 * ## Difficulty
 * hard
 *
 * ## Tags
 * array, string, backtracking, trie, matrix
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - m == board.length
- n == board[i].length
- 1 <= m, n <= 12
- board[i][j] is a lowercase English letter.
- 1 <= words.length <= 3 * 10^4
- 1 <= words[i].length <= 10
- words[i] consists of lowercase English letters.
- All the strings of words are unique.
 *
 * ## Problem
 * Given an `m x n` grid of characters `board` and a list of strings `words`, return all words that can be found in the grid, in any order.

Each word must be made of the letters of neighboring cells, horizontally or vertically. The same cell cannot be used more than once in a word.
 *
 * See: https://leetcode.com/problems/word-search-ii/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/word-search-ii input.txt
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
    vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::findWords, argc, argv);
}
#endif
