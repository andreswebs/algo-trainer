//! Filters over the problems, and the pick that a seed decides.

use problem_model::{Difficulty, Problem};

use crate::text::cmp_utf16;

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Query {
    pub difficulty: Option<Difficulty>,
    /// A problem matches with one of these tags. No tags match every problem.
    pub tags: Vec<String>,
    /// Text in the title, the description or a tag.
    pub text: Option<String>,
    pub limit: Option<usize>,
}

#[derive(Clone, Debug, PartialEq)]
pub struct QueryResult<'a> {
    pub problems: Vec<&'a Problem>,
    /// The number of matching problems, before the limit.
    pub total: usize,
}

/// The matching problems, sorted by title. Upper and lower case count as equal everywhere.
pub fn filter<'a>(problems: &'a [Problem], query: &Query) -> QueryResult<'a> {
    let wanted: Vec<_> = query.tags.iter().map(|tag| tag.to_lowercase()).collect();
    let text = query.text.as_ref().map(|text| text.to_lowercase());

    let matches = |problem: &&Problem| {
        let tags: Vec<_> = problem.tags.iter().map(|tag| tag.to_lowercase()).collect();
        query
            .difficulty
            .is_none_or(|wanted| problem.difficulty == wanted)
            && (wanted.is_empty() || wanted.iter().any(|tag| tags.contains(tag)))
            && text.as_ref().is_none_or(|text| {
                problem.title.to_lowercase().contains(text)
                    || problem.description.to_lowercase().contains(text)
                    || tags.iter().any(|tag| tag.contains(text))
            })
    };
    let mut found: Vec<_> = problems.iter().filter(matches).collect();
    found.sort_by(|a, b| cmp_utf16(&a.title.to_lowercase(), &b.title.to_lowercase()));

    let total = found.len();
    found.truncate(query.limit.unwrap_or(total));
    QueryResult {
        problems: found,
        total,
    }
}

/// The problem that a seed picks. It depends on the seed and on the candidates in their order.
pub fn pick<'a>(candidates: &[&'a Problem], seed: u64) -> Option<&'a Problem> {
    if candidates.is_empty() {
        return None;
    }
    candidates
        .get(seeded_index(seed, candidates.len()))
        .copied()
}

/// An index below `len`, which must not be 0: the first output of the SplitMix64 generator for the
/// seed, modulo `len`. The algorithm is fixed, so that a seed keeps picking the same problem.
pub fn seeded_index(seed: u64, len: usize) -> usize {
    let mut z = seed.wrapping_add(0x9e37_79b9_7f4a_7c15);
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    z ^= z >> 31;
    // Both conversions are lossless: usize has at most 64 bits, and the remainder is below `len`.
    (z % len as u64) as usize
}

#[cfg(test)]
mod tests {
    use super::*;
    use problem_model::parse_problem;
    use proptest::prelude::*;

    /// A seed, a length and the index, from the TypeScript program.
    #[rustfmt::skip]
    const PICKS: &[(u64, usize, usize)] = &[
        (0, 1, 0),
        (0, 2, 1),
        (0, 64, 47),
        (0, 1000003, 4995),
        (1, 64, 1),
        (2, 64, 14),
        (3, 7, 2),
        (7, 1, 0),
        (7, 2, 1),
        (7, 10, 7),
        (7, 31, 28),
        (7, 64, 23),
        (42, 64, 21),
        (42, 100, 13),
        (1767225600, 64, 52),
        (4294967296, 64, 56),
        (9007199254740993, 64, 55),
        (9223372036854775808, 64, 27),
        (9223372036854775807, 13, 12),
        (18446744073709551614, 64, 33),
        (18446744073709551615, 64, 32),
        (18446744073709551615, 1, 0),
        (18446744073709551615, 4294967295, 4103576),
        (7046029254386353131, 64, 0),
    ];

