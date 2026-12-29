# Maximum Size Subarray Sum Equals k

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
