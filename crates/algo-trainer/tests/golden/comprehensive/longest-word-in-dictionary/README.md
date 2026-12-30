# Longest Word in Dictionary

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, hash-table, string, trie, sorting |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/longest-word-in-dictionary/ |
| **Date Started** | 2026-01-01 |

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

1. A word can be built only if every one of its prefixes is also in the list.
2. Put the words into a trie and follow only the nodes that end a word. A hash set of the words that can be built also works.
3. If you sort the words first, each prefix comes before the longer word. Replace the answer only when a word is strictly longer, and ties resolve themselves.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
