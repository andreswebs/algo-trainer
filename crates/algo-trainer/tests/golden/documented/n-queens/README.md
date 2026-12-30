# N-Queens

**Difficulty:** hard  
**Tags:** array, backtracking  
**LeetCode:** https://leetcode.com/problems/n-queens/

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

## Hints

1. Every row holds exactly one queen, so decide row by row which column it goes to.
2. Use backtracking, and remember which columns and diagonals are taken.
3. `row - col` is constant on one kind of diagonal and `row + col` on the other, so a set or an array for each makes the check take constant time.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
