# Middle of the Linked List

**Difficulty:** easy  
**Tags:** linked-list, two-pointers, fast-slow-pointers  
**LeetCode:** https://leetcode.com/problems/middle-of-the-linked-list/

## Problem Description

Given `head`, the first node of a singly linked list, return the middle node. If there are two middle nodes, return the **second** one.

The examples show the list from the returned node onward.

## Examples

Example 1:
Input: head = [1,2,3,4,5]
Output: [3,4,5]
Explanation: The middle node has the value 3.

Example 2:
Input: head = [1,2,3,4,5,6]
Output: [4,5,6]
Explanation: The middle nodes have the values 3 and 4, and the second one is returned.

## Constraints

- The number of nodes in the list is in the range [1, 100].
- 1 <= Node.val <= 100

## Hints

1. You could count the nodes first and walk again. Can you do it in one pass?
2. Use two pointers, one of them twice as fast as the other.
3. When the fast pointer reaches the end, the slow one is in the middle. Check your loop condition with a list of even length.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
