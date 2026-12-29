# Find First and Last Position of Element in Sorted Array

**Difficulty:** medium  
**Tags:** array, binary-search  
**LeetCode:** https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/

## Problem Description

Given an array of integers `nums`, sorted in non-decreasing order, find the first and the last position of `target`. Return them as `[first, last]`, or `[-1, -1]` if `target` is not in the array.

The algorithm must take O(log n) time.

## Examples

Example 1:
Input: nums = [5,7,7,8,8,10], target = 8
Output: [3,4]

Example 2:
Input: nums = [5,7,7,8,8,10], target = 6
Output: [-1,-1]

Example 3:
Input: nums = [], target = 0
Output: [-1,-1]

## Constraints

- 0 <= nums.length <= 10^5
- -10^9 <= nums[i] <= 10^9
- nums is a non-decreasing array.
- -10^9 <= target <= 10^9

## Hints

1. A binary search that stops at any match is not enough, because equal values can be on both sides.
2. Run two searches: one for the first position, and one for the last.
3. Find the first index with a value of at least `target`, and the first with a value above it. The last position is one before the second. Check that `target` is there at all.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
