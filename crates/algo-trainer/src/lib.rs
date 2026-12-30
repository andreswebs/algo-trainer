//! Practice algorithmic problem solving from the command line.

pub mod cli;
pub mod config;
pub mod context;
pub mod embedded;
pub mod error;
pub mod language;
pub mod notice;
pub mod output;
pub mod problem;
pub mod runner;
pub mod template;
pub mod text;
pub mod workspace;

#[cfg(test)]
mod testing;

pub const VERSION: &str = env!("CARGO_PKG_VERSION");
