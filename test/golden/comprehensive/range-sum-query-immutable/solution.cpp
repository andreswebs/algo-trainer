/*
 * Range Sum Query - Immutable
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * array, prefix-sum, design
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= nums.length <= 10^4
- -10^5 <= nums[i] <= 10^5
- 0 <= left <= right < nums.length
- At most 10^4 calls will be made to sumRange.
 *
 * ## Problem
 * Design a class that answers questions about the sum of a part of an array that never changes.

Implement `NumArray`:

- `NumArray(nums)` creates the object with the integer array `nums`.
- `sumRange(left, right)` returns the sum of the elements from index `left` to index `right`, both **inclusive**.
 *
 * See: https://leetcode.com/problems/range-sum-query-immutable/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/range-sum-query-immutable input.txt
 *
 * The NumArray class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class NumArray {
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
    NumArray(vector<int>& nums) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    int sumRange(int left, int right) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<NumArray(vector<int>& nums)>{}
        .method("sumRange", &NumArray::sumRange),
        argc, argv);
}
#endif
