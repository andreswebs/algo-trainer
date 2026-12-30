# Subarray Sum Equals K

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, hash-table, prefix-sum |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/subarray-sum-equals-k/ |
| **Date Started** | 2026-01-01 |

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

1. The sum of a subarray is the difference of two prefix sums.
2. For each position, you need to know how many earlier prefix sums equal the current sum minus `k`.
3. Count the prefix sums in a hash map while you walk the array. Start with the sum 0 counted once, for subarrays that begin at index 0.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
