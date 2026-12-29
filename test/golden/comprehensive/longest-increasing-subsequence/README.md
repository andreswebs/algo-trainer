# Longest Increasing Subsequence

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, binary-search, dynamic-programming |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/longest-increasing-subsequence/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given an integer array `nums`, return the length of the longest **strictly** increasing subsequence.

A subsequence keeps the order of the elements but can leave some out.

**Follow-up:** Can you do it in O(n log n) time?

## Examples

Example 1:
Input: nums = [10,9,2,5,3,7,101,18]
Output: 4
Explanation: One of the longest is [2,3,7,101].

Example 2:
Input: nums = [0,1,0,3,2,3]
Output: 4

Example 3:
Input: nums = [7,7,7,7,7,7,7]
Output: 1

## Constraints

- 1 <= nums.length <= 2500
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

1. If you know the longest increasing subsequence that ends at each earlier element, what is it for the current one?
2. Let `dp[i]` be the length for subsequences that end at index `i`. It is one more than the best `dp[j]` with `j < i` and `nums[j] < nums[i]`.
3. For O(n log n), keep the smallest possible last element for each length. Use binary search to find the one that the current number replaces.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
