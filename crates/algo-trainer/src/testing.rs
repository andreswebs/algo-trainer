//! Generators that the property tests share.

use proptest::prelude::*;
use serde_json::{Map, Value};

/// Text made of the characters that offsets, templates and JSON get wrong.
pub fn tricky_text() -> impl Strategy<Value = String> {
    let piece = prop_oneof![
        4 => "[a-zA-Z0-9 ]{1,4}",
        1 => prop::sample::select(vec![
            "é", "ü", "日本", "😀", "\u{ffee}", "{{", "}}", "{{TITLE}}", "*/", "\"", "\\", "\n", "\t",
            "\u{1}", "\u{7f}",
        ])
        .prop_map(str::to_owned),
    ];
    prop::collection::vec(piece, 0..8).prop_map(|pieces| pieces.concat())
}

/// `null`, a boolean, a whole number that JavaScript holds exactly, or text.
pub fn scalar() -> impl Strategy<Value = Value> {
    const SAFE: i64 = 9_007_199_254_740_991;
    prop_oneof![
        Just(Value::Null),
        any::<bool>().prop_map(Value::from),
        (-SAFE..=SAFE).prop_map(Value::from),
        tricky_text().prop_map(Value::from),
    ]
}

/// JSON up to depth 3, with fractions and objects.
pub fn json_value() -> impl Strategy<Value = Value> {
    let leaf = prop_oneof![
        3 => scalar(),
        1 => prop::num::f64::NORMAL.prop_map(Value::from),
    ];
    leaf.prop_recursive(3, 24, 4, |inner| {
        prop_oneof![
            prop::collection::vec(inner.clone(), 0..4).prop_map(Value::from),
            prop::collection::vec((tricky_text(), inner), 0..4)
                .prop_map(|entries| Value::Object(Map::from_iter(entries))),
        ]
    })
}
