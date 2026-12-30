/*
 * Kth Largest Element in an Array
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, divide-and-conquer, sorting, heap, quickselect
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= k <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4
 *
 * ## Problem
 * Given an integer array `nums` and an integer `k`, return the `k`-th largest element.

This is the `k`-th element in sorted order, not the `k`-th **distinct** one.

Can you do it without sorting the array?
 *
 * See: https://leetcode.com/problems/kth-largest-element-in-an-array/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/kth-largest-element-in-an-array input.txt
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
    int findKthLargest(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::findKthLargest, argc, argv);
}
#endif
