# Container With Most Water

**Difficulty:** medium  
**Tags:** array, two-pointers, greedy  
**LeetCode:** https://leetcode.com/problems/container-with-most-water/

## Problem Description

You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i`th line are `(i, 0)` and `(i, height[i])`.

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.

**Notice** that you may not slant the container.

## Examples

Example 1:
Input: height = [1,8,6,2,5,4,8,3,7]
Output: 49
Explanation: The vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. In this case, the max area of water the container can contain is 49 (between index 1 and 8).

Example 2:
Input: height = [1,1]
Output: 1

## Constraints

- n == height.length
- 2 <= n <= 10^5
- 0 <= height[i] <= 10^4

## Hints

1. Start with the widest container (pointers at both ends) and work inward.
2. The area is limited by the shorter line. Moving the shorter line inward might find a taller one.
3. Moving the taller line inward can only decrease or maintain the area, never increase it.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
