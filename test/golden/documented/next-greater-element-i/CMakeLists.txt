cmake_minimum_required(VERSION 3.20)
project(next-greater-element-i LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(next-greater-element-i solution.cpp)
target_compile_definitions(next-greater-element-i PRIVATE LC_LOCAL)
target_compile_options(next-greater-element-i PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(next-greater-element-i PRIVATE
    -fsanitize=address,undefined
)
