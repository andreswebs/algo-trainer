# Daily Temperatures

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, stack, monotonic-stack |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/daily-temperatures/ |
| **Date Started** | 2026-01-01 |

## Problem Description

The array `temperatures` holds the temperature of each day. Return an array `answer` where `answer[i]` is the number of days you have to wait after day `i` for a warmer one. If no warmer day follows, `answer[i]` is `0`.

## Examples

Example 1:
Input: temperatures = [73,74,75,71,69,72,76,73]
Output: [1,1,4,2,1,1,0,0]

Example 2:
Input: temperatures = [30,40,50,60]
Output: [1,1,1,0]

Example 3:
Input: temperatures = [30,60,90]
Output: [1,1,0]

## Constraints

- 1 <= temperatures.length <= 10^5
- 30 <= temperatures[i] <= 100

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

1. This asks for the next greater element, but for the distance to it instead of its value.
2. Keep a stack with the indices of the days that still wait for a warmer one.
3. While the current day is warmer than the day on top of the stack, pop that day and store the difference of the indices. Then push the current day.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
