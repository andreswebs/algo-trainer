cmake_minimum_required(VERSION 3.20)
project(running-sum-of-1d-array LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(running-sum-of-1d-array solution.cpp)
target_compile_definitions(running-sum-of-1d-array PRIVATE LC_LOCAL)
target_compile_options(running-sum-of-1d-array PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(running-sum-of-1d-array PRIVATE
    -fsanitize=address,undefined
)
