# Meeting Rooms II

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
