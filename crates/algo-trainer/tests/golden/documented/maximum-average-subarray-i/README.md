# Maximum Average Subarray I

**Difficulty:** easy  
**Tags:** array, sliding-window  
**LeetCode:** https://leetcode.com/problems/maximum-average-subarray-i/

## Problem Description

Given an integer array `nums` and an integer `k`, find the contiguous subarray of length `k` with the largest average, and return that average.

## Examples

Example 1:
Input: nums = [1,12,-5,-6,50,3], k = 4
Output: 12.75
Explanation: (12 - 5 - 6 + 50) / 4 = 12.75

Example 2:
Input: nums = [5], k = 1
Output: 5

## Constraints

- n == nums.length
- 1 <= k <= n <= 10^5
- -10^4 <= nums[i] <= 10^4

## Hints

1. All subarrays have the same length, so the one with the largest sum also has the largest average.
2. Use a sliding window of fixed size instead of adding up each subarray again.
3. Add the element that enters the window and subtract the one that leaves it. Divide only once, at the end.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
