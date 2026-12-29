/*
 * Largest Rectangle in Histogram
 *
 * ## Difficulty
 * hard
 *
 * ## Tags
 * array, stack, monotonic-stack
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= heights.length <= 10^5
- 0 <= heights[i] <= 10^4
 *
 * ## Problem
 * The array `heights` holds the heights of the bars of a histogram. Each bar has the width 1.

Return the area of the largest rectangle that fits inside the histogram.
 *
 * See: https://leetcode.com/problems/largest-rectangle-in-histogram/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/largest-rectangle-in-histogram input.txt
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
    int largestRectangleArea(vector<int>& heights) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::largestRectangleArea, argc, argv);
}
#endif
