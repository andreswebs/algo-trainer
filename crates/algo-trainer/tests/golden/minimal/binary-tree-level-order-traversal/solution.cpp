// Binary Tree Level Order Traversal — https://leetcode.com/problems/binary-tree-level-order-traversal/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::levelOrder, argc, argv);
}
#endif
