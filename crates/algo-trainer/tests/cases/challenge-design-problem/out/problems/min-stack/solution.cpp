/*
 * Min Stack (medium)
 * Tags: stack, design
 * See: https://leetcode.com/problems/min-stack/
 * Date: 2026-01-01
 *
 * The MinStack class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/min-stack input.txt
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
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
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
