/*
 * Reverse String
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * string, two-pointers
 *
 * ## Companies
 * Amazon, Apple, Microsoft
 *
 * ## Constraints
 * - 1 <= s.length <= 10^5
- s[i] is a printable ASCII character.
 *
 * ## Problem
 * Write a function that reverses a string. The input string is given as an array of characters `s`.

You must do this by modifying the input array in-place with O(1) extra memory.
 *
 * See: https://leetcode.com/problems/reverse-string/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/reverse-string input.txt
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
    void reverseString(vector<char>& s) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::reverseString, argc, argv);
}
#endif
