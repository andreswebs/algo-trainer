/*
 * Remove Duplicates from Sorted Array
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, two-pointers
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 3 * 10^4
- -100 <= nums[i] <= 100
- nums is sorted in non-decreasing order.
 *
 * ## Problem
 * Given an integer array `nums`, sorted in non-decreasing order, remove the duplicates **in place** so that each value appears only once. Keep the order of the elements.

Let `k` be the number of distinct values. The first `k` elements of `nums` must hold them, and it does not matter what comes after. Return `k`.

The examples show the first `k` elements as the output.
 *
 * See: https://leetcode.com/problems/remove-duplicates-from-sorted-array/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/remove-duplicates-from-sorted-array input.txt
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
    int removeDuplicates(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_in_place(&Solution::removeDuplicates, argc, argv);
}
#endif
