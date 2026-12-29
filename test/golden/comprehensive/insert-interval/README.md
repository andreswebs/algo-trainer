# Insert Interval

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, intervals |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/insert-interval/ |
| **Date Started** | 2026-01-01 |

## Problem Description

You are given an array `intervals` of intervals `[start_i, end_i]` that do not overlap and are sorted by start, and another interval `newInterval = [start, end]`.

Insert `newInterval`, merging where needed, so that the result is still sorted by start and has no overlaps. Return the result. You do not have to change `intervals` in place.

## Examples

Example 1:
Input: intervals = [[1,3],[6,9]], newInterval = [2,5]
Output: [[1,5],[6,9]]

Example 2:
Input: intervals = [[1,2],[3,5],[6,7],[8,10],[12,16]], newInterval = [4,8]
Output: [[1,2],[3,10],[12,16]]
Explanation: [4,8] overlaps [3,5], [6,7] and [8,10].

## Constraints

- 0 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= start_i <= end_i <= 10^5
- intervals is sorted by start_i in ascending order.
- newInterval.length == 2
- 0 <= start <= end <= 10^5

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

1. Compared with the new interval, the existing ones fall into three groups: before it, overlapping it, and after it.
2. Copy those that end before the new one starts. Then merge all those that overlap it.
3. While the next interval starts at or before the end of the new one, widen the new one to cover both. Then add it, and copy the rest.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
