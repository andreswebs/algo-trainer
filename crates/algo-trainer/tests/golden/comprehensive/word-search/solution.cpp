/*
 * Word Search
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, string, backtracking, depth-first-search, matrix
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - m == board.length
- n == board[i].length
- 1 <= m, n <= 6
- 1 <= word.length <= 15
- board and word consists of only lowercase and uppercase English letters.
 *
 * ## Problem
 * Given an `m x n` grid of characters `board` and a string `word`, return `true` if `word` can be found in the grid.

The word must be made of the letters of neighboring cells, horizontally or vertically. The same cell cannot be used more than once.

**Follow-up:** Can you stop hopeless searches early to make it faster on larger boards?
 *
 * See: https://leetcode.com/problems/word-search/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/word-search input.txt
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
    bool exist(vector<vector<char>>& board, string word) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::exist, argc, argv);
}
#endif
