/*
 * Range Sum Query 2D - Immutable (medium)
 * Tags: array, matrix, prefix-sum, design
 * See: https://leetcode.com/problems/range-sum-query-2d-immutable/
 * Date: 2026-01-01
 *
 * The NumMatrix class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/range-sum-query-2d-immutable input.txt
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class NumMatrix {
public:
    /*
     * ## Approach
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
     */
    NumMatrix(vector<vector<int>>& matrix) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    int sumRegion(int row1, int col1, int row2, int col2) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<NumMatrix(vector<vector<int>>& matrix)>{}
        .method("sumRegion", &NumMatrix::sumRegion),
        argc, argv);
}
#endif
