/*
 * Range Sum Query 2D - Immutable
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, matrix, prefix-sum, design
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 200
- -10^4 <= matrix[i][j] <= 10^4
- 0 <= row1 <= row2 < m
- 0 <= col1 <= col2 < n
- At most 10^4 calls will be made to sumRegion.
 *
 * ## Problem
 * Design a class that answers questions about the sum of a rectangle in a matrix that never changes.

Implement `NumMatrix`:

- `NumMatrix(matrix)` creates the object with the integer matrix `matrix`.
- `sumRegion(row1, col1, row2, col2)` returns the sum of the elements in the rectangle with the upper left corner `(row1, col1)` and the lower right corner `(row2, col2)`, both **inclusive**.

`sumRegion` must take O(1) time.
 *
 * See: https://leetcode.com/problems/range-sum-query-2d-immutable/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/range-sum-query-2d-immutable input.txt
 *
 * The NumMatrix class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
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
