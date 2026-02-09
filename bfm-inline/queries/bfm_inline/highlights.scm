; Task markers — distinct highlight per state
(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.open
  (#eq? @bfm.task.open " ")
  "]" @punctuation.bracket)

(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.done
  (#eq? @bfm.task.done "x")
  "]" @punctuation.bracket)

(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.scheduled
  (#eq? @bfm.task.scheduled ">")
  "]" @punctuation.bracket)

(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.migrated
  (#eq? @bfm.task.migrated "<")
  "]" @punctuation.bracket)

(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.irrelevant
  (#eq? @bfm.task.irrelevant "-")
  "]" @punctuation.bracket)

(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.event
  (#eq? @bfm.task.event "o")
  "]" @punctuation.bracket)

(task_marker
  "[" @punctuation.bracket
  state: (marker_state) @bfm.task.priority
  (#eq? @bfm.task.priority "!")
  "]" @punctuation.bracket)

; Task modifiers
(task_modifier
  "//" @punctuation.delimiter
  key: (modifier_key) @attribute)

(task_modifier
  value: (modifier_value) @string)

; Mentions
(mention
  "@" @punctuation.special
  identifier: (mention_identifier) @tag)
