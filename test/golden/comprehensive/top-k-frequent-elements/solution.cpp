/*
 * Top K Frequent Elements
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, hash-table, heap, bucket-sort, counting, quickselect
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4
- k is in the range [1, the number of unique elements in the array].
- It is guaranteed that the answer is unique.
 *
 * ## Problem
 * Given an integer array `nums` and an integer `k`, return the `k` elements that appear most often. You can return them in any order. The answer is unique in every test.

**Follow-up:** Can you do better than O(n log n) time, where n is the length of the array?
 *
 * See: https://leetcode.com/problems/top-k-frequent-elements/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/top-k-frequent-elements input.txt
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
    vector<int> topKFrequent(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::topKFrequent, argc, argv);
}
#endif
