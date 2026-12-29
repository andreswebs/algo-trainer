/*
 * Next Greater Element I
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, hash-table, stack, monotonic-stack
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums1.length <= nums2.length <= 1000
- 0 <= nums1[i], nums2[i] <= 10^4
- All integers in nums1 and nums2 are unique.
- All the integers of nums1 also appear in nums2.
 *
 * ## Problem
 * The **next greater element** of `x` in an array is the first element to the right of `x` that is larger than `x`.

You are given two arrays of distinct integers, `nums1` and `nums2`, where every element of `nums1` is also in `nums2`. For each element of `nums1`, find its next greater element in `nums2`, or `-1` if there is none. Return the results in the order of `nums1`.

**Follow-up:** Can you do it in O(nums1.length + nums2.length) time?
 *
 * See: https://leetcode.com/problems/next-greater-element-i/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/next-greater-element-i input.txt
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
    vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::nextGreaterElement, argc, argv);
}
#endif
