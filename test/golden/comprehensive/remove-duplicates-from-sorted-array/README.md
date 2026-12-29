# Remove Duplicates from Sorted Array

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | array, two-pointers |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/remove-duplicates-from-sorted-array/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given an integer array `nums`, sorted in non-decreasing order, remove the duplicates **in place** so that each value appears only once. Keep the order of the elements.

Let `k` be the number of distinct values. The first `k` elements of `nums` must hold them, and it does not matter what comes after. Return `k`.

The examples show the first `k` elements as the output.

## Examples

Example 1:
Input: nums = [1,1,2]
Output: [1,2]
Explanation: k is 2, and the first two elements are 1 and 2.

Example 2:
Input: nums = [0,0,1,1,1,2,2,3,3,4]
Output: [0,1,2,3,4]
Explanation: k is 5, and the first five elements are 0, 1, 2, 3 and 4.

## Constraints

- 1 <= nums.length <= 3 * 10^4
- -100 <= nums[i] <= 100
- nums is sorted in non-decreasing order.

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

1. The array is sorted, so equal values are next to each other.
2. Use two pointers: one reads every element, the other marks where the next distinct value goes.
3. When the current element differs from the last one you wrote, write it and advance the second pointer. That pointer is also the result.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
