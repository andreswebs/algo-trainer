# Remove Nth Node From End of List

**Difficulty:** medium  
**Tags:** linked-list, two-pointers  
**LeetCode:** https://leetcode.com/problems/remove-nth-node-from-end-of-list/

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

## Hints

1. To remove a node, you need the node before it. How do you find a position counted from the end?
2. Use two pointers that stay `n` nodes apart. When the first reaches the end, the second is at the right place.
3. A dummy node before the head covers the case where the head itself is removed.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
