cmake_minimum_required(VERSION 3.20)
project(binary-tree-level-order-traversal LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(binary-tree-level-order-traversal solution.cpp)
target_compile_definitions(binary-tree-level-order-traversal PRIVATE LC_LOCAL)
target_compile_options(binary-tree-level-order-traversal PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(binary-tree-level-order-traversal PRIVATE
    -fsanitize=address,undefined
)
