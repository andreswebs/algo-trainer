// Implement Trie (Prefix Tree) — https://leetcode.com/problems/implement-trie-prefix-tree/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Trie {
public:
    Trie() {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    void insert(string word) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    bool search(string word) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    bool startsWith(string prefix) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<Trie()>{}
        .method("insert", &Trie::insert)
        .method("search", &Trie::search)
        .method("startsWith", &Trie::startsWith),
        argc, argv);
}
#endif