    fn problems() -> Vec<Problem> {
        [
            (
                "Two Sum",
                "easy",
                "Find a pair.",
                r#"["array","Hash-Table"]"#,
            ),
            ("binary Search", "easy", "Halve the range.", r#"["array"]"#),
            (
                "Course Schedule",
                "medium",
                "Order the COURSES.",
                r#"["graph"]"#,
            ),
            (
                "Alien Order",
                "hard",
                "Order the letters.",
                r#"["graph","string"]"#,
            ),
        ]
        .into_iter()
        .map(|(title, difficulty, description, tags)| {
            let slug = title.to_lowercase().replace(' ', "-");
            parse_problem(&format!(
                r#"{{"id":"1","slug":"{slug}","title":"{title}","difficulty":"{difficulty}",
                "description":"{description}","tags":{tags},
                "examples":[{{"input":{{}},"output":0}}]}}"#
            ))
            .unwrap()
        })
        .collect()
    }

    fn titles(query: &Query) -> (Vec<String>, usize) {
        let problems = problems();
        let result = filter(&problems, query);
        let titles = result.problems.iter().map(|problem| problem.title.clone());
        (titles.collect(), result.total)
    }

    #[test]
    fn all_problems_are_sorted_by_title_without_case() {
        let (titles, total) = titles(&Query::default());
        assert_eq!(
            titles,
            ["Alien Order", "binary Search", "Course Schedule", "Two Sum"]
        );
        assert_eq!(total, 4);
    }

    #[test]
    fn a_difficulty_keeps_its_problems() {
        let query = Query {
            difficulty: Some(Difficulty::Easy),
            ..Query::default()
        };
        assert_eq!(titles(&query).0, ["binary Search", "Two Sum"]);
    }

    #[test]
    fn one_of_the_tags_is_enough_and_a_part_of_a_tag_is_not() {
        let tagged = |tags: &[&str]| {
            let tags = tags.iter().map(|&tag| tag.to_owned()).collect();
            titles(&Query {
                tags,
                ..Query::default()
            })
            .0
        };
        assert_eq!(
            tagged(&["hash-table", "STRING"]),
            ["Alien Order", "Two Sum"]
        );
        assert!(tagged(&["hash"]).is_empty());
    }

    #[test]
    fn text_is_found_in_the_title_the_description_and_the_tags() {
        let found = |text: &str| {
            let text = Some(text.to_owned());
            titles(&Query {
                text,
                ..Query::default()
            })
            .0
        };
        assert_eq!(found("SEARCH"), ["binary Search"]);
        assert_eq!(found("courses"), ["Course Schedule"]);
        assert_eq!(found("hash"), ["Two Sum"]);
        assert!(found("nothing").is_empty());
    }

    #[test]
    fn a_limit_does_not_change_the_total() {
        let limited = |limit| {
            titles(&Query {
                limit: Some(limit),
                ..Query::default()
            })
        };
        assert_eq!(limited(1), (vec!["Alien Order".to_owned()], 4));
        assert_eq!(limited(9).0.len(), 4);
    }

    #[test]
    fn a_seed_picks_one_of_the_candidates() {
        let problems = problems();
        let candidates = filter(&problems, &Query::default()).problems;
        let index = seeded_index(7, 4);
        assert_eq!(pick(&candidates, 7), Some(candidates[index]));
        assert_eq!(pick(&[], 7), None);
    }

    #[test]
    fn a_seed_gives_the_index_of_the_first_program() {
        for &(seed, len, index) in PICKS {
            assert_eq!(seeded_index(seed, len), index, "{seed} {len}");
        }
    }

    /// SplitMix64 in 128-bit arithmetic, where no step can overflow.
    fn reference(seed: u64, len: usize) -> u128 {
        let low = |value: u128| value % (1 << 64);
        let mut z = low(u128::from(seed) + 0x9e37_79b9_7f4a_7c15);
        z = low((z ^ (z >> 30)) * 0xbf58_476d_1ce4_e5b9);
        z = low((z ^ (z >> 27)) * 0x94d0_49bb_1331_11eb);
        (z ^ (z >> 31)) % len as u128
    }

    proptest! {
        // Feature: rs-migration, Property 6: The seeded pick is defined and stable
        #[test]
        fn a_seeded_index_is_below_the_length(seed: u64, len in 1_usize..100_000) {
            let index = seeded_index(seed, len);
            prop_assert!(index < len);
            prop_assert_eq!(index as u128, reference(seed, len));
        }
    }
}
