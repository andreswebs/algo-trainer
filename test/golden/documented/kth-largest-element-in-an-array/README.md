# Kth Largest Element in an Array

**Difficulty:** medium  
**Tags:** array, divide-and-conquer, sorting, heap, quickselect  
**LeetCode:** https://leetcode.com/problems/kth-largest-element-in-an-array/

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

## Hints

1. You do not need the order of all elements. Which ones matter?
2. A min-heap that never holds more than `k` elements keeps the `k` largest seen so far.
3. Push each number, and pop the smallest when the heap is larger than `k`. The top is the answer. Quickselect is an alternative with O(n) average time.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
