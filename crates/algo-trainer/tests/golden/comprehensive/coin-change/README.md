# Coin Change

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, dynamic-programming, breadth-first-search |
| **Companies** | Amazon, Microsoft, Apple, Goldman Sachs |
| **LeetCode** | https://leetcode.com/problems/coin-change/ |
| **Date Started** | 2026-01-01 |

## Problem Description

You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money.

Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return `-1`.

You may assume that you have an infinite number of each kind of coin.

## Examples

Example 1:
Input: coins = [1,2,5], amount = 11
Output: 3
Explanation: 11 = 5 + 5 + 1

Example 2:
Input: coins = [2], amount = 3
Output: -1

Example 3:
Input: coins = [1], amount = 0
Output: 0

## Constraints

- 1 <= coins.length <= 12
- 1 <= coins[i] <= 2^31 - 1
- 0 <= amount <= 10^4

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

1. This is a classic dynamic programming problem. Think about what subproblems you need to solve.
2. For each amount from 1 to target, compute the minimum coins needed using smaller amounts.
3. dp[i] = min(dp[i], dp[i - coin] + 1) for each coin denomination. Start with dp[0] = 0 and every other entry at amount + 1: no answer can be that large, and unlike INT_MAX it does not overflow when you add 1.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
