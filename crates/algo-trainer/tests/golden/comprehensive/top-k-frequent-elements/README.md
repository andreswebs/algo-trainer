# Top K Frequent Elements

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, hash-table, heap, bucket-sort, counting, quickselect |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/top-k-frequent-elements/ |
| **Date Started** | 2026-01-01 |

## Problem Description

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

1. Start by counting how often each number appears.
2. You need only the `k` largest counts. A min-heap of size `k` finds them without sorting everything.
3. No count is larger than n, so you can also put the numbers into buckets by count and read the buckets from the highest down.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
