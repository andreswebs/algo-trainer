# Min Stack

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
