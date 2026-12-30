# Merge Intervals

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, sorting, intervals |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/merge-intervals/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given an array `intervals`, where `intervals[i] = [start_i, end_i]`, merge all intervals that overlap. Return intervals that do not overlap and that cover everything the input covers.

Intervals that only touch, such as `[1,4]` and `[4,5]`, also count as overlapping.

Return the result sorted by start.

## Examples

Example 1:
Input: intervals = [[1,3],[2,6],[8,10],[15,18]]
Output: [[1,6],[8,10],[15,18]]
Explanation: [1,3] and [2,6] overlap and become [1,6].

Example 2:
Input: intervals = [[1,4],[4,5]]
Output: [[1,5]]
Explanation: The intervals touch at 4.

Example 3:
Input: intervals = [[4,7],[1,4]]
Output: [[1,7]]
Explanation: The input is not always sorted.

## Constraints

- 1 <= intervals.length <= 10^4
- intervals[i].length == 2
- 0 <= start_i <= end_i <= 10^4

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

1. In which order would you look at the intervals, so that those that overlap are next to each other?
2. Sort by start. Each interval then overlaps either the last merged interval or none.
3. If the start is at most the end of the last merged interval, extend that end to the larger of the two. Otherwise start a new one.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
