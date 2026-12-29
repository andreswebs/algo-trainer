# Jump Game

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, dynamic-programming, greedy |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/jump-game/ |
| **Date Started** | 2026-01-01 |

## Problem Description

You start at the first index of the integer array `nums`. Each element is the **maximum** number of steps you can jump forward from there.

Return `true` if you can reach the last index, and `false` otherwise.

## Examples

Example 1:
Input: nums = [2,3,1,1,4]
Output: true
Explanation: Jump 1 step to index 1, then 3 steps to the end.

Example 2:
Input: nums = [3,2,1,0,4]
Output: false
Explanation: Every path stops at index 3, where the jump length is 0.

## Constraints

- 1 <= nums.length <= 10^4
- 0 <= nums[i] <= 10^5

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

1. You do not have to find the jumps, only whether the last index can be reached.
2. Go through the array and keep the farthest index that you can reach so far.
3. If the current index is beyond the farthest reachable one, return `false`. Otherwise update the farthest with `i + nums[i]`.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
