/// <reference types="tree-sitter-cli/dsl" />

module.exports = grammar({
  name: "bfm_inline",

  extras: (_) => [],

  rules: {
    inline: ($) =>
      repeat1(
        choice(
          $.task_marker,
          $.task_modifier,
          $.mention,
          $._text,
        ),
      ),

    // Task marker: [state]<space> — must be followed by a literal space
    task_marker: ($) =>
      seq(
        "[",
        field("state", $.marker_state),
        "]",
        token.immediate(" "),
      ),

    marker_state: (_) =>
      choice(" ", "x", ">", "<", "-", "o", "!"),

    // Task modifier: //key or //key:value
    task_modifier: ($) =>
      seq(
        "//",
        field("key", $.modifier_key),
        optional(
          seq(
            token.immediate(":"),
            field("value", $.modifier_value),
          ),
        ),
      ),

    modifier_key: (_) => token.immediate(/[a-z][a-z0-9]*/),

    // Value: consume until // or end of line
    // Per BFM spec: value extends until next //, end of line, or end of inline
    // Use a pattern that stops before // by consuming chars that aren't /
    // or single / not followed by another /
    modifier_value: (_) => token.immediate(/([^\/\n]|\/[^\/\n])+/),

    // Mention: @identifier — @ followed immediately by identifier
    mention: ($) =>
      seq(
        "@",
        field("identifier", $.mention_identifier),
      ),

    mention_identifier: (_) => token.immediate(/[a-zA-Z][a-zA-Z0-9._-]*/),

    // Text fallback: consume anything that isn't a BFM trigger
    _text: (_) =>
      token(
        prec(
          -1,
          choice(
            // Consume runs of non-trigger characters
            /[^\[@\/\n]+/,
            // Single trigger character that isn't the start of a BFM construct
            /./,
          ),
        ),
      ),
  },
});
