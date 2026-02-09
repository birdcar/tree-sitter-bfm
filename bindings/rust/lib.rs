use tree_sitter_language::LanguageFn;

extern "C" {
    fn tree_sitter_bfm() -> *const ();
}

pub const LANGUAGE: LanguageFn = unsafe { LanguageFn::from_raw(tree_sitter_bfm) };

pub const HIGHLIGHTS_QUERY: &str = include_str!("../../queries/bfm/highlights.scm");
pub const FOLDS_QUERY: &str = include_str!("../../queries/bfm/folds.scm");
pub const INJECTIONS_QUERY: &str = include_str!("../../queries/bfm/injections.scm");
