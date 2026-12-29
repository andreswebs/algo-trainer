# Meeting Rooms II

**Difficulty:** medium  
**Tags:** array, two-pointers, greedy, sorting, heap, prefix-sum, intervals  
**LeetCode:** https://leetcode.com/problems/meeting-rooms-ii/

## Problem Description

Given an array `intervals` of meeting times, where `intervals[i] = [start_i, end_i]`, return the smallest number of rooms needed to hold all meetings.

A room is free again at the moment its meeting ends, so `[1,5]` and `[5,8]` can use the same room.

## Examples

Example 1:
Input: intervals = [[0,30],[5,10],[15,20]]
Output: 2
Explanation: [0,30] overlaps both other meetings, which can share the second room.

Example 2:
Input: intervals = [[7,10],[2,4]]
Output: 1
Explanation: The meetings do not overlap.

## Constraints

- 1 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= start_i < end_i <= 10^6

## Hints

1. The answer is the largest number of meetings that take place at the same time.
2. Go through the meetings by start time. When a meeting begins, which room would you check first?
3. Keep the end times of the occupied rooms in a min-heap. If the earliest end is at or before the new start, reuse that room. The largest heap size is the answer.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
