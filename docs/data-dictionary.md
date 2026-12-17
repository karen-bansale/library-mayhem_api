# Data dictionary

Generated from the database by `npm run docs:dictionary` on 2026-12-17, then described by hand.

### `answers`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `answer_id` | integer | no | auto number | PK | Unique identifier for each submitted player answer record |
| `player_id` | integer | no |  | FK REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (answers_player_question_unique) | Player who submitted the answer; deleted if the player record is removed |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (answers_player_question_unique) | Question answered by the player; deleted if the question is removed |
| `submitted_choice_id` | integer | yes |  | FK REFERENCES choices(choice_id) ON UPDATE CASCADE ON DELETE SET NULL | Selected answer choice; set to null if the choice is removed |
| `is_correct` | boolean | no | `false` |  | Indicates whether the submitted choice matches the correct answer |
| `response_time_sec` | numeric | no | `0` | CHECK (answers_response_time_non_negative_check) | Time in seconds taken by the player to answer the question |
| `stars_earned` | integer | no | `0` | CHECK (answers_stars_earned_valid_check) | Stars or points awarded to the player for this answer |
| `answered_at` | timestamp with time zone | no | `now()` |  | Timestamp when the answer was recorded |

### `choices`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `choice_id` | integer | no | auto number | PK | Unique identifier for each multiple-choice option |
| `question_id` | integer | no |  | FK REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (choices_question_id_choice_label_unique) | Question that owns this choice; deleted if the question is removed |
| `choice_label` | character(1) | no |  | UNIQUE (choices_question_id_choice_label_unique); CHECK (choices_label_abcd_check) | Single-letter option label (`A` to `D`) unique within a question |
| `choice_text` | text | no |  |  | Display text shown to players for this choice |

### `game_sessions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `session_id` | integer | no | auto number | PK | Unique identifier for each game session |
| `session_code` | character(6) | no |  | UNIQUE (game_sessions_session_code_key) | Six-character join code used by players to enter the session |
| `host_id` | integer | no |  | FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | User hosting the session; deletion is blocked if active sessions exist |
| `set_id` | integer | no |  | FK REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE RESTRICT | Question set used in the session; deletion is blocked if referenced |
| `status` | character varying(10) | no | `'LOBBY'` | CHECK (game_sessions_status_check) | Current lifecycle state of the session (such as `LOBBY` or active/finished states) |
| `shift_timer_seconds` | integer | no | `300` | CHECK (game_sessions_shift_timer_positive_check) | Total shift duration in seconds allowed for the session |
| `chaos_meter` | integer | no | `0` | CHECK (game_sessions_chaos_meter_range_check) | Current chaos meter level within the allowed range for the session |
| `created_at` | timestamp with time zone | no | `now()` |  | Timestamp when the game session was created |
| `started_at` | timestamp with time zone | yes |  |  | Timestamp when gameplay officially started |
| `ended_at` | timestamp with time zone | yes |  |  | Timestamp when the game session ended |
| `current_position` | integer | yes |  |  | Current question index or board/shift position during the session |
| `question_started_at` | timestamp with time zone | yes |  |  | Timestamp when the active question was opened |

### `players`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `player_id` | integer | no | auto number | PK | Unique identifier for a player inside a specific game session |
| `session_id` | integer | no |  | FK REFERENCES game_sessions(session_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (players_session_id_user_id_unique); UNIQUE (uq_player_nickname) | Game session the player joined; removed if the session is deleted |
| `user_id` | integer | no |  | FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE CASCADE; UNIQUE (players_session_id_user_id_unique) | Authenticated user account participating in the session |
| `nickname` | character varying(24) | no |  | UNIQUE (uq_player_nickname) | Display name used by the player during the session |
| `score` | integer | no | `0` | CHECK (players_score_non_negative_check) | Cumulative score earned by the player in the session |
| `joined_at` | timestamp with time zone | no | `now()` |  | Timestamp when the player joined the session |
| `finished_at` | timestamp with time zone | yes |  |  | Timestamp when the player completed or exited the session |

### `question_sets`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `set_id` | integer | no | auto number | PK | Unique identifier for each question set |
| `host_id` | integer | no |  | FK REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | User or host who created the question set; deletion is blocked if referenced |
| `title` | character varying(100) | no |  |  | Title of the question set |
| `description` | text | yes |  |  | Optional summary of the question set's topic or rules |
| `created_at` | timestamp with time zone | no | `now()` |  | Timestamp when the question set was created |
| `subject` | character varying(60) | yes |  |  | Optional subject or library category tag for the set |
| `is_public` | boolean | no | `false` |  | Indicates whether other hosts or users can view or use the set |

### `questions`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `question_id` | integer | no | auto number | PK | Unique identifier for each trivia or challenge question |
| `set_id` | integer | no |  | FK REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE CASCADE | Parent question set; deleted if the question set is removed |
| `question_text` | text | no |  |  | Prompt or question text presented to players |
| `time_limit_seconds` | integer | no | `15` | CHECK (questions_time_limit_positive_check) | Time limit in seconds allowed to answer the question |
| `correct_choice_id` | integer | yes |  |  | Identifier of the correct choice for this question |
| `created_at` | timestamp with time zone | no | `now()` |  | Timestamp when the question was created |

### `users`

| Column | Type | Null | Default | Keys and rules | Description |
|---|---|---|---|---|---|
| `user_id` | integer | no | auto number | PK | Unique identifier for each registered user account |
| `school_id` | character varying(30) | no |  | UNIQUE (users_school_id_key) | Unique student, faculty, or staff school ID |
| `username` | character varying(50) | no |  | UNIQUE (users_username_key) | Unique login username for the account |
| `password_hash` | character varying(60) | yes |  |  | Hashed password string; nullable when an account uses external/passwordless auth |
| `role` | character varying(10) | no | `'PLAYER'` | CHECK (users_role_check) | Authorization role assigned to the user (such as `PLAYER`, `HOST`, or `ADMIN`) |
| `created_at` | timestamp with time zone | no | `now()` |  | Timestamp when the user account was created |
| `full_name` | character varying(255) | yes |  |  | Full name of the user |
| `email` | character varying(255) | yes |  | UNIQUE (users_email_unique) | Unique email address associated with the user account |

