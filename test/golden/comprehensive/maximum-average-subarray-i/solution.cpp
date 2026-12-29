/*
 * Maximum Average Subarray I
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, sliding-window
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - n == nums.length
- 1 <= k <= n <= 10^5
- -10^4 <= nums[i] <= 10^4
 *
 * ## Problem
 * Given an integer array `nums` and an integer `k`, find the contiguous subarray of length `k` with the largest average, and return that average.
 *
 * See: https://leetcode.com/problems/maximum-average-subarray-i/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/maximum-average-subarray-i input.txt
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
    double findMaxAverage(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::findMaxAverage, argc, argv);
}
#endif
