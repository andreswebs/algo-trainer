//! Moves a finished problem out of the way.

use std::fs;
use std::path::PathBuf;

use jiff::ZonedDateTime;

use super::{Layout, Slug};
use crate::error::{Code, Error, Result};

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Archived {
    pub dir: PathBuf,
    /// Whether the name has a time after it, because the problem was completed before.
    pub renamed: bool,
}

/// Moves a problem to the completed ones. `now` is in the local time zone.
pub fn archive(layout: &Layout, slug: &Slug, now: &ZonedDateTime) -> Result<Archived> {
    let mut target = Archived {
        dir: layout.completed_dir(slug),
        renamed: false,
    };
    if target.dir.exists() {
        let name = format!("{}-{}", slug.as_str(), now.strftime("%Y%m%d-%H%M%S"));
        let slug = Slug::parse(&name).map_err(|error| {
            let message = format!("Failed to archive problem: {}", error.message);
            Error::new(Code::Workspace, message)
        })?;
        target = Archived {
            dir: layout.completed_dir(&slug),
            renamed: true,
        };
        if target.dir.exists() {
            return Err(Error::new(
                Code::Workspace,
                "Could not find unique timestamp suffix after 100 attempts",
            ));
        }
    }
    fs::rename(layout.problem_dir(slug), &target.dir).map_err(|error| {
        Error::new(
            Code::Workspace,
            format!("Failed to move directory: {error}"),
        )
    })?;
    Ok(target)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::workspace::init;
    use jiff::Timestamp;
    use jiff::tz::TimeZone;

    #[test]
    fn a_problem_completed_again_gets_the_local_time_after_its_name() {
        let root = tempfile::tempdir().unwrap();
        let layout = Layout::new(root.path(), root.path()).unwrap();
        init(&layout).unwrap();
        let slug = Slug::parse("two-sum").unwrap();
        let now: Timestamp = "2026-01-01T23:30:05Z".parse().unwrap();
        let now = now.to_zoned_datetime(TimeZone::fixed(jiff::tz::offset(2)));

        let archive_new = || {
            fs::create_dir(layout.problem_dir(&slug)).unwrap();
            archive(&layout, &slug, &now)
        };
        assert_eq!(
            archive_new().unwrap(),
            Archived {
                dir: layout.completed().join("two-sum"),
                renamed: false
            }
        );
        assert_eq!(
            archive_new().unwrap(),
            Archived {
                dir: layout.completed().join("two-sum-20260102-013005"),
                renamed: true
            }
        );
        let error = archive_new().unwrap_err();
        assert_eq!(
            error.message,
            "Could not find unique timestamp suffix after 100 attempts"
        );
        assert!(layout.problem_dir(&slug).exists());
    }

    #[test]
    fn a_problem_that_does_not_exist_is_not_archived() {
        let root = tempfile::tempdir().unwrap();
        let layout = Layout::new(root.path(), root.path()).unwrap();
        init(&layout).unwrap();
        let now = Timestamp::UNIX_EPOCH.to_zoned_datetime(TimeZone::UTC);
        let error = archive(&layout, &Slug::parse("two-sum").unwrap(), &now).unwrap_err();
        assert_eq!(error.code, Code::Workspace);
    }
}
