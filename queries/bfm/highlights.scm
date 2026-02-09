; Directive open/close tags
(directive_open) @keyword
(directive_close) @keyword

; Directive name
(directive_open
  name: (directive_name) @function)
(directive_close
  name: (directive_name) @function)

; Parameters
(key_value_param) @property
(positional_param) @string.uri

; Body lines (inherits markdown highlighting via injection)
