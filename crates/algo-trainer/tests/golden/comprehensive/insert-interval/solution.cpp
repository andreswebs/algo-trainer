/*
 * Insert Interval
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, intervals
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 0 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= start_i <= end_i <= 10^5
- intervals is sorted by start_i in ascending order.
- newInterval.length == 2
- 0 <= start <= end <= 10^5
 *
 * ## Problem
 * You are given an array `intervals` of intervals `[start_i, end_i]` that do not overlap and are sorted by start, and another interval `newInterval = [start, end]`.

Insert `newInterval`, merging where needed, so that the result is still sorted by start and has no overlaps. Return the result. You do not have to change `intervals` in place.
 *
 * See: https://leetcode.com/problems/insert-interval/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/insert-interval input.txt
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
    vector<vector<int>> insert(vector<vector<int>>& intervals, vector<int>& newInterval) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::insert, argc, argv);
}
#endif
