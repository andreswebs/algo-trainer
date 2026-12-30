# Maximum Size Subarray Sum Equals k

**Difficulty:** medium  
**Tags:** array, hash-table, prefix-sum  
**LeetCode:** https://leetcode.com/problems/maximum-size-subarray-sum-equals-k/

## Problem Description

Given an integer array `nums` and an integer `k`, return the length of the **longest** contiguous subarray whose sum is exactly `k`. If there is none, return `0`.

The numbers can be negative.

## Examples

Example 1:
Input: nums = [1,-1,5,-2,3], k = 3
Output: 4
Explanation: [1,-1,5,-2] has the sum 3 and is the longest such subarray.

Example 2:
Input: nums = [-2,-1,2,1], k = 1
Output: 2
Explanation: [-1,2] has the sum 1 and is the longest such subarray.

## Constraints

- 1 <= nums.length <= 2 * 10^5
- -10^4 <= nums[i] <= 10^4
- -10^9 <= k <= 10^9

## Hints

1. Negative numbers rule out a sliding window. How can you express the sum of a subarray with prefix sums?
2. A subarray sums to `k` if the prefix sum at its end minus the prefix sum before its start is `k`.
3. Map each prefix sum to the **first** index where it appears, starting with sum 0 before the array. For each index, look up the current sum minus `k`.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
