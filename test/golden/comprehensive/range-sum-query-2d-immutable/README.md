# Range Sum Query 2D - Immutable

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, matrix, prefix-sum, design |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/range-sum-query-2d-immutable/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Design a class that answers questions about the sum of a rectangle in a matrix that never changes.

Implement `NumMatrix`:

- `NumMatrix(matrix)` creates the object with the integer matrix `matrix`.
- `sumRegion(row1, col1, row2, col2)` returns the sum of the elements in the rectangle with the upper left corner `(row1, col1)` and the lower right corner `(row2, col2)`, both **inclusive**.

`sumRegion` must take O(1) time.

## Examples

Example 1:
Input: operations = ["NumMatrix","sumRegion","sumRegion","sumRegion"], arguments = [[[[3,0,1,4,2],[5,6,3,2,1],[1,2,0,1,5],[4,1,0,1,7],[1,0,3,0,5]]],[2,1,4,3],[1,1,2,2],[1,2,2,4]]
Output: [null,8,11,12]

## Constraints

- m == matrix.length
- n == matrix[i].length
- 1 <= m, n <= 200
- -10^4 <= matrix[i][j] <= 10^4
- 0 <= row1 <= row2 < m
- 0 <= col1 <= col2 < n
- At most 10^4 calls will be made to sumRegion.

## Solution Approach

### Initial Thoughts

<!-- What's your first impression of the problem? What patterns do you recognize? -->

### Approach 1: [Name]

**Idea:** TODO

**Algorithm:**
1. TODO
2. TODO
3. TODO

**Complexity:**
- Time: O(?)
- Space: O(?)

### Approach 2: [Alternative] (Optional)

**Idea:** TODO

**Trade-offs compared to Approach 1:**
- Pros: TODO
- Cons: TODO

## Implementation Notes

<!-- Any implementation details, gotchas, or learnings -->

## Hints Used

1. Think of the one-dimensional version with prefix sums. What is a prefix in two dimensions?
2. Let `prefix[i][j]` be the sum of the rectangle from the top left corner that covers the first `i` rows and `j` columns.
3. Take the large rectangle, subtract the parts above and to the left, and add back the corner that you subtracted twice.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
