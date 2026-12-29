# Palindrome Linked List

**Difficulty:** easy  
**Tags:** linked-list, two-pointers, fast-slow-pointers, stack, recursion  
**LeetCode:** https://leetcode.com/problems/palindrome-linked-list/

## Problem Description

Given `head`, the first node of a singly linked list, return `true` if the values read the same forward and backward.

**Follow-up:** Can you do it in O(n) time and O(1) space?

## Examples

Example 1:
Input: head = [1,2,2,1]
Output: true

Example 2:
Input: head = [1,2]
Output: false

## Constraints

- The number of nodes in the list is in the range [1, 10^5].
- 0 <= Node.val <= 9

## Hints

1. You cannot walk a singly linked list backward. What could you store or change to compare both ends?
2. Copying the values to an array works. For constant space, find the middle with a fast and a slow pointer.
3. Reverse the second half, then compare it with the first half node by node.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
