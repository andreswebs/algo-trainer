# Minimum Window Substring

| Property | Value |
|----------|-------|
| **Difficulty** | hard |
| **Tags** | string, hash-table, sliding-window |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/minimum-window-substring/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given two strings `s` and `t`, return the shortest substring of `s` that contains every character of `t`, **including duplicates**. If there is none, return the empty string `""`.

The answer is unique in every test.

**Follow-up:** Can you do it in O(m + n) time, where m and n are the lengths of the strings?

## Examples

Example 1:
Input: s = "ADOBECODEBANC", t = "ABC"
Output: "BANC"
Explanation: "BANC" contains 'A', 'B' and 'C'.

Example 2:
Input: s = "a", t = "a"
Output: "a"
Explanation: The whole string is the shortest window.

Example 3:
Input: s = "a", t = "aa"
Output: ""
Explanation: `t` needs two 'a's, and `s` has only one.

## Constraints

- m == s.length
- n == t.length
- 1 <= m, n <= 10^5
- s and t consist of uppercase and lowercase English letters.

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

1. Count how many of each character `t` needs. When does a window of `s` have enough?
2. Extend a sliding window on the right until it contains everything, then shrink it from the left for as long as it still does.
3. Keep one number for how many required characters are still missing, so that checking the window takes constant time.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
