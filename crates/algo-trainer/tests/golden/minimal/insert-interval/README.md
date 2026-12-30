# Insert Interval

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
