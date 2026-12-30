# Permutations

**Difficulty:** medium  
**Tags:** array, backtracking  
**LeetCode:** https://leetcode.com/problems/permutations/

## Problem Description

Given an array `nums` of distinct integers, return all possible permutations. You can return them in any order.

## Examples

Example 1:
Input: nums = [1,2,3]
Output: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]

Example 2:
Input: nums = [0,1]
Output: [[0,1],[1,0]]

Example 3:
Input: nums = [1]
Output: [[1]]

## Constraints

- 1 <= nums.length <= 6
- -10 <= nums[i] <= 10
- All the integers of nums are unique.

## Hints

1. Build a permutation one position at a time. Which numbers can go into the next position?
2. Use backtracking: choose a number that is not used yet, recurse, then undo the choice.
3. Mark numbers as used in a separate array, or swap the chosen number into the current position and swap it back afterwards.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
