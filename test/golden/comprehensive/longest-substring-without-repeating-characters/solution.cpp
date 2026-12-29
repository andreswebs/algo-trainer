/*
 * Longest Substring Without Repeating Characters
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * string, hash-table, sliding-window
 *
 * ## Companies
 * Amazon, Google, Facebook, Microsoft, Bloomberg
 *
 * ## Constraints
 * - 0 <= s.length <= 5 * 10^4
- s consists of English letters, digits, symbols and spaces.
 *
 * ## Problem
 * Given a string `s`, find the length of the **longest substring** without repeating characters.
 *
 * See: https://leetcode.com/problems/longest-substring-without-repeating-characters/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/longest-substring-without-repeating-characters input.txt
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
    int lengthOfLongestSubstring(string s) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::lengthOfLongestSubstring, argc, argv);
}
#endif
