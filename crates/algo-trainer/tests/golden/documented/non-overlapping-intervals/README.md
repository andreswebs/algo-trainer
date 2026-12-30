# Non-overlapping Intervals

**Difficulty:** medium  
**Tags:** array, dynamic-programming, greedy, sorting, intervals  
**LeetCode:** https://leetcode.com/problems/non-overlapping-intervals/

## Problem Description

Given an array `intervals`, where `intervals[i] = [start_i, end_i]`, return the smallest number of intervals that you have to remove so that the rest do not overlap.

Intervals that only touch, such as `[1,2]` and `[2,3]`, do **not** overlap.

This is the activity selection problem, seen from the other side: keep as many intervals as possible.

## Examples

Example 1:
Input: intervals = [[1,2],[2,3],[3,4],[1,3]]
Output: 1
Explanation: Without [1,3], the others only touch.

Example 2:
Input: intervals = [[1,2],[1,2],[1,2]]
Output: 2
Explanation: Two of the three equal intervals have to go.

Example 3:
Input: intervals = [[1,2],[2,3]]
Output: 0
Explanation: The intervals only touch.

## Constraints

- 1 <= intervals.length <= 10^5
- intervals[i].length == 2
- -5 * 10^4 <= start_i < end_i <= 5 * 10^4

## Hints

1. Removing as few as possible means keeping as many as possible. Which interval is the safest to keep first?
2. The interval that ends first leaves the most room for the others. Sort by end.
3. Keep an interval if it starts at or after the end of the last one you kept. Otherwise count it as removed.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
