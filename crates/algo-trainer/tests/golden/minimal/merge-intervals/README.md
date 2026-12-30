# Merge Intervals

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
