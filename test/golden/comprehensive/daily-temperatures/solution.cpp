/*
 * Daily Temperatures
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, stack, monotonic-stack
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= temperatures.length <= 10^5
- 30 <= temperatures[i] <= 100
 *
 * ## Problem
 * The array `temperatures` holds the temperature of each day. Return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` for a warmer one. If no warmer day follows, `answer[i]` is `0`.
 *
 * See: https://leetcode.com/problems/daily-temperatures/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/daily-temperatures input.txt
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
    vector<int> dailyTemperatures(vector<int>& temperatures) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::dailyTemperatures, argc, argv);
}
#endif
