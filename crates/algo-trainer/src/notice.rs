//! Messages of code that does not print: the caller passes them on to the output.

#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Notice {
    Info(String),
    Warning(String),
}

impl Notice {
    pub fn info(message: impl Into<String>) -> Notice {
        Notice::Info(message.into())
    }

    pub fn warning(message: impl Into<String>) -> Notice {
        Notice::Warning(message.into())
    }
}
