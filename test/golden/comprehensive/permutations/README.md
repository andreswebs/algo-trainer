# Permutations

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, backtracking |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/permutations/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given an array `nums` of distinct integers, return all possible permutations. You can return them in any order.

## Examples

Example 1:
Input: nums = [1,2,3]
Output: [[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]

Example 2:
Input: nums = [0,1]
Output: [[0,1],[1,0]]

Example 3:
Input: nums = [1]
Output: [[1]]

## Constraints

- 1 <= nums.length <= 6
- -10 <= nums[i] <= 10
- All the integers of nums are unique.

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

1. Build a permutation one position at a time. Which numbers can go into the next position?
2. Use backtracking: choose a number that is not used yet, recurse, then undo the choice.
3. Mark numbers as used in a separate array, or swap the chosen number into the current position and swap it back afterwards.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
