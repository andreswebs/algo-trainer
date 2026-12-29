# Subarray Sum Equals K

**Difficulty:** medium  
**Tags:** array, hash-table, prefix-sum  
**LeetCode:** https://leetcode.com/problems/subarray-sum-equals-k/

## Problem Description

Given an integer array `nums` and an integer `k`, return how many contiguous, non-empty subarrays have a sum of exactly `k`.

The numbers can be negative.

## Examples

Example 1:
Input: nums = [1,1,1], k = 2
Output: 2
Explanation: The first two and the last two elements.

Example 2:
Input: nums = [1,2,3], k = 3
Output: 2
Explanation: [1,2] and [3].

## Constraints

- 1 <= nums.length <= 2 * 10^4
- -1000 <= nums[i] <= 1000
- -10^7 <= k <= 10^7

## Hints

1. The sum of a subarray is the difference of two prefix sums.
2. For each position, you need to know how many earlier prefix sums equal the current sum minus `k`.
3. Count the prefix sums in a hash map while you walk the array. Start with the sum 0 counted once, for subarrays that begin at index 0.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
