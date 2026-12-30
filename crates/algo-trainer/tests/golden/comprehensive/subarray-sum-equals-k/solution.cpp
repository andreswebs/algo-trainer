/*
 * Subarray Sum Equals K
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
 * - 1 <= nums.length <= 2 * 10^4
- -1000 <= nums[i] <= 1000
- -10^7 <= k <= 10^7
 *
 * ## Problem
 * Given an integer array `nums` and an integer `k`, return how many contiguous, non-empty subarrays have a sum of exactly `k`.

The numbers can be negative.
 *
 * See: https://leetcode.com/problems/subarray-sum-equals-k/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/subarray-sum-equals-k input.txt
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
    int subarraySum(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::subarraySum, argc, argv);
}
#endif
