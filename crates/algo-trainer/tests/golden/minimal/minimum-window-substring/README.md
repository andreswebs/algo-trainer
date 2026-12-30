# Minimum Window Substring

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
