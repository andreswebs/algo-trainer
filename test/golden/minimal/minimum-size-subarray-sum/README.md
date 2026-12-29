# Minimum Size Subarray Sum

Given an array of positive integers `nums` and a positive integer `target`, return the length of the shortest contiguous subarray whose sum is **greater than or equal to** `target`. If there is none, return `0`.

**Follow-up:** After the O(n) solution, try one that takes O(n log n).

## Examples

Example 1:
Input: target = 7, nums = [2,3,1,2,4,3]
Output: 2
Explanation: [4,3] is the shortest subarray with a sum of at least 7.

Example 2:
Input: target = 4, nums = [1,4,4]
Output: 1

Example 3:
Input: target = 11, nums = [1,1,1,1,1,1,1,1]
Output: 0

## Constraints

- 1 <= target <= 10^9
- 1 <= nums.length <= 10^5
- 1 <= nums[i] <= 10^4
