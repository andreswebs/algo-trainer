# Group Anagrams

**Difficulty:** medium  
**Tags:** array, hash-table, string, sorting  
**LeetCode:** https://leetcode.com/problems/group-anagrams/

## Problem Description

Given an array of strings `strs`, group the strings that are anagrams of each other: strings with the same letters, each used the same number of times.

You can return the groups, and the strings in each group, in any order.

## Examples

Example 1:
Input: strs = ["eat","tea","tan","ate","nat","bat"]
Output: [["bat"],["nat","tan"],["ate","eat","tea"]]

Example 2:
Input: strs = [""]
Output: [[""]]

Example 3:
Input: strs = ["a"]
Output: [["a"]]

## Constraints

- 1 <= strs.length <= 10^4
- 0 <= strs[i].length <= 100
- strs[i] consists of lowercase English letters.

## Hints

1. What do all anagrams of a word have in common that other words do not?
2. Use a hash map from a key that is equal for all anagrams to the list of strings with that key.
3. The sorted letters of a string work as a key. So do the 26 letter counts, which avoid the sorting.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
