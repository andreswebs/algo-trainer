/*
 * Jump Game
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, dynamic-programming, greedy
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 10^4
- 0 <= nums[i] <= 10^5
 *
 * ## Problem
 * You start at the first index of the integer array `nums`. Each element is the **maximum** number of steps you can jump forward from there.

Return `true` if you can reach the last index, and `false` otherwise.
 *
 * See: https://leetcode.com/problems/jump-game/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/jump-game input.txt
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
    bool canJump(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::canJump, argc, argv);
}
#endif
