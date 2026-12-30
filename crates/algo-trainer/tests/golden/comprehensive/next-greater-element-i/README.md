# Next Greater Element I

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | array, hash-table, stack, monotonic-stack |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/next-greater-element-i/ |
| **Date Started** | 2026-01-01 |

## Problem Description

The **next greater element** of `x` in an array is the first element to the right of `x` that is larger than `x`.

You are given two arrays of distinct integers, `nums1` and `nums2`, where every element of `nums1` is also in `nums2`. For each element of `nums1`, find its next greater element in `nums2`, or `-1` if there is none. Return the results in the order of `nums1`.

**Follow-up:** Can you do it in O(nums1.length + nums2.length) time?

## Examples

Example 1:
Input: nums1 = [4,1,2], nums2 = [1,3,4,2]
Output: [-1,3,-1]
Explanation: In nums2, nothing larger follows 4 or 2, and 3 follows 1.

Example 2:
Input: nums1 = [2,4], nums2 = [1,2,3,4]
Output: [3,-1]
Explanation: In nums2, 3 follows 2, and nothing follows 4.

## Constraints

- 1 <= nums1.length <= nums2.length <= 1000
- 0 <= nums1[i], nums2[i] <= 10^4
- All integers in nums1 and nums2 are unique.
- All the integers of nums1 also appear in nums2.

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

1. Solve the problem for every element of `nums2` first, then look up the ones in `nums1`.
2. Walk `nums2` with a stack of elements that still wait for a greater one. What order do they have in the stack?
3. Pop every element that is smaller than the current one and record the current one as its answer in a hash map. What stays on the stack has none.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
