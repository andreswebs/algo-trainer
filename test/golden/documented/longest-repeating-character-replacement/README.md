# Longest Repeating Character Replacement

**Difficulty:** medium  
**Tags:** string, hash-table, sliding-window  
**LeetCode:** https://leetcode.com/problems/longest-repeating-character-replacement/

## Problem Description

You are given a string `s` of uppercase English letters and an integer `k`. You may change at most `k` characters of the string to any other uppercase letter.

Return the length of the longest substring that can be made of a single repeated letter this way.

## Examples

Example 1:
Input: s = "ABAB", k = 2
Output: 4
Explanation: Change both 'A's to 'B', or both 'B's to 'A'.

Example 2:
Input: s = "AABABBA", k = 1
Output: 4
Explanation: Change the 'A' in the middle to get "AABBBBA", which contains "BBBB".

## Constraints

- 1 <= s.length <= 10^5
- s consists of only uppercase English letters.
- 0 <= k <= s.length

## Hints

1. For a given substring, which letter would you keep, and how many characters would you have to change?
2. A window is valid if its length minus the count of its most frequent letter is at most `k`.
3. Extend the window on the right and update the letter counts. When it becomes invalid, move the left end. Track the longest valid window.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
