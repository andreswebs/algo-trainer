/*
 * Search Insert Position
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, binary-search
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 10^4
- -10^4 <= nums[i] <= 10^4
- nums contains distinct values sorted in ascending order.
- -10^4 <= target <= 10^4
 *
 * ## Problem
 * Given a sorted array of distinct integers `nums` and an integer `target`, return the index of `target`. If it is not in the array, return the index where it would have to be inserted to keep the order.

The algorithm must take O(log n) time.
 *
 * See: https://leetcode.com/problems/search-insert-position/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/search-insert-position input.txt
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
    int searchInsert(vector<int>& nums, int target) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::searchInsert, argc, argv);
}
#endif
