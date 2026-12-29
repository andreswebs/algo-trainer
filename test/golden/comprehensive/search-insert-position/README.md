# Search Insert Position

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | array, binary-search |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/search-insert-position/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given a sorted array of distinct integers `nums` and an integer `target`, return the index of `target`. If it is not in the array, return the index where it would have to be inserted to keep the order.

The algorithm must take O(log n) time.

## Examples

Example 1:
Input: nums = [1,3,5,6], target = 5
Output: 2

Example 2:
Input: nums = [1,3,5,6], target = 2
Output: 1

Example 3:
Input: nums = [1,3,5,6], target = 7
Output: 4

## Constraints

- 1 <= nums.length <= 10^4
- -10^4 <= nums[i] <= 10^4
- nums contains distinct values sorted in ascending order.
- -10^4 <= target <= 10^4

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

1. Both cases have the same answer: the first index whose value is not smaller than `target`.
2. Use binary search, and think about where the left bound ends up when `target` is missing.
3. If the middle value is smaller than `target`, continue right of it, otherwise left of it. When the search ends, the left bound is the answer.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
