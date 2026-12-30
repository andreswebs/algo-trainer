# Reverse Linked List

**Difficulty:** easy  
**Tags:** linked-list, recursion  
**LeetCode:** https://leetcode.com/problems/reverse-linked-list/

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

## Hints

1. Every `next` pointer has to point to the node before it instead of the one after it.
2. Walk the list and remember the previous node, the current node and the next node.
3. Save `current->next`, point `current->next` at the previous node, then move both one step ahead. The last previous node is the new head.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
