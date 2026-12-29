# House Robber

**Difficulty:** medium  
**Tags:** array, dynamic-programming  
**LeetCode:** https://leetcode.com/problems/house-robber/

## Problem Description

You plan to rob houses along a street. The array `nums` holds the amount of money in each house. Houses next to each other share an alarm, which goes off if both are robbed on the same night.

Return the largest amount you can take without setting off the alarm.

## Examples

Example 1:
Input: nums = [1,2,3,1]
Output: 4
Explanation: Rob the houses with 1 and 3.

Example 2:
Input: nums = [2,7,9,3,1]
Output: 12
Explanation: Rob the houses with 2, 9 and 1.

## Constraints

- 1 <= nums.length <= 100
- 0 <= nums[i] <= 400

## Hints

1. For each house you have two choices: rob it and skip the one before, or leave it.
2. Let `dp[i]` be the best amount for the first `i` houses. It depends only on `dp[i - 1]` and `dp[i - 2]`.
3. `dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1])`. Two variables are enough instead of the array.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
