# Word Search II

**Difficulty:** hard  
**Tags:** array, string, backtracking, trie, matrix  
**LeetCode:** https://leetcode.com/problems/word-search-ii/

## Problem Description

Given an `m x n` grid of characters `board` and a list of strings `words`, return all words that can be found in the grid, in any order.

Each word must be made of the letters of neighboring cells, horizontally or vertically. The same cell cannot be used more than once in a word.

## Examples

Example 1:
Input: board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]
Output: ["eat","oath"]

Example 2:
Input: board = [["a","b"],["c","d"]], words = ["abcb"]
Output: []

## Constraints

- m == board.length
- n == board[i].length
- 1 <= m, n <= 12
- board[i][j] is a lowercase English letter.
- 1 <= words.length <= 3 * 10^4
- 1 <= words[i].length <= 10
- words[i] consists of lowercase English letters.
- All the strings of words are unique.

## Hints

1. Searching the board once per word repeats a lot of work. What do words with the same beginning share?
2. Put all words into a trie, then walk the board and the trie together. Stop when no word continues with the current letter.
3. Store the whole word at its last trie node, and clear it once found so that it is reported only once. Removing trie nodes that have become empty makes it faster.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
