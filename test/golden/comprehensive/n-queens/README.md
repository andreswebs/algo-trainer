# N-Queens

| Property | Value |
|----------|-------|
| **Difficulty** | hard |
| **Tags** | array, backtracking |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/n-queens/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Place `n` queens on an `n x n` chessboard so that no two attack each other: no two may share a row, a column or a diagonal.

Given `n`, return all different solutions, in any order. Each solution is a list of `n` strings, one for each row, where `'Q'` is a queen and `'.'` is an empty square.

## Examples

Example 1:
Input: n = 4
Output: [[".Q..","...Q","Q...","..Q."],["..Q.","Q...","...Q",".Q.."]]
Explanation: The two solutions mirror each other.

Example 2:
Input: n = 1
Output: [["Q"]]

## Constraints

- 1 <= n <= 9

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

1. Every row holds exactly one queen, so decide row by row which column it goes to.
2. Use backtracking, and remember which columns and diagonals are taken.
3. `row - col` is constant on one kind of diagonal and `row + col` on the other, so a set or an array for each makes the check take constant time.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
