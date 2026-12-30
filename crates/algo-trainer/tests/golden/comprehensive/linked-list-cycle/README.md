# Linked List Cycle

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | linked-list, two-pointers, fast-slow-pointers, hash-table |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/linked-list-cycle/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given `head`, the first node of a linked list, return `true` if the list has a cycle and `false` otherwise.

A list has a cycle if you can come back to a node by following `next` again and again. In the examples, `pos` is the index of the node that the last node links back to, or `-1` for no cycle. Your method does **not** receive `pos`.

**Follow-up:** Can you do it with constant extra memory?

## Examples

Example 1:
Input: head = [3,2,0,-4], pos = 1
Output: true
Explanation: The last node links back to the node at index 1.

Example 2:
Input: head = [1,2], pos = 0
Output: true
Explanation: The last node links back to the node at index 0.

Example 3:
Input: head = [1], pos = -1
Output: false
Explanation: The only node links to nothing.

## Constraints

- The number of the nodes in the list is in the range [0, 10^4].
- -10^5 <= Node.val <= 10^5
- pos is -1 or a valid index in the linked-list.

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

1. If you walk a list with a cycle, you never reach the end. How could you notice that you have been at a node before?
2. A set of visited nodes works. To use constant memory, walk the list with two pointers at different speeds.
3. Move one pointer by one node and the other by two. They meet only if there is a cycle; otherwise the fast one reaches the end.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
