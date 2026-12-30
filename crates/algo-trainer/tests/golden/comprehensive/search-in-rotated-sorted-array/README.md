# Search in Rotated Sorted Array

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, binary-search |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/search-in-rotated-sorted-array/ |
| **Date Started** | 2026-01-01 |

## Problem Description

An array of distinct integers, sorted in ascending order, may have been rotated: some elements were moved from the front to the back without changing their order. For example, `[0,1,2,4,5,6,7]` can become `[4,5,6,7,0,1,2]`.

Given the array `nums` **after** this and an integer `target`, return the index of `target`, or `-1` if it is not in the array.

The algorithm must take O(log n) time.

## Examples

Example 1:
Input: nums = [4,5,6,7,0,1,2], target = 0
Output: 4

Example 2:
Input: nums = [4,5,6,7,0,1,2], target = 3
Output: -1

Example 3:
Input: nums = [1], target = 0
Output: -1

## Constraints

- 1 <= nums.length <= 5000
- -10^4 <= nums[i] <= 10^4
- All values of nums are unique.
- nums is an ascending array that is possibly rotated.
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

1. Cut the rotated array in the middle. What can you say about the two halves?
2. At least one half is always sorted. Compare the first and the middle element to find out which.
3. If `target` lies within the range of the sorted half, continue there, otherwise in the other half.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
