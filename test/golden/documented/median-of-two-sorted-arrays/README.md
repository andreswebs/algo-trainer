# Median of Two Sorted Arrays

**Difficulty:** hard  
**Tags:** array, binary-search, divide-and-conquer  
**LeetCode:** https://leetcode.com/problems/median-of-two-sorted-arrays/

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

## Hints

1. Think about how you would partition both arrays such that elements on the left are all smaller than elements on the right.
2. Binary search on the smaller array to find the correct partition point.
3. The median can be found from the elements at the partition boundary.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
