# Non-overlapping Intervals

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
