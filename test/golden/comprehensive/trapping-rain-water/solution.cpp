/*
 * Trapping Rain Water
 *
 * ## Difficulty
 * hard
 *
 * ## Tags
 * array, two-pointers, dynamic-programming, stack, monotonic-stack
 *
 * ## Companies
 * Amazon, Google, Facebook, Microsoft, Goldman Sachs
 *
 * ## Constraints
 * - n == height.length
- 1 <= n <= 2 * 10^4
- 0 <= height[i] <= 10^5
 *
 * ## Problem
 * Given `n` non-negative integers representing an elevation map where the width of each bar is `1`, compute how much water it can trap after raining.
 *
 * See: https://leetcode.com/problems/trapping-rain-water/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/trapping-rain-water input.txt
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
    int trap(vector<int>& height) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::trap, argc, argv);
}
#endif
