/*
 * Two Sum II - Input Array Is Sorted
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, two-pointers, binary-search
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 2 <= numbers.length <= 3 * 10^4
- -1000 <= numbers[i] <= 1000
- numbers is sorted in non-decreasing order.
- -1000 <= target <= 1000
- The tests are generated such that there is exactly one solution.
 *
 * ## Problem
 * You are given an array of integers `numbers`, sorted in non-decreasing order, and an integer `target`. Find the two different elements that add up to `target`.

Return their positions as `[index1, index2]`, where `index1 < index2` and positions **start at 1**. Exactly one pair is a solution.

Use only constant extra space.
 *
 * See: https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/two-sum-ii-input-array-is-sorted input.txt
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
    vector<int> twoSum(vector<int>& numbers, int target) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::twoSum, argc, argv);
}
#endif
