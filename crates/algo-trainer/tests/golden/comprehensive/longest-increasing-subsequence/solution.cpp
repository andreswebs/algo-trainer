/*
 * Longest Increasing Subsequence
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, binary-search, dynamic-programming
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 2500
- -10^4 <= nums[i] <= 10^4
 *
 * ## Problem
 * Given an integer array `nums`, return the length of the longest **strictly** increasing subsequence.

A subsequence keeps the order of the elements but can leave some out.

**Follow-up:** Can you do it in O(n log n) time?
 *
 * See: https://leetcode.com/problems/longest-increasing-subsequence/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/longest-increasing-subsequence input.txt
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
    int lengthOfLIS(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::lengthOfLIS, argc, argv);
}
#endif
