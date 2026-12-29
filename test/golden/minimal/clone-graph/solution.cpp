// Clone Graph — https://leetcode.com/problems/clone-graph/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
using Node = lc::GraphNode;
#else
#define dbg(...)
#endif

class Solution {
public:
    Node* cloneGraph(Node* node) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::cloneGraph, argc, argv);
}
#endif
