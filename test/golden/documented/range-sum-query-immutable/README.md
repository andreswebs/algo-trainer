# Range Sum Query - Immutable

**Difficulty:** easy  
**Tags:** array, prefix-sum, design  
**LeetCode:** https://leetcode.com/problems/range-sum-query-immutable/

## Problem Description

Design a class that answers questions about the sum of a part of an array that never changes.

Implement `NumArray`:

- `NumArray(nums)` creates the object with the integer array `nums`.
- `sumRange(left, right)` returns the sum of the elements from index `left` to index `right`, both **inclusive**.

## Examples

Example 1:
Input: operations = ["NumArray","sumRange","sumRange","sumRange"], arguments = [[[-2,0,3,-5,2,-1]],[0,2],[2,5],[0,5]]
Output: [null,1,-1,-3]

## Constraints

- 1 <= nums.length <= 10^4
- -10^5 <= nums[i] <= 10^5
- 0 <= left <= right < nums.length
- At most 10^4 calls will be made to sumRange.

## Hints

1. `sumRange` is called many times. What can the constructor compute once to make each call fast?
2. Store prefix sums, where `prefix[i]` is the sum of the first `i` elements.
3. The sum from `left` to `right` is `prefix[right + 1] - prefix[left]`. The extra 0 at the start covers `left == 0`.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
