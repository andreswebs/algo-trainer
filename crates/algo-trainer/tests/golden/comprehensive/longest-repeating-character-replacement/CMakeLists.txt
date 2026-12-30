cmake_minimum_required(VERSION 3.20)
project(longest-repeating-character-replacement LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(longest-repeating-character-replacement solution.cpp)
target_compile_definitions(longest-repeating-character-replacement PRIVATE LC_LOCAL)
target_compile_options(longest-repeating-character-replacement PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(longest-repeating-character-replacement PRIVATE
    -fsanitize=address,undefined
)
