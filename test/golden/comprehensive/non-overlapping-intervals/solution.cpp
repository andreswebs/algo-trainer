/*
 * Non-overlapping Intervals
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, dynamic-programming, greedy, sorting, intervals
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= intervals.length <= 10^5
- intervals[i].length == 2
- -5 * 10^4 <= start_i < end_i <= 5 * 10^4
 *
 * ## Problem
 * Given an array `intervals`, where `intervals[i] = [start_i, end_i]`, return the smallest number of intervals that you have to remove so that the rest do not overlap.

Intervals that only touch, such as `[1,2]` and `[2,3]`, do **not** overlap.

This is the activity selection problem, seen from the other side: keep as many intervals as possible.
 *
 * See: https://leetcode.com/problems/non-overlapping-intervals/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/non-overlapping-intervals input.txt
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
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::eraseOverlapIntervals, argc, argv);
}
#endif
