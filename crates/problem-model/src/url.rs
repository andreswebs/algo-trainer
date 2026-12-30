//! A check for absolute URLs that needs no URL library.

/// Whether `new URL(text)` of JavaScript accepts the text, for the common forms.
///
/// It does not check the numbers of an IP address or the letters of an international host name.
pub fn is_absolute(text: &str) -> bool {
    let text = text.trim_matches(|character: char| character <= ' ');
    let Some((scheme, rest)) = text.split_once(':') else {
        return false;
    };
    let starts_with_letter = scheme.starts_with(|first: char| first.is_ascii_alphabetic());
    let valid_scheme = scheme
        .chars()
        .all(|character| character.is_ascii_alphanumeric() || "+-.".contains(character));
    if !starts_with_letter || !valid_scheme {
        return false;
    }
    if !["http", "https", "ws", "wss", "ftp"].contains(&scheme.to_ascii_lowercase().as_str()) {
        return true;
    }

    let rest = rest.trim_start_matches(['/', '\\']);
    let authority = rest.split(['/', '\\', '?', '#']).next().unwrap_or_default();
    let host_and_port = authority.rsplit('@').next().unwrap_or_default();
    let (host, port) = match host_and_port.rsplit_once(':') {
        Some((host, port)) if !port.contains(']') => (host, port),
        _ => (host_and_port, ""),
    };
    let valid_port = port.is_empty()
        || port.bytes().all(|byte| byte.is_ascii_digit()) && port.parse::<u16>().is_ok();
    let valid_host = match host
        .strip_prefix('[')
        .and_then(|host| host.strip_suffix(']'))
    {
        Some(address) => address.parse::<std::net::Ipv6Addr>().is_ok(),
        None => {
            !host.is_empty()
                && !host
                    .chars()
                    .any(|character| character <= ' ' || "%:<>[]^|\u{7f}".contains(character))
        }
    };
    valid_host && valid_port
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn urls_are_accepted_as_in_javascript() {
        // `new URL(text)` of Bun 1.5.0
        for (text, expected) in [
            ("https://leetcode.com/a", true),
            (" https://a ", true),
            ("http://a:80", true),
            ("http://u:p@h/", true),
            ("https://[::1]", true),
            ("http://é.fr", true),
            ("http:///a", true),
            ("https:a", true),
            ("a:b", true),
            ("mailto:x@y", true),
            ("file:", true),
            ("foo://", true),
            ("leetcode.com", false),
            ("//a.b", false),
            ("1a:b", false),
            ("http://", false),
            ("http://?x", false),
            ("http://u@", false),
            ("https://a b", false),
            ("https://a<b", false),
            ("https://exa%mple.com", false),
            ("https://[x]", false),
            ("http://a:b", false),
            ("http://a:99999", false),
            ("", false),
        ] {
            assert_eq!(is_absolute(text), expected, "{text}");
        }
    }
}
