/*
 * Maximum Size Subarray Sum Equals k (medium)
 * Tags: array, hash-table, prefix-sum
 * See: https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/
 * Date: 2026-01-01
 *
 * The Solution class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/maximum-size-subarray-sum-equals-k input.txt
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
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
     */
    int maxSubArrayLen(vector<int>& nums, int k) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::maxSubArrayLen, argc, argv);
}
#endif
