/// <reference types="tree-sitter-cli/dsl" />

module.exports = grammar({
  name: "bfm",

  extras: (_) => [/[ \t]/],

  rules: {
    document: ($) => repeat($._block),

    _block: ($) =>
      choice(prec(1, $.directive_block), $._non_directive_line),

    directive_block: ($) =>
      prec.right(
        seq(
          $.directive_open,
          $._newline,
          optional($.directive_body),
          $.directive_close,
          optional($._newline),
        ),
      ),

    directive_open: ($) =>
      seq(
        token(prec(2, "@")),
        field("name", $.directive_name),
        optional(field("params", $.directive_params)),
      ),

    directive_close: ($) =>
      seq(token(prec(2, "@end")), field("name", $.directive_name)),

    directive_name: (_) => /[a-z][a-z0-9]*/,

    directive_params: ($) => repeat1($._param),

    _param: ($) => choice($.key_value_param, $.positional_param),

    key_value_param: (_) =>
      token(
        prec(
          1,
          seq(
            /[a-z][a-z0-9_]*/,
            "=",
            choice(
              seq('"', repeat(choice(/[^"\\]/, /\\./)), '"'),
              /[^\s"]+/,
            ),
          ),
        ),
      ),

    positional_param: (_) => token(prec(-1, /[^\s"]+/)),

    directive_body: ($) =>
      prec.right(
        repeat1(choice(prec(1, $.directive_block), $.body_line)),
      ),

    // Body line: starts with non-@ character, consumes rest of line
    // This ensures @-prefixed lines get a chance to match as directives first
    body_line: ($) => seq(token(prec(-1, /[^@\n][^\n]*/)), $._newline),

    // Non-directive line: any line (including @-prefixed that didn't match a directive)
    _non_directive_line: ($) =>
      choice(
        // Empty line
        $._newline,
        // Content line
        seq(token(prec(-2, /[^\n]+/)), $._newline),
      ),

    _newline: (_) => /\r?\n/,
  },
});
