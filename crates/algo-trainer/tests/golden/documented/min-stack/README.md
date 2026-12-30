# Min Stack

**Difficulty:** medium  
**Tags:** stack, design  
**LeetCode:** https://leetcode.com/problems/min-stack/

## Problem Description

Design a stack that can also return its smallest element in constant time.

Implement `MinStack`:

- `MinStack()` creates an empty stack.
- `push(value)` puts `value` on the stack.
- `pop()` removes the top element.
- `top()` returns the top element.
- `getMin()` returns the smallest element in the stack.

Every operation must take O(1) time.

## Examples

Example 1:
Input: operations = ["MinStack","push","push","push","getMin","pop","top","getMin"], arguments = [[],[-2],[0],[-3],[],[],[],[]]
Output: [null,null,null,null,-3,null,0,-2]

## Constraints

- -2^31 <= value <= 2^31 - 1
- Methods pop, top and getMin operations will always be called on non-empty stacks.
- At most 3 * 10^4 calls will be made to push, pop, top, and getMin.

## Hints

1. A single variable for the minimum is not enough. What happens when you pop the minimum?
2. The minimum depends only on the elements below and including the top, so it can be stored for each element.
3. Store pairs of a value and the minimum so far, or keep a second stack with the minimums.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
