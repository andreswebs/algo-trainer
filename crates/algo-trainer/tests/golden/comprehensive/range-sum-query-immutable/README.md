# Range Sum Query - Immutable

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | array, prefix-sum, design |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/range-sum-query-immutable/ |
| **Date Started** | 2026-01-01 |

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

1. `sumRange` is called many times. What can the constructor compute once to make each call fast?
2. Store prefix sums, where `prefix[i]` is the sum of the first `i` elements.
3. The sum from `left` to `right` is `prefix[right + 1] - prefix[left]`. The extra 0 at the start covers `left == 0`.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
