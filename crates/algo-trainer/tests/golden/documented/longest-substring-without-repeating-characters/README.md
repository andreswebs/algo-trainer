# Longest Substring Without Repeating Characters

**Difficulty:** medium  
**Tags:** string, hash-table, sliding-window  
**LeetCode:** https://leetcode.com/problems/longest-substring-without-repeating-characters/

## Problem Description

Given a string `s`, find the length of the **longest substring** without repeating characters.

## Examples

Example 1:
Input: s = "abcabcbb"
Output: 3
Explanation: The answer is "abc", with the length of 3.

Example 2:
Input: s = "bbbbb"
Output: 1
Explanation: The answer is "b", with the length of 1.

Example 3:
Input: s = "pwwkew"
Output: 3
Explanation: The answer is "wke", with the length of 3. Notice that the answer must be a substring, "pwke" is a subsequence and not a substring.

## Constraints

- 0 <= s.length <= 5 * 10^4
- s consists of English letters, digits, symbols and spaces.

## Hints

1. Use the sliding window technique with two pointers.
2. A hash map or set can help you track characters in the current window.
3. When you find a duplicate, shrink the window from the left until the duplicate is removed.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
