# Number of Islands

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
