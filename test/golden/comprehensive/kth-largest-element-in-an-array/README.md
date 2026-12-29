# Kth Largest Element in an Array

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, divide-and-conquer, sorting, heap, quickselect |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/kth-largest-element-in-an-array/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given an integer array `nums` and an integer `k`, return the `k`-th largest element.

This is the `k`-th element in sorted order, not the `k`-th **distinct** one.

Can you do it without sorting the array?

## Examples

Example 1:
Input: nums = [3,2,1,5,6,4], k = 2
Output: 5

Example 2:
Input: nums = [3,2,3,1,2,4,5,5,6], k = 4
Output: 4

## Constraints

- 1 <= k <= nums.length <= 10^5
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

1. You do not need the order of all elements. Which ones matter?
2. A min-heap that never holds more than `k` elements keeps the `k` largest seen so far.
3. Push each number, and pop the smallest when the heap is larger than `k`. The top is the answer. Quickselect is an alternative with O(n) average time.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
