# Number of Islands

**Difficulty:** medium  
**Tags:** array, depth-first-search, breadth-first-search, union-find, matrix, graph  
**LeetCode:** https://leetcode.com/problems/number-of-islands/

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

## Hints

1. Each island is a connected component of a graph. What are its nodes and edges?
2. Go through the grid. At each land cell that you have not seen, count one island and visit all of it.
3. Use depth-first or breadth-first search for the visit, and turn visited land into water so that it is not counted again.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
