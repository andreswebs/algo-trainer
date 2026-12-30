/*
 * Running Sum of 1d Array
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, prefix-sum
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 1000
- -10^6 <= nums[i] <= 10^6
 *
 * ## Problem
 * The running sum of an array `nums` is the array where the element at index `i` is the sum of `nums[0]` to `nums[i]`.

Return the running sum of `nums`.
 *
 * See: https://leetcode.com/problems/running-sum-of-1d-array/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/running-sum-of-1d-array input.txt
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
    vector<int> runningSum(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::runningSum, argc, argv);
}
#endif
