/*
 * Maximum Size Subarray Sum Equals k
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, hash-table, prefix-sum
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 2 * 10^5
- -10^4 <= nums[i] <= 10^4
- -10^9 <= k <= 10^9
 *
 * ## Problem
 * Given an integer array `nums` and an integer `k`, return the length of the **longest** contiguous subarray whose sum is exactly `k`. If there is none, return `0`.

The numbers can be negative.
 *
 * See: https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/maximum-size-subarray-sum-equals-k input.txt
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
    int maxSubArrayLen(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::maxSubArrayLen, argc, argv);
}
#endif
