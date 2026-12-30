/*
 * Strip /* * / Comments for $& and $$
 *
 * ## Difficulty
 * easy
 *
 * ## Tags
 * custom* /
 *
 * ## Companies
 * acme* /
 *
 * ## Constraints
 * - A comment ends with * /.
 *
 * ## Problem
 * Remove each comment from `/*` to `* /`.

A line such as `a /* b * / c` becomes `a  c`.
 *
 * See: N/A
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/strip-comments input.txt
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
    int strip(int n) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::strip, argc, argv);
}
#endif
