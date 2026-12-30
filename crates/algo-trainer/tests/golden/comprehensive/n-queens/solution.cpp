/*
 * N-Queens
 *
 * ## Difficulty
 * hard
 *
 * ## Tags
 * array, backtracking
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= n <= 9
 *
 * ## Problem
 * Place `n` queens on an `n x n` chessboard so that no two attack each other: no two may share a row, a column or a diagonal.

Given `n`, return all different solutions, in any order. Each solution is a list of `n` strings, one for each row, where `'Q'` is a queen and `'.'` is an empty square.
 *
 * See: https://leetcode.com/problems/n-queens/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/n-queens input.txt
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
    vector<vector<string>> solveNQueens(int n) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::solveNQueens, argc, argv);
}
#endif
