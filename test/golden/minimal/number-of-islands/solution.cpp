// Number of Islands — https://leetcode.com/problems/number-of-islands/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::numIslands, argc, argv);
}
#endif
