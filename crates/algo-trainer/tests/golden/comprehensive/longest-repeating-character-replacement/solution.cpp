/*
 * Longest Repeating Character Replacement
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * string, hash-table, sliding-window
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= s.length <= 10^5
- s consists of only uppercase English letters.
- 0 <= k <= s.length
 *
 * ## Problem
 * You are given a string `s` of uppercase English letters and an integer `k`. You may change at most `k` characters of the string to any other uppercase letter.

Return the length of the longest substring that can be made of a single repeated letter this way.
 *
 * See: https://leetcode.com/problems/longest-repeating-character-replacement/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/longest-repeating-character-replacement input.txt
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
    int characterReplacement(string s, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::characterReplacement, argc, argv);
}
#endif
