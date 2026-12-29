// Coin Change — https://leetcode.com/problems/coin-change/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    int coinChange(vector<int>& coins, int amount) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::coinChange, argc, argv);
}
#endif
