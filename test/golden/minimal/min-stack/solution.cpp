// Min Stack — https://leetcode.com/problems/min-stack/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class MinStack {
public:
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
