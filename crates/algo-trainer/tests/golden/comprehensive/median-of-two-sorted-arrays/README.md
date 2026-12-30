# Median of Two Sorted Arrays

| Property | Value |
|----------|-------|
| **Difficulty** | hard |
| **Tags** | array, binary-search, divide-and-conquer |
| **Companies** | Amazon, Google, Apple, Microsoft, Goldman Sachs |
| **LeetCode** | https://leetcode.com/problems/median-of-two-sorted-arrays/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given two sorted arrays `nums1` and `nums2` of size `m` and `n` respectively, return **the median** of the two sorted arrays.

The overall run time complexity should be `O(log (m+n))`.

## Examples

Example 1:
Input: nums1 = [1,3], nums2 = [2]
Output: 2
Explanation: merged array = [1,2,3] and median is 2.

Example 2:
Input: nums1 = [1,2], nums2 = [3,4]
Output: 2.5
Explanation: merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.

## Constraints

- nums1.length == m
- nums2.length == n
- 0 <= m <= 1000
- 0 <= n <= 1000
- 1 <= m + n <= 2000
- -10^6 <= nums1[i], nums2[i] <= 10^6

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

1. Think about how you would partition both arrays such that elements on the left are all smaller than elements on the right.
2. Binary search on the smaller array to find the correct partition point.
3. The median can be found from the elements at the partition boundary.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
