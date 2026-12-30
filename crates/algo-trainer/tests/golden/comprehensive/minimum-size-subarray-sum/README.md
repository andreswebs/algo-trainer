# Minimum Size Subarray Sum

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, sliding-window, prefix-sum, binary-search |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/minimum-size-subarray-sum/ |
| **Date Started** | 2026-01-01 |

## Problem Description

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

## Solution Approach

### Initial Thoughts

<!-- What's your first impression of the problem? What patterns do you recognize? -->

### Approach 1: [Name]

**Idea:** TODO

**Algorithm:**
1. TODO
2. TODO
3. TODO

**Complexity:**
- Time: O(?)
- Space: O(?)

### Approach 2: [Alternative] (Optional)

**Idea:** TODO

**Trade-offs compared to Approach 1:**
- Pros: TODO
- Cons: TODO

## Implementation Notes

<!-- Any implementation details, gotchas, or learnings -->

## Hints Used

1. All numbers are positive, so a longer window always has a larger sum.
2. Use a sliding window: extend it on the right, and keep its running sum.
3. While the sum is at least `target`, record the length and shrink the window from the left.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
