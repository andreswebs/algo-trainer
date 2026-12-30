/*
 * Group Anagrams
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, hash-table, string, sorting
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= strs.length <= 10^4
- 0 <= strs[i].length <= 100
- strs[i] consists of lowercase English letters.
 *
 * ## Problem
 * Given an array of strings `strs`, group the strings that are anagrams of each other: strings with the same letters, each used the same number of times.

You can return the groups, and the strings in each group, in any order.
 *
 * See: https://leetcode.com/problems/group-anagrams/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/group-anagrams input.txt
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
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::groupAnagrams, argc, argv);
}
#endif
