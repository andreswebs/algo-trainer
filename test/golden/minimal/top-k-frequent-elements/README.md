# Top K Frequent Elements

Given an integer array `nums` and an integer `k`, return the `k` elements that appear most often. You can return them in any order. The answer is unique in every test.

**Follow-up:** Can you do better than O(n log n) time, where n is the length of the array?

## Examples

Example 1:
Input: nums = [1,1,1,2,2,3], k = 2
Output: [1,2]

Example 2:
Input: nums = [1], k = 1
Output: [1]

Example 3:
Input: nums = [1,2,1,2,1,2,3,1,3,2], k = 2
Output: [1,2]

## Constraints

- 1 <= nums.length <= 10^5
- -10^4 <= nums[i] <= 10^4
- k is in the range [1, the number of unique elements in the array].
- It is guaranteed that the answer is unique.
