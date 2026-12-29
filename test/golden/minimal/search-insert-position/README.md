# Search Insert Position

Given a sorted array of distinct integers `nums` and an integer `target`, return the index of `target`. If it is not in the array, return the index where it would have to be inserted to keep the order.

The algorithm must take O(log n) time.

## Examples

Example 1:
Input: nums = [1,3,5,6], target = 5
Output: 2

Example 2:
Input: nums = [1,3,5,6], target = 2
Output: 1

Example 3:
Input: nums = [1,3,5,6], target = 7
Output: 4

## Constraints

- 1 <= nums.length <= 10^4
- -10^4 <= nums[i] <= 10^4
- nums contains distinct values sorted in ascending order.
- -10^4 <= target <= 10^4
