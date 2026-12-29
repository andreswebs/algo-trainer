/*
 * Search in Rotated Sorted Array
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
 * - 1 <= nums.length <= 5000
- -10^4 <= nums[i] <= 10^4
- All values of nums are unique.
- nums is an ascending array that is possibly rotated.
- -10^4 <= target <= 10^4
 *
 * ## Problem
 * An array of distinct integers, sorted in ascending order, may have been rotated: some elements were moved from the front to the back without changing their order. For example, `[0,1,2,4,5,6,7]` can become `[4,5,6,7,0,1,2]`.

Given the array `nums` **after** this and an integer `target`, return the index of `target`, or `-1` if it is not in the array.

The algorithm must take O(log n) time.
 *
 * See: https://leetcode.com/problems/search-in-rotated-sorted-array/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/search-in-rotated-sorted-array input.txt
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
    int search(vector<int>& nums, int target) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::search, argc, argv);
}
#endif
