/*
 * Subsets
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, backtracking, bit-manipulation
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 10
- -10 <= nums[i] <= 10
- All the numbers of nums are unique.
 *
 * ## Problem
 * Given an array `nums` of distinct integers, return all possible subsets, including the empty one.

The result must not contain the same subset twice. You can return the subsets in any order.
 *
 * See: https://leetcode.com/problems/subsets/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/subsets input.txt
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
    vector<vector<int>> subsets(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::subsets, argc, argv);
}
#endif
