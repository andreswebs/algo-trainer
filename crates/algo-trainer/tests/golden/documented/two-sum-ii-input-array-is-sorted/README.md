# Two Sum II - Input Array Is Sorted

**Difficulty:** medium  
**Tags:** array, two-pointers, binary-search  
**LeetCode:** https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/

## Problem Description

You are given an array of integers `numbers`, sorted in non-decreasing order, and an integer `target`. Find the two different elements that add up to `target`.

Return their positions as `[index1, index2]`, where `index1 < index2` and positions **start at 1**. Exactly one pair is a solution.

Use only constant extra space.

## Examples

Example 1:
Input: numbers = [2,7,11,15], target = 9
Output: [1,2]
Explanation: numbers[0] + numbers[1] == 9, so the positions are 1 and 2.

Example 2:
Input: numbers = [2,3,4], target = 6
Output: [1,3]

Example 3:
Input: numbers = [-1,0], target = -1
Output: [1,2]

## Constraints

- 2 <= numbers.length <= 3 * 10^4
- -1000 <= numbers[i] <= 1000
- numbers is sorted in non-decreasing order.
- -1000 <= target <= 1000
- The tests are generated such that there is exactly one solution.

## Hints

1. The array is sorted. What does the sum of the smallest and the largest element tell you?
2. Keep one pointer at each end of the array and look at the sum of the two elements.
3. If the sum is too small, move the left pointer right. If it is too large, move the right pointer left. Remember to add 1 to both indices.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
