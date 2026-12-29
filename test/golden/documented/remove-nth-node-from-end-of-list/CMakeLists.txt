cmake_minimum_required(VERSION 3.20)
project(remove-nth-node-from-end-of-list LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(remove-nth-node-from-end-of-list solution.cpp)
target_compile_definitions(remove-nth-node-from-end-of-list PRIVATE LC_LOCAL)
target_compile_options(remove-nth-node-from-end-of-list PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(remove-nth-node-from-end-of-list PRIVATE
    -fsanitize=address,undefined
)
