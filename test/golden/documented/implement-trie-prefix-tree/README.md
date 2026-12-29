# Implement Trie (Prefix Tree)

**Difficulty:** medium  
**Tags:** string, hash-table, design, trie  
**LeetCode:** https://leetcode.com/problems/implement-trie-prefix-tree/

## Problem Description

A trie, or prefix tree, stores strings so that words with a common beginning share the same path. It is used for autocomplete and spell checking, for example.

Implement `Trie`:

- `Trie()` creates an empty trie.
- `insert(word)` adds `word`.
- `search(word)` returns `true` if `word` was inserted before.
- `startsWith(prefix)` returns `true` if a word that was inserted before starts with `prefix`.

## Examples

Example 1:
Input: operations = ["Trie","insert","search","search","startsWith","insert","search"], arguments = [[],["apple"],["apple"],["app"],["app"],["app"],["app"]]
Output: [null,null,true,false,true,null,true]

## Constraints

- 1 <= word.length, prefix.length <= 2000
- word and prefix consist only of lowercase English letters.
- At most 3 * 10^4 calls in total will be made to insert, search, and startsWith.

## Hints

1. Each node stands for a prefix. What does it need to know about the next letters?
2. Give each node links to its children, one per letter, and a flag that marks the end of a word.
3. `search` and `startsWith` walk the same path. Only `search` also checks the flag at the end.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
