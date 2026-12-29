/*
 * Range Sum Query - Immutable (easy)
 * Tags: array, prefix-sum, design
 * See: https://leetcode.com/problems/range-sum-query-immutable/
 * Date: 2026-01-01
 *
 * The NumArray class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/range-sum-query-immutable input.txt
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
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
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
