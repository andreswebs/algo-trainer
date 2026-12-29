# Remove Nth Node From End of List

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | linked-list, two-pointers |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/remove-nth-node-from-end-of-list/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given `head`, the first node of a linked list, remove the `n`-th node counted from the **end** of the list and return the first node of the result.

**Follow-up:** Can you do it in one pass?

## Examples

Example 1:
Input: head = [1,2,3,4,5], n = 2
Output: [1,2,3,5]

Example 2:
Input: head = [1], n = 1
Output: []

Example 3:
Input: head = [1,2], n = 1
Output: [1]

## Constraints

- The number of nodes in the list is sz.
- 1 <= sz <= 30
- 0 <= Node.val <= 100
- 1 <= n <= sz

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

1. To remove a node, you need the node before it. How do you find a position counted from the end?
2. Use two pointers that stay `n` nodes apart. When the first reaches the end, the second is at the right place.
3. A dummy node before the head covers the case where the head itself is removed.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
