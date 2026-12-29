cmake_minimum_required(VERSION 3.20)
project(meeting-rooms-ii LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(meeting-rooms-ii solution.cpp)
target_compile_definitions(meeting-rooms-ii PRIVATE LC_LOCAL)
target_compile_options(meeting-rooms-ii PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(meeting-rooms-ii PRIVATE
    -fsanitize=address,undefined
)
