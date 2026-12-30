/*
 * Number of Islands
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, depth-first-search, breadth-first-search, union-find, matrix, graph
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - m == grid.length
- n == grid[i].length
- 1 <= m, n <= 300
- grid[i][j] is '0' or '1'.
 *
 * ## Problem
 * You are given an `m x n` grid where `'1'` is land and `'0'` is water. Return the number of islands.

An island is a group of land cells that are connected horizontally or vertically. Everything outside the grid is water.
 *
 * See: https://leetcode.com/problems/number-of-islands/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/number-of-islands input.txt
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
    int numIslands(vector<vector<char>>& grid) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::numIslands, argc, argv);
}
#endif
