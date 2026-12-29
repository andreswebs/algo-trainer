# Koko Eating Bananas

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, binary-search |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/koko-eating-bananas/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Koko has some piles of bananas, where `piles[i]` is the size of a pile, and `h` hours to eat them all.

Koko eats at a speed of `k` bananas per hour. Each hour goes to a single pile: if it has fewer than `k` bananas left, Koko finishes it and waits for the next hour.

Return the smallest integer `k` with which Koko eats everything within `h` hours.

## Examples

Example 1:
Input: piles = [3,6,7,11], h = 8
Output: 4
Explanation: At 4 bananas per hour, the piles take 1, 2, 2 and 3 hours.

Example 2:
Input: piles = [30,11,23,4,20], h = 5
Output: 30
Explanation: There is only one hour for each pile, so the largest one sets the speed.

Example 3:
Input: piles = [30,11,23,4,20], h = 6
Output: 23
Explanation: At 23 bananas per hour, only the first pile takes 2 hours.

## Constraints

- 1 <= piles.length <= 10^4
- piles.length <= h <= 10^9
- 1 <= piles[i] <= 10^9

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

1. For a given speed, how do you compute the hours that are needed? What happens to them as the speed grows?
2. A higher speed never takes longer, so you can use binary search on the speed itself.
3. Search between 1 and the largest pile. A pile takes `(pile + k - 1) / k` hours. Use a 64-bit integer for the total.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
