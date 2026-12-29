# Longest Word in Dictionary

**Difficulty:** medium  
**Tags:** array, hash-table, string, trie, sorting  
**LeetCode:** https://leetcode.com/problems/longest-word-in-dictionary/

## Problem Description

Given an array of strings `words`, return the longest word that can be built one letter at a time from other words in `words`. Each step adds a letter at the **end**, starting from the empty string.

If several words have the same length, return the one that comes first in alphabetical order. If there is none, return the empty string.

## Examples

Example 1:
Input: words = ["w","wo","wor","worl","world"]
Output: "world"
Explanation: "w", "wo", "wor" and "worl" are all in the list.

Example 2:
Input: words = ["a","banana","app","appl","ap","apply","apple"]
Output: "apple"
Explanation: "apply" and "apple" can both be built, and "apple" comes first.

## Constraints

- 1 <= words.length <= 1000
- 1 <= words[i].length <= 30
- words[i] consists of lowercase English letters.

## Hints

1. A word can be built only if every one of its prefixes is also in the list.
2. Put the words into a trie and follow only the nodes that end a word. A hash set of the words that can be built also works.
3. If you sort the words first, each prefix comes before the longer word. Replace the answer only when a word is strictly longer, and ties resolve themselves.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
