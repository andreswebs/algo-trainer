# Running Sum of 1d Array

**Difficulty:** easy  
**Tags:** array, prefix-sum  
**LeetCode:** https://leetcode.com/problems/running-sum-of-1d-array/

## Problem Description

The running sum of an array `nums` is the array where the element at index `i` is the sum of `nums[0]` to `nums[i]`.

Return the running sum of `nums`.

## Examples

Example 1:
Input: nums = [1,2,3,4]
Output: [1,3,6,10]
Explanation: The sums are 1, 1+2, 1+2+3 and 1+2+3+4.

Example 2:
Input: nums = [1,1,1,1,1]
Output: [1,2,3,4,5]

Example 3:
Input: nums = [3,1,2,10,1]
Output: [3,4,6,16,17]

## Constraints

- 1 <= nums.length <= 1000
- -10^6 <= nums[i] <= 10^6

## Hints

1. How does each result relate to the one before it?
2. Go through the array once and keep the sum so far.
3. `result[i] = result[i - 1] + nums[i]`. You can also write the sums into `nums` itself.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
