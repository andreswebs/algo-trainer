# Meeting Rooms II

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, two-pointers, greedy, sorting, heap, prefix-sum, intervals |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/meeting-rooms-ii/ |
| **Date Started** | 2026-01-01 |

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

1. The answer is the largest number of meetings that take place at the same time.
2. Go through the meetings by start time. When a meeting begins, which room would you check first?
3. Keep the end times of the occupied rooms in a min-heap. If the earliest end is at or before the new start, reuse that room. The largest heap size is the answer.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
