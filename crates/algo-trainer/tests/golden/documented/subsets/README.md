# Subsets

**Difficulty:** medium  
**Tags:** array, backtracking, bit-manipulation  
**LeetCode:** https://leetcode.com/problems/subsets/

## Problem Description

Given an array `nums` of distinct integers, return all possible subsets, including the empty one.

The result must not contain the same subset twice. You can return the subsets in any order.

## Examples

Example 1:
Input: nums = [1,2,3]
Output: [[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]

Example 2:
Input: nums = [0]
Output: [[],[0]]

## Constraints

- 1 <= nums.length <= 10
- -10 <= nums[i] <= 10
- All the numbers of nums are unique.

## Hints

1. For each number there are two choices: it is in the subset or it is not.
2. Use backtracking with a start index, so that you only add numbers that come after the last one you chose.
3. Record the current subset at every step of the recursion, not only at the end. Counting from 0 to 2^n - 1 and reading the bits also works.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
