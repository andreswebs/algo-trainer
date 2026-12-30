# Word Search

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, string, backtracking, depth-first-search, matrix |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/word-search/ |
| **Date Started** | 2026-01-01 |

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

1. Any cell with the first letter can be the start. From there, try to continue in the four directions.
2. Use depth-first search with the position in the word, and make sure that you do not visit a cell twice.
3. Mark the cell in the board itself while you search from it, and restore it afterwards. Stop as soon as a letter does not match.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
