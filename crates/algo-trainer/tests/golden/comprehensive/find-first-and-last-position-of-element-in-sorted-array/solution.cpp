/*
 * Find First and Last Position of Element in Sorted Array
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, binary-search
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 0 <= nums.length <= 10^5
- -10^9 <= nums[i] <= 10^9
- nums is a non-decreasing array.
- -10^9 <= target <= 10^9
 *
 * ## Problem
 * Given an array of integers `nums`, sorted in non-decreasing order, find the first and the last position of `target`. Return them as `[first, last]`, or `[-1, -1]` if `target` is not in the array.

The algorithm must take O(log n) time.
 *
 * See: https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/find-first-and-last-position-of-element-in-sorted-array input.txt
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
    vector<int> searchRange(vector<int>& nums, int target) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::searchRange, argc, argv);
}
#endif
