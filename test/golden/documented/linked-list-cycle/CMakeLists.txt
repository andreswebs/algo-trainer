cmake_minimum_required(VERSION 3.20)
project(linked-list-cycle LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(linked-list-cycle solution.cpp)
target_compile_definitions(linked-list-cycle PRIVATE LC_LOCAL)
target_compile_options(linked-list-cycle PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(linked-list-cycle PRIVATE
    -fsanitize=address,undefined
)
