# Climbing Stairs

**Difficulty:** easy  
**Tags:** math, dynamic-programming, memoization  
**LeetCode:** https://leetcode.com/problems/climbing-stairs/

## Problem Description

You are climbing a staircase. It takes `n` steps to reach the top.

Each time you can either climb `1` or `2` steps. In how many distinct ways can you climb to the top?

## Examples

Example 1:
Input: n = 2
Output: 2
Explanation: There are two ways to climb to the top: 1. 1 step + 1 step, 2. 2 steps

Example 2:
Input: n = 3
Output: 3
Explanation: There are three ways to climb to the top: 1. 1 step + 1 step + 1 step, 2. 1 step + 2 steps, 3. 2 steps + 1 step

## Constraints

- 1 <= n <= 45

## Hints

1. To reach step i, you can either come from step i-1 or step i-2. How does this help?
2. This is essentially computing the Fibonacci sequence. Can you see why?
3. You can optimize space by only keeping track of the last two values instead of the entire array.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
