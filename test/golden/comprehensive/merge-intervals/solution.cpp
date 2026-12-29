/*
 * Merge Intervals
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, sorting, intervals
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= start_i <= end_i <= 10^4
 *
 * ## Problem
 * Given an array `intervals`, where `intervals[i] = [start_i, end_i]`, merge all intervals that overlap. Return intervals that do not overlap and that cover everything the input covers.

Intervals that only touch, such as `[1,4]` and `[4,5]`, also count as overlapping.

Return the result sorted by start.
 *
 * See: https://leetcode.com/problems/merge-intervals/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/merge-intervals input.txt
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
    vector<vector<int>> merge(vector<vector<int>>& intervals) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::merge, argc, argv);
}
#endif
