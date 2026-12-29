# Maximum Average Subarray I

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | array, sliding-window |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/maximum-average-subarray-i/ |
| **Date Started** | 2026-01-01 |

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

1. All subarrays have the same length, so the one with the largest sum also has the largest average.
2. Use a sliding window of fixed size instead of adding up each subarray again.
3. Add the element that enters the window and subtract the one that leaves it. Divide only once, at the end.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
