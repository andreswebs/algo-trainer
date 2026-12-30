//! The bundled problems and the user's own, and the queries over them.

mod catalog;
mod query;

pub use catalog::Catalog;
pub use query::{Query, QueryResult, filter, pick, seeded_index};

#[cfg(test)]
mod tests {
    use indexmap::IndexMap;
    use problem_model::{
        Difficulty, Example, Harness, LanguageId, OutputOrder, Problem, ProblemSource, Signature,
        parse_problem, to_json,
    };
    use proptest::option::of;
    use proptest::prelude::*;
    use proptest::sample::select;

    use crate::testing::{json_value, tricky_text};

    fn filled() -> impl Strategy<Value = String> {
        tricky_text().prop_filter("a text field is not empty", |text| !text.is_empty())
    }

    fn list() -> impl Strategy<Value = Vec<String>> {
        prop::collection::vec(filled(), 0..3)
    }

    fn date() -> impl Strategy<Value = Option<String>> {
        of("20[0-9]{2}-0[1-9]-[12][0-8]T1[0-9]:[0-5][0-9]:[0-5][0-9]\\.[0-9]{3}Z")
    }

    fn example() -> impl Strategy<Value = Example> {
        let input = prop::collection::vec((tricky_text(), json_value()), 0..4);
        (input, json_value(), of(filled())).prop_map(|(input, output, explanation)| Example {
            input: IndexMap::from_iter(input),
            output,
            explanation,
        })
    }

    fn signature() -> impl Strategy<Value = Signature> {
        prop_oneof![
            filled().prop_map(Signature::Method),
            prop::collection::vec(filled(), 1..4).prop_map(Signature::Class),
        ]
    }

    fn problem() -> impl Strategy<Value = Problem> {
        let required = (
            filled(),
            "[a-z0-9]{1,8}(-[a-z0-9]{1,8}){0,3}",
            filled(),
            select(&Difficulty::ALL[..]),
            filled(),
            prop::collection::vec(example(), 1..3),
        );
        let lists = (list(), list(), list(), of(list()));
        let source = (of(filled()), of(filled()))
            .prop_map(|(source, source_id)| ProblemSource { source, source_id });
        let optional = (
            of(Just("https://leetcode.com/problems/two-sum/".to_owned())),
            of(of(signature())),
            of(select(&Harness::ALL[..])),
            of(select(&OutputOrder::ALL[..])),
            date(),
            date(),
            of(source),
        );
        (required, lists, optional).prop_map(|(required, lists, optional)| {
            let (id, slug, title, difficulty, description, examples) = required;
            let (constraints, hints, tags, companies) = lists;
            let (leetcode_url, signature, harness, output_order, created, updated, metadata) =
                optional;
            Problem {
                id,
                slug,
                title,
                difficulty,
                description,
                examples,
                constraints,
                hints,
                tags,
                companies,
                leetcode_url,
                signatures: signature
                    .map(|one| one.map(|one| (LanguageId::Cpp, one)).into_iter().collect()),
                harness,
                output_order,
                created_at: created,
                updated_at: updated,
                metadata,
            }
        })
    }

    proptest! {
        // Feature: rs-migration, Property 8: Records survive a round trip
        #[test]
        fn a_problem_reads_back_from_its_json(problem in problem()) {
            let text = to_json(&problem).to_string();
            prop_assert_eq!(parse_problem(&text).unwrap(), problem);
        }
    }
}
