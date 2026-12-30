# Remove Duplicates from Sorted Array

Given an integer array `nums`, sorted in non-decreasing order, remove the duplicates **in place** so that each value appears only once. Keep the order of the elements.

Let `k` be the number of distinct values. The first `k` elements of `nums` must hold them, and it does not matter what comes after. Return `k`.

The examples show the first `k` elements as the output.

## Examples

Example 1:
Input: nums = [1,1,2]
Output: [1,2]
Explanation: k is 2, and the first two elements are 1 and 2.

Example 2:
Input: nums = [0,0,1,1,1,2,2,3,3,4]
Output: [0,1,2,3,4]
Explanation: k is 5, and the first five elements are 0, 1, 2, 3 and 4.

## Constraints

- 1 <= nums.length <= 3 * 10^4
- -100 <= nums[i] <= 100
- nums is sorted in non-decreasing order.
