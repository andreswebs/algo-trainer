/*
 * Koko Eating Bananas
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, binary-search
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= piles.length <= 10^4
- piles.length <= h <= 10^9
- 1 <= piles[i] <= 10^9
 *
 * ## Problem
 * Koko has some piles of bananas, where `piles[i]` is the size of a pile, and `h` hours to eat them all.

Koko eats at a speed of `k` bananas per hour. Each hour goes to a single pile: if it has fewer than `k` bananas left, Koko finishes it and waits for the next hour.

Return the smallest integer `k` with which Koko eats everything within `h` hours.
 *
 * See: https://leetcode.com/problems/koko-eating-bananas/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/koko-eating-bananas input.txt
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
    int minEatingSpeed(vector<int>& piles, int h) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::minEatingSpeed, argc, argv);
}
#endif
