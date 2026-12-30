# Number of Islands

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, depth-first-search, breadth-first-search, union-find, matrix, graph |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/number-of-islands/ |
| **Date Started** | 2026-01-01 |

## Problem Description

You are given an `m x n` grid where `'1'` is land and `'0'` is water. Return the number of islands.

An island is a group of land cells that are connected horizontally or vertically. Everything outside the grid is water.

## Examples

Example 1:
Input: grid = [["1","1","1","1","0"],["1","1","0","1","0"],["1","1","0","0","0"],["0","0","0","0","0"]]
Output: 1

Example 2:
Input: grid = [["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]
Output: 3

## Constraints

- m == grid.length
- n == grid[i].length
- 1 <= m, n <= 300
- grid[i][j] is '0' or '1'.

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

1. Each island is a connected component of a graph. What are its nodes and edges?
2. Go through the grid. At each land cell that you have not seen, count one island and visit all of it.
3. Use depth-first or breadth-first search for the visit, and turn visited land into water so that it is not counted again.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
