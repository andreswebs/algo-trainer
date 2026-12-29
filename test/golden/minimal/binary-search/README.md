# Binary Search

Given an array of distinct integers `nums`, sorted in ascending order, and an integer `target`, return the index of `target`, or `-1` if it is not in the array.

The algorithm must take O(log n) time.

## Examples

Example 1:
Input: nums = [-1,0,3,5,9,12], target = 9
Output: 4
Explanation: 9 is at index 4.

Example 2:
Input: nums = [-1,0,3,5,9,12], target = 2
Output: -1
Explanation: 2 is not in the array.

## Constraints

- 1 <= nums.length <= 10^4
- -10^4 < nums[i], target < 10^4
- All the integers in nums are unique.
- nums is sorted in ascending order.
