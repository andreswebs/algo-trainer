cmake_minimum_required(VERSION 3.20)
project(reverse-linked-list LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(reverse-linked-list solution.cpp)
target_compile_definitions(reverse-linked-list PRIVATE LC_LOCAL)
target_compile_options(reverse-linked-list PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(reverse-linked-list PRIVATE
    -fsanitize=address,undefined
)
