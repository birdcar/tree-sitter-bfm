; Inject bfm_inline parser into directive body lines
; so task markers, modifiers, and mentions inside directives get highlighted
(body_line) @injection.content
(#set! injection.language "bfm_inline")
(#set! injection.combined)
