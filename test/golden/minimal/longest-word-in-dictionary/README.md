# Longest Word in Dictionary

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
