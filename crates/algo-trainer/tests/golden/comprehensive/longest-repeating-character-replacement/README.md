# Longest Repeating Character Replacement

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | string, hash-table, sliding-window |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/longest-repeating-character-replacement/ |
| **Date Started** | 2026-01-01 |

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

1. For a given substring, which letter would you keep, and how many characters would you have to change?
2. A window is valid if its length minus the count of its most frequent letter is at most `k`.
3. Extend the window on the right and update the letter counts. When it becomes invalid, move the left end. Track the longest valid window.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
