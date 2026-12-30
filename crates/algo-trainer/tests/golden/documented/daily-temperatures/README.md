# Daily Temperatures

**Difficulty:** medium  
**Tags:** array, stack, monotonic-stack  
**LeetCode:** https://leetcode.com/problems/daily-temperatures/

## Problem Description

The array `temperatures` holds the temperature of each day. Return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` for a warmer one. If no warmer day follows, `answer[i]` is `0`.

## Examples

Example 1:
Input: temperatures = [73,74,75,71,69,72,76,73]
Output: [1,1,4,2,1,1,0,0]

Example 2:
Input: temperatures = [30,40,50,60]
Output: [1,1,1,0]

Example 3:
Input: temperatures = [30,60,90]
Output: [1,1,0]

## Constraints

- 1 <= temperatures.length <= 10^5
- 30 <= temperatures[i] <= 100

## Hints

1. This asks for the next greater element, but for the distance to it instead of its value.
2. Keep a stack with the indices of the days that still wait for a warmer one.
3. While the current day is warmer than the day on top of the stack, pop that day and store the difference of the indices. Then push the current day.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
