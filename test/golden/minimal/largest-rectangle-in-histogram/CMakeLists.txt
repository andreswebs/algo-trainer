cmake_minimum_required(VERSION 3.20)
project(largest-rectangle-in-histogram LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(largest-rectangle-in-histogram solution.cpp)
target_compile_definitions(largest-rectangle-in-histogram PRIVATE LC_LOCAL)
target_compile_options(largest-rectangle-in-histogram PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(largest-rectangle-in-histogram PRIVATE
    -fsanitize=address,undefined
)
