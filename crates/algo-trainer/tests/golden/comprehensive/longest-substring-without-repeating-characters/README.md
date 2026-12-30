# Longest Substring Without Repeating Characters

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | string, hash-table, sliding-window |
| **Companies** | Amazon, Google, Facebook, Microsoft, Bloomberg |
| **LeetCode** | https://leetcode.com/problems/longest-substring-without-repeating-characters/ |
| **Date Started** | 2026-01-01 |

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

1. Use the sliding window technique with two pointers.
2. A hash map or set can help you track characters in the current window.
3. When you find a duplicate, shrink the window from the left until the duplicate is removed.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
