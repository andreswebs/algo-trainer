# Linked List Cycle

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
