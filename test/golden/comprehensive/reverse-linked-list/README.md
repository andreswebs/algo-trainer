# Reverse Linked List

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | linked-list, recursion |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/reverse-linked-list/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given `head`, the first node of a singly linked list, reverse the list and return its new first node.

**Follow-up:** Can you write both an iterative and a recursive version?

## Examples

Example 1:
Input: head = [1,2,3,4,5]
Output: [5,4,3,2,1]

Example 2:
Input: head = [1,2]
Output: [2,1]

Example 3:
Input: head = []
Output: []

## Constraints

- The number of nodes in the list is the range [0, 5000].
- -5000 <= Node.val <= 5000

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

1. Every `next` pointer has to point to the node before it instead of the one after it.
2. Walk the list and remember the previous node, the current node and the next node.
3. Save `current->next`, point `current->next` at the previous node, then move both one step ahead. The last previous node is the new head.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
