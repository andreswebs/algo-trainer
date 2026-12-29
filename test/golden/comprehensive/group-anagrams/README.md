# Group Anagrams

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, hash-table, string, sorting |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/group-anagrams/ |
| **Date Started** | 2026-01-01 |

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

1. What do all anagrams of a word have in common that other words do not?
2. Use a hash map from a key that is equal for all anagrams to the list of strings with that key.
3. The sorted letters of a string work as a key. So do the 26 letter counts, which avoid the sorting.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
