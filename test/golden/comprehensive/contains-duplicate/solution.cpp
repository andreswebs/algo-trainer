/*
 * Contains Duplicate
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, hash-table, sorting
 *
 * ## Companies
 * Amazon, Apple, Adobe, Google
 *
 * ## Constraints
 * - 1 <= nums.length <= 10^5
- -10^9 <= nums[i] <= 10^9
 *
 * ## Problem
 * Given an integer array `nums`, return `true` if any value appears **at least twice** in the array, and return `false` if every element is distinct.
 *
 * See: https://leetcode.com/problems/contains-duplicate/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/contains-duplicate input.txt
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
    bool containsDuplicate(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::containsDuplicate, argc, argv);
}
#endif
