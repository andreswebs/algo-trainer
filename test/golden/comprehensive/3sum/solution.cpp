/*
 * 3Sum
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, two-pointers, sorting
 *
 * ## Companies
 * Amazon, Facebook, Microsoft, Google, Apple
 *
 * ## Constraints
 * - 3 <= nums.length <= 3000
- -10^5 <= nums[i] <= 10^5
 *
 * ## Problem
 * Given an integer array `nums`, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.

Notice that the solution set must not contain duplicate triplets.

Return the numbers in each triplet, and the triplets themselves, in ascending order: `run` compares your output exactly.
 *
 * See: https://leetcode.com/problems/3sum/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/3sum input.txt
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
    vector<vector<int>> threeSum(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::threeSum, argc, argv);
}
#endif
