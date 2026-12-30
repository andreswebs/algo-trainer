cmake_minimum_required(VERSION 3.20)
project(koko-eating-bananas LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(koko-eating-bananas solution.cpp)
target_compile_definitions(koko-eating-bananas PRIVATE LC_LOCAL)
target_compile_options(koko-eating-bananas PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(koko-eating-bananas PRIVATE
    -fsanitize=address,undefined
)
