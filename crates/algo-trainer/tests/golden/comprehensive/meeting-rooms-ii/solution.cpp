/*
 * Meeting Rooms II
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, two-pointers, greedy, sorting, heap, prefix-sum, intervals
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= start_i < end_i <= 10^6
 *
 * ## Problem
 * Given an array `intervals` of meeting times, where `intervals[i] = [start_i, end_i]`, return the smallest number of rooms needed to hold all meetings.

A room is free again at the moment its meeting ends, so `[1,5]` and `[5,8]` can use the same room.
 *
 * See: https://leetcode.com/problems/meeting-rooms-ii/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/meeting-rooms-ii input.txt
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
    int minMeetingRooms(vector<vector<int>>& intervals) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::minMeetingRooms, argc, argv);
}
#endif
