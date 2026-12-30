cmake_minimum_required(VERSION 3.20)
project(daily-temperatures LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(daily-temperatures solution.cpp)
target_compile_definitions(daily-temperatures PRIVATE LC_LOCAL)
target_compile_options(daily-temperatures PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(daily-temperatures PRIVATE
    -fsanitize=address,undefined
)
