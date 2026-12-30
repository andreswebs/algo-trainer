/*
 * Min Stack
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * stack, design
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - -2^31 <= value <= 2^31 - 1
- Methods pop, top and getMin operations will always be called on non-empty stacks.
- At most 3 * 10^4 calls will be made to push, pop, top, and getMin.
 *
 * ## Problem
 * Design a stack that can also return its smallest element in constant time.

Implement `MinStack`:

- `MinStack()` creates an empty stack.
- `push(value)` puts `value` on the stack.
- `pop()` removes the top element.
- `top()` returns the top element.
- `getMin()` returns the smallest element in the stack.

Every operation must take O(1) time.
 *
 * See: https://leetcode.com/problems/min-stack/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/min-stack input.txt
 *
 * The MinStack class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class MinStack {
public:
    /*
     * ## Approach
     * TODO: Describe your approach in detail
     *
     * ## Algorithm
     * 1. TODO: Step 1
     * 2. TODO: Step 2
     *
     * ## Complexity Analysis
     * - Time:  O(?) — TODO: explain
     * - Space: O(?) — TODO: explain
     */
    MinStack() {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    void push(int value) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    void pop() {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    int top() {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    int getMin() {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<MinStack()>{}
        .method("push", &MinStack::push)
        .method("pop", &MinStack::pop)
        .method("top", &MinStack::top)
        .method("getMin", &MinStack::getMin),
        argc, argv);
}
#endif
