//! Dates as JavaScript reads them.

/// Prints an ISO 8601 date in the form `2024-01-15T10:30:00.000Z`, or nothing if it is not a date.
///
/// The month and the day can be left out. A time without an offset counts as UTC. As in JavaScript,
/// a day that its month does not have moves to the next month.
pub fn iso(text: &str) -> Option<String> {
    let (date, time) = match text.split_once(['T', 't', ' ']) {
        Some((date, time)) => (date, Some(time)),
        None => (text, None),
    };
    let mut parts = date.split('-');
    let year = digits(parts.next()?, 4)?;
    let mut part = |max| match parts.next() {
        Some(text) => digits(text, 2).filter(|number| (1..=max).contains(number)),
        None => Some(1),
    };
    let (month, day) = (part(12)?, part(31)?);
    if parts.next().is_some() {
        return None;
    }

    let millis = days_from_civil(year, month, day) * DAY + time.map_or(Some(0), time_of_day)?;
    let (year, month, day) = civil_from_days(millis.div_euclid(DAY));
    if !(0..=9999).contains(&year) {
        return None;
    }
    let rest = millis.rem_euclid(DAY);
    Some(format!(
        "{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}.{:03}Z",
        rest / HOUR,
        rest / MINUTE % 60,
        rest / 1000 % 60,
        rest % 1000
    ))
}

const MINUTE: i64 = 60_000;
const HOUR: i64 = 60 * MINUTE;
const DAY: i64 = 24 * HOUR;

fn digits(text: &str, count: usize) -> Option<i64> {
    let valid = text.len() == count && text.bytes().all(|byte| byte.is_ascii_digit());
    valid.then(|| text.parse().ok()).flatten()
}

/// The milliseconds since midnight in UTC, for `HH:MM[:SS[.fraction]][offset]`.
fn time_of_day(text: &str) -> Option<i64> {
    let (time, offset) = match text.find(['Z', 'z', '+', '-']) {
        Some(index) => text.split_at(index),
        None => (text, "Z"),
    };
    let offset = match offset {
        "Z" | "z" => 0,
        _ => {
            let (sign, offset) = offset.split_at(1);
            let hours_and_minutes = digits(&offset.replacen(':', "", 1), 4)?;
            let (hours, minutes) = (hours_and_minutes / 100, hours_and_minutes % 100);
            if hours > 23 || minutes > 59 {
                return None;
            }
            (hours * HOUR + minutes * MINUTE) * if sign == "-" { -1 } else { 1 }
        }
    };

    let mut parts = time.split(':');
    let hours = digits(parts.next()?, 2)?;
    let minutes = digits(parts.next()?, 2).filter(|minutes| *minutes < 60)?;
    let (seconds, millis) = match parts.next() {
        None => (0, 0),
        Some(seconds) => match seconds.split_once('.') {
            None => (digits(seconds, 2)?, 0),
            Some((seconds, fraction)) => {
                digits(fraction, fraction.len().max(1))?;
                let millis = format!("{fraction:0<3}");
                (digits(seconds, 2)?, digits(&millis[..3], 3)?)
            }
        },
    };
    let of_day = hours * HOUR + minutes * MINUTE + seconds * 1000 + millis;
    let valid = parts.next().is_none() && seconds < 60 && of_day <= DAY;
    valid.then_some(of_day - offset)
}

/// The days from 1970-01-01, in the Gregorian calendar.
///
/// Both conversions count years from March, so that a leap day is the last day of its year, and
/// eras of 400 years, which all have the same length.
fn days_from_civil(year: i64, month: i64, day: i64) -> i64 {
    let year = if month <= 2 { year - 1 } else { year };
    let era = year.div_euclid(400);
    let year_of_era = year.rem_euclid(400);
    let day_of_year = (153 * ((month + 9) % 12) + 2) / 5 + day - 1;
    let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;
    era * 146_097 + day_of_era - 719_468
}

fn civil_from_days(days: i64) -> (i64, i64, i64) {
    let days = days + 719_468;
    let era = days.div_euclid(146_097);
    let day_of_era = days.rem_euclid(146_097);
    let year_of_era =
        (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let shifted = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * shifted + 2) / 5 + 1;
    let month = if shifted < 10 {
        shifted + 3
    } else {
        shifted - 9
    };
    let year = year_of_era + era * 400 + i64::from(month <= 2);
    (year, month, day)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn dates_read_as_in_javascript() {
        // `new Date(text).toISOString()` of Bun 1.5.0
        for (text, expected) in [
            ("2024-01-15T10:30:00.000Z", Some("2024-01-15T10:30:00.000Z")),
            ("2024-01-01", Some("2024-01-01T00:00:00.000Z")),
            ("2024", Some("2024-01-01T00:00:00.000Z")),
            ("2024-05", Some("2024-05-01T00:00:00.000Z")),
            ("0001-01-01", Some("0001-01-01T00:00:00.000Z")),
            ("2024-02-29", Some("2024-02-29T00:00:00.000Z")),
            ("2024-02-30", Some("2024-03-01T00:00:00.000Z")),
            ("2023-02-29", Some("2023-03-01T00:00:00.000Z")),
            ("2024-01-01T10:30Z", Some("2024-01-01T10:30:00.000Z")),
            ("2024-01-01 10:30Z", Some("2024-01-01T10:30:00.000Z")),
            ("2024-01-01t10:30:00z", Some("2024-01-01T10:30:00.000Z")),
            ("2024-01-01T10:30:00.1Z", Some("2024-01-01T10:30:00.100Z")),
            (
                "2024-01-01T10:30:00+02:00",
                Some("2024-01-01T08:30:00.000Z"),
            ),
            ("2024-01-01T10:30:00+0200", Some("2024-01-01T08:30:00.000Z")),
            (
                "2024-12-31T23:59:59.9999-05:30",
                Some("2025-01-01T05:29:59.999Z"),
            ),
            ("2024-01-01T24:00:00Z", Some("2024-01-02T00:00:00.000Z")),
            ("2024-01-01T24:00:01Z", None),
            ("2024-01-01T25:00Z", None),
            ("2024-01-01T10:60Z", None),
            ("2024-01-01T10:30:60Z", None),
            ("2024-01-01T10:30:00.Z", None),
            ("2024-01-01T10:30:00+24:00", None),
            ("2024-01-01T10Z", None),
            ("2024-13-01", None),
            ("not-a-date", None),
            ("", None),
        ] {
            assert_eq!(iso(text).as_deref(), expected, "{text}");
        }
    }

    #[test]
    fn a_printed_date_reads_back_as_itself() {
        for days in (-719_000..2_932_000).step_by(97) {
            let (year, month, day) = civil_from_days(days);
            assert_eq!(days_from_civil(year, month, day), days);
            let text = format!("{year:04}-{month:02}-{day:02}T00:00:00.000Z");
            assert_eq!(iso(&text), Some(text));
        }
    }
}
