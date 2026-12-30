# Largest Rectangle in Histogram

| Property | Value |
|----------|-------|
| **Difficulty** | hard |
| **Tags** | array, stack, monotonic-stack |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/largest-rectangle-in-histogram/ |
| **Date Started** | 2026-01-01 |

## Problem Description

The array `heights` holds the heights of the bars of a histogram. Each bar has the width 1.

Return the area of the largest rectangle that fits inside the histogram.

## Examples

Example 1:
Input: heights = [2,1,5,6,2,3]
Output: 10
Explanation: The bars with heights 5 and 6 hold a rectangle of height 5 and width 2.

Example 2:
Input: heights = [2,4]
Output: 4

## Constraints

- 1 <= heights.length <= 10^5
- 0 <= heights[i] <= 10^4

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

1. Take a bar as the lowest one of a rectangle. How far can the rectangle reach to each side?
2. It reaches to the first lower bar on each side. A stack of bars with increasing heights finds both.
3. When a lower bar arrives, pop the higher ones. For each, the new bar is the right limit and the bar now on top is the left limit. A bar of height 0 at the end empties the stack.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
