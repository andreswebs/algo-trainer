# Word Search

**Difficulty:** medium  
**Tags:** array, string, backtracking, depth-first-search, matrix  
**LeetCode:** https://leetcode.com/problems/word-search/

## Problem Description

Given an `m x n` grid of characters `board` and a string `word`, return `true` if `word` can be found in the grid.

The word must be made of the letters of neighboring cells, horizontally or vertically. The same cell cannot be used more than once.

**Follow-up:** Can you stop hopeless searches early to make it faster on larger boards?

## Examples

Example 1:
Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"
Output: true

Example 2:
Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"
Output: true

Example 3:
Input: board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"
Output: false

## Constraints

- m == board.length
- n == board[i].length
- 1 <= m, n <= 6
- 1 <= word.length <= 15
- board and word consists of only lowercase and uppercase English letters.

## Hints

1. Any cell with the first letter can be the start. From there, try to continue in the four directions.
2. Use depth-first search with the position in the word, and make sure that you do not visit a cell twice.
3. Mark the cell in the board itself while you search from it, and restore it afterwards. Stop as soon as a letter does not match.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
