/*
 * Minimum Window Substring
 *
 * ## Difficulty
 * hard
 *
 * ## Tags
 * string, hash-table, sliding-window
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - m == s.length
- n == t.length
- 1 <= m, n <= 10^5
- s and t consist of uppercase and lowercase English letters.
 *
 * ## Problem
 * Given two strings `s` and `t`, return the shortest substring of `s` that contains every character of `t`, **including duplicates**. If there is none, return the empty string `""`.

The answer is unique in every test.

**Follow-up:** Can you do it in O(m + n) time, where m and n are the lengths of the strings?
 *
 * See: https://leetcode.com/problems/minimum-window-substring/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/minimum-window-substring input.txt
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
    string minWindow(string s, string t) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::minWindow, argc, argv);
}
#endif
