/*
 * Permutations
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, backtracking
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 6
- -10 <= nums[i] <= 10
- All the integers of nums are unique.
 *
 * ## Problem
 * Given an array `nums` of distinct integers, return all possible permutations. You can return them in any order.
 *
 * See: https://leetcode.com/problems/permutations/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/permutations input.txt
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
    vector<vector<int>> permute(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::permute, argc, argv);
}
#endif
