/*
 * Minimum Size Subarray Sum
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, sliding-window, prefix-sum, binary-search
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= target <= 10^9
- 1 <= nums.length <= 10^5
- 1 <= nums[i] <= 10^4
 *
 * ## Problem
 * Given an array of positive integers `nums` and a positive integer `target`, return the length of the shortest contiguous subarray whose sum is **greater than or equal to** `target`. If there is none, return `0`.

**Follow-up:** After the O(n) solution, try one that takes O(n log n).
 *
 * See: https://leetcode.com/problems/minimum-size-subarray-sum/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/minimum-size-subarray-sum input.txt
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
    int minSubArrayLen(int target, vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::minSubArrayLen, argc, argv);
}
#endif
