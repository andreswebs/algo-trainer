# Jump Game

**Difficulty:** medium  
**Tags:** array, dynamic-programming, greedy  
**LeetCode:** https://leetcode.com/problems/jump-game/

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

## Hints

1. You do not have to find the jumps, only whether the last index can be reached.
2. Go through the array and keep the farthest index that you can reach so far.
3. If the current index is beyond the farthest reachable one, return `false`. Otherwise update the farthest with `i + nums[i]`.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
