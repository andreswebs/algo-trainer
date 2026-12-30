# Longest Repeating Character Replacement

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
