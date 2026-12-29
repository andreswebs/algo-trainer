# Remove Nth Node From End of List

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
