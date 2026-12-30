/*
 * House Robber
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, dynamic-programming
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 100
- 0 <= nums[i] <= 400
 *
 * ## Problem
 * You plan to rob houses along a street. The array `nums` holds the amount of money in each house. Houses next to each other share an alarm, which goes off if both are robbed on the same night.

Return the largest amount you can take without setting off the alarm.
 *
 * See: https://leetcode.com/problems/house-robber/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/house-robber input.txt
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
    int rob(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::rob, argc, argv);
}
#endif
