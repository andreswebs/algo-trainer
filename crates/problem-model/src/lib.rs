//! The types of a practice problem, shared by the program and its build script.

use serde::{Deserialize, Serialize};

/// A language that problems are solved in.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum LanguageId {
    Cpp,
}

impl LanguageId {
    pub const ALL: &'static [LanguageId] = &[LanguageId::Cpp];

    pub fn name(self) -> &'static str {
        match self {
            LanguageId::Cpp => "cpp",
        }
    }

    pub fn parse(text: &str) -> Option<LanguageId> {
        Self::ALL
            .iter()
            .copied()
            .find(|language| language.name() == text)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_language_is_read_back_from_its_name() {
        for &language in LanguageId::ALL {
            assert_eq!(LanguageId::parse(language.name()), Some(language));
            let json = serde_json::to_string(&language).unwrap();
            assert_eq!(json, format!("\"{}\"", language.name()));
        }
        assert_eq!(LanguageId::parse("Cpp"), None);
        assert_eq!(LanguageId::parse("cobol"), None);
    }
}
