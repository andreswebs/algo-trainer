cmake_minimum_required(VERSION 3.20)
project(non-overlapping-intervals LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(non-overlapping-intervals solution.cpp)
target_compile_definitions(non-overlapping-intervals PRIVATE LC_LOCAL)
target_compile_options(non-overlapping-intervals PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(non-overlapping-intervals PRIVATE
    -fsanitize=address,undefined
)
