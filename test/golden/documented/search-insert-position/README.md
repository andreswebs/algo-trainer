# Search Insert Position

**Difficulty:** easy  
**Tags:** array, binary-search  
**LeetCode:** https://leetcode.com/problems/search-insert-position/

## Problem Description

Given a sorted array of distinct integers `nums` and an integer `target`, return the index of `target`. If it is not in the array, return the index where it would have to be inserted to keep the order.

The algorithm must take O(log n) time.

## Examples

Example 1:
Input: nums = [1,3,5,6], target = 5
Output: 2

Example 2:
Input: nums = [1,3,5,6], target = 2
Output: 1

Example 3:
Input: nums = [1,3,5,6], target = 7
Output: 4

## Constraints

- 1 <= nums.length <= 10^4
- -10^4 <= nums[i] <= 10^4
- nums contains distinct values sorted in ascending order.
- -10^4 <= target <= 10^4

## Hints

1. Both cases have the same answer: the first index whose value is not smaller than `target`.
2. Use binary search, and think about where the left bound ends up when `target` is missing.
3. If the middle value is smaller than `target`, continue right of it, otherwise left of it. When the search ends, the left bound is the answer.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
