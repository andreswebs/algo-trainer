# Non-overlapping Intervals

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, dynamic-programming, greedy, sorting, intervals |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/non-overlapping-intervals/ |
| **Date Started** | 2026-01-01 |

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

1. Removing as few as possible means keeping as many as possible. Which interval is the safest to keep first?
2. The interval that ends first leaves the most room for the others. Sort by end.
3. Keep an interval if it starts at or after the end of the last one you kept. Otherwise count it as removed.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
