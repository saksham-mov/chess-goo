# pawnschess — by ThePawnStars | Complete App Copywriting & Text Guide

This document lists **every visible text string, label, button, heading, subtitle, placeholder, coach template, bot bio, avatar name, and error message** currently live in **pawnschess — by ThePawnStars**.

---

## 1. Brand, SEO & App Metadata

| Key / Element | Current Copy | Purpose | File |
|---|---|---|---|
| App Name (`<title>`, `og:title`) | `pawnschess — by ThePawnStars` | Browser tab title & social share title | `index.html` |
| Registry Name (`metadata.json`) | `pawnschess` | Applet registry name | `metadata.json` |
| Wordmark (`BrandMark`) | `pawnschess` + `by ThePawnStars` | Primary top-bar & sidebar logo (`pawns` + orange `chess`) | `src/components/BrandMark.tsx` |
| SEO & Meta Description | `Big moves, friendly rivalries, and delightfully questionable gambits. Play chess with friends, take on bots, learn with Coach, and review every move with Stockfish on pawnschess by ThePawnStars.` | Search engine snippet and social link preview | `index.html`, `metadata.json` |

---

## 2. Landing / Login & Sign Up Screen

File: `src/components/OnboardingFlow.tsx`

### Header
| Element | Current Copy | Purpose |
|---|---|---|
| Theme Toggle (Compact tooltip / `aria-label`) | `Switch to light theme` / `Switch to dark theme` | Accessibility label & hover tooltip for Light/Dark toggle |
| Top Right Secondary Button | `Log In` | Opens Google sign-in flow |
| Top Right Primary CTA | `Sign Up` | Opens Google sign-in / registration flow |

### Hero & Auth Card
| Element | Current Copy | Purpose |
|---|---|---|
| Main Headline (`<h1>`) | `Your friends. Your rivals. Your next questionable move.` | Primary landing headline |
| Subheadline | `Play your people, challenge some seriously committed bots, or let Coach help you stop hanging pieces. All the chess, none of the boring.` | Summarizes core game modes and Coach |
| Avatar Picker Label | `Choose your chess alter ego` | Prompts player to pick an avatar before continuing |
| Avatar Picker Live Name | *Selected avatar name (e.g. `Crown Enthusiast`)* | Displays currently selected preset avatar title |
| Card Left Button | `Log In` (busy: `Getting you back to the board...`) | Main sign-in button |
| Card Right Button | `Sign Up` (busy: `Setting up your side of the board...`) | Main sign-up button |
| Guest Link | `Just browsing? Play as a guest →` | Skips login and enters Dashboard as Guest |
| Fallback Auth Error | `Google sign-in didn't stick. No worries—give it another go.` | Shown when popup login fails or is closed |

### Footer
| Element | Current Copy | Purpose |
|---|---|---|
| Footer Left | `pawnschess · by ThePawnStars` | Brand signature |
| Footer Right | `Built for good games, friendly rivalries & the occasional blunder.` | Tagline summarizing core capabilities |

---

## 3. Preset Chess Avatars

File: `src/chess/avatars.tsx`

| Avatar ID | Current Display Label | `aria-label` Template | Purpose |
|---|---|---|---|
| `preset:crown` | `Crown Enthusiast` | `Choose Crown Enthusiast avatar` | Crown orange badge |
| `preset:swords` | `Fork Artist` | `Choose Fork Artist avatar` | Crossed swords dark badge |
| `preset:bolt` | `Blitz Gremlin` | `Choose Blitz Gremlin avatar` | Lightning bolt orange badge |
| `preset:shield` | `Castle Keeper` | `Choose Castle Keeper avatar` | Shield charcoal badge |
| `preset:flame` | `Gambit Goblin` | `Choose Gambit Goblin avatar` | Flame deep-orange badge |
| `preset:target` | `Endgame Eagle Eye` | `Choose Endgame Eagle Eye avatar` | Target slate badge |
| `preset:trophy` | `Clubhouse Legend` | `Choose Clubhouse Legend avatar` | Trophy amber badge |
| `preset:sparkles` | `Big Brain Energy` | `Choose Big Brain Energy avatar` | Sparkles cyan badge |

---

## 4. Theme Toggle Control

File: `src/components/ThemeToggleButton.tsx`

| State | Button Text | Tooltip / `aria-label` | Purpose |
|---|---|---|---|
| Dark Mode Active | `Light` | `Switch to light theme` | Switches app from dark to light theme |
| Light Mode Active | `Dark` | `Switch to dark theme` | Switches app from light to dark theme |

---

## 5. Profile Dashboard

File: `src/components/ProfileDashboard.tsx` (plus `experienceLabel` in `src/components/BrandMark.tsx`)

### Top Navigation Bar
| Element | Current Copy | Purpose |
|---|---|---|
| Nav Link 1 | `Play Coach` | Opens Coach difficulty setup modal |
| Nav Link 2 | `Challenge a Bot` | Launches quick match vs Elena (1250 Elo) |
| Nav Link 3 | `Friends` | Opens online Friend Lobby modal |
| Nav Link 4 | `Custom Match` | Opens Custom Match modal |
| Nav Link 5 | `Analysis Lab` | Opens Stockfish Analysis Lab |
| Auth CTA (Signed out) | `Connect Google` | Starts Google account connection |
| Auth Button (Signed in) | `Sign Out` | Logs user out to landing screen |

### Player Card & Stats
| Element | Current Copy | Purpose |
|---|---|---|
| Fallback Guest Username | `Guest` / `Player` | Default display name if not signed in |
| Rating Suffix | `{rating} Elo` | Numeric player rating badge |
| Experience Labels (`BrandMark.tsx`) | `Fresh off the Opening` · `Weekend Blitzer` · `Club-Level Schemer` · `Endgame Enthusiast` | Subtitle tag for player skill level |
| Default Style / Pace Tags | `Sharp 1. e4` · `Blitz 3+2` | Subtitle profile tags |
| Avatar Button | `Change Avatar` (tooltip: `Pick a new chess alter ego`) | Toggles inline avatar picker drawer |
| Avatar Drawer Heading | `Choose Your Chess Face` | Drawer title for switching preset avatars |
| Name Edit Controls | `Edit Name` / `Save` / `Cancel` | Inline username editor |
| Stat Labels | `Games` · `Wins` · `Losses` · `Draws` | 4-column record summary |

### Quick-Launch Mode Tiles
| Tile | Title | Subtitle | Purpose |
|---|---|---|---|
| Primary Orange Tile | `Play with Coach` | `Live feedback. Fewer “oh no” moments.` | Opens Play with Coach setup |
| Friends Tile | `Play a Friend` | `Send a link. Settle the score.` | Opens real-time friend match lobby |
| Custom Tile | `Custom Match` | `Pick your side, clock & starting position.` | Opens custom bot/friend match builder |
| Analysis Mini-Tile | `Analysis Lab` | `Stockfish has thoughts.` | Opens free analysis workspace |
| Local Mini-Tile | `Pass & Play` | `Two players. One screen. No excuses.` | Opens 2-player same-screen board |

### Play With Coach Section
| Element | Current Copy | Purpose |
|---|---|---|
| Section Heading | `Meet Your Pawn Whisperer` | Introduces the 4 Coach tiers |
| Section Subtitle | `Play a game and get live move ratings, spoken comments, and the occasional “we should talk about that move.”` | Explains what Play Coach does |
| Section Link | `Set Up Your Coach →` | Opens Coach modal for side & clock customization |
| Card CTA Template | `Play with {tier.name} Coach →` | Quick-launches selected Coach tier |

### Challenge Master Bots Section
| Element | Current Copy | Purpose |
|---|---|---|
| Section Heading | `Meet Your Opponents` | Introduces built-in AI personalities + slider |
| Section Subtitle | `From “still learning the horsey moves” to “does this bot ever sleep?”, pick a personality or tune Stockfish yourself.` | Explains bot selection |
| Bot Card CTA | `Challenge {bot.name} →` | Launches match against that bot |
| Custom Bot Card Title | `Build Your Own Bot` | Adjustable Stockfish opponent card |
| Custom Bot Sliders | `Skill Level` (`{customSkill}/20`) · `Search Depth` (`d{customDepth}`) | Controls engine strength and depth |
| Custom Bot Button | `Challenge Custom Bot ({customElo})` | Starts match at chosen Elo slider |

### Friend Rooms & Recent Games Panels
| Element | Current Copy | Purpose |
|---|---|---|
| Panel 1 Heading | `The Hangout` | Lists user's online matches |
| Panel 1 Action | `Create or Join →` | Opens Friend Lobby modal |
| Signed-Out Prompt | `Connect Google to host invite-only rooms, sync clocks, and keep your games together.` + `Sign in with Google` | Prompts sign-in to play friends online |
| Empty Rooms State | `No one's made a move yet. Create a room and send your friends an invitation to the pawn-derful chaos.` | Shown when user has 0 active rooms |
| Room Row Format | `vs {opp}` · `{code} · {status} · {moveCount} moves` · `Open Room` | Active/past friend match summary |
| Panel 2 Heading | `Recent Rumbles` + helper `Pick a game to review` | Lists completed matches |
| Empty History State | `No games in the history books yet. Finish a match with Coach, a bot, or a friend and your recap will show up here.` | Encourages finishing a match |
| History Row Format | `{RESULT} vs {opponentName}` · `{resultReason} · {moveCount} plies` · `Review` | Loads saved game into Analysis/Review |

---

## 6. Play Coach Tiers & Bot Profiles

File: `src/chess/types.ts` (and custom generator in `src/chess/engine.ts`)

### Coach Tiers (`COACH_TIERS`)
| Tier | Elo | Subtitle | Guidance Note |
|---|---|---|---|
| `Beginner` | `650` | `Getting the pieces acquainted` | `We'll keep an eye on hanging pieces, basic checkmates, and the fundamentals. One move at a time—you've got this.` |
| `Intermediate` | `1150` | `Tactics are starting to click` | `Time to spot forks, pins, central control, and those sneaky tactical opportunities.` |
| `Advanced` | `1600` | `Club-player territory` | `Expect sharper plans, timely pawn breaks, and endgames that reward a little patience.` |
| `Master` | `2150` | `No more training wheels` | `High-precision sparring, with close attention to inaccuracies, missed chances, and blunders.` |

### Personality Bots (`BOT_PROFILES`)
| Bot | Elo | Title | Style Note |
|---|---|---|---|
| `Jimmy` | `700` | `Pawn Star Rookie` | `Plays with confidence, experiments a lot, and occasionally forgets what the pieces do. A relaxed game, promise.` |
| `Elena` | `1250` | `Club Tactician` | `Likes forks, pins, and making the centre feel like a very busy place.` |
| `Speedy Naka` | `2150` | `GM Blitz Energy` | `Quick ideas, tricky sidelines, and relentless blitz pressure. Blink and the position has changed.` |
| `Magnus` | `2820` | `Grandmaster Mode` | `Calm, precise, and annoyingly good at squeezing every last drop out of an endgame.` |
| `Stockfish ({rating})` *(Custom)* | `450–2950` | `Your Custom Opponent · Lvl {skill}` | `Set the engine to Skill {skill}/20 and depth {depth}. You choose the chaos level.` |

---

## 7. Time Controls

File: `src/chess/types.ts`

| Label | Category | Purpose |
|---|---|---|
| `1 min` | `Bullet` | 60s, no increment |
| `3 min` | `Blitz` | 3m, no increment |
| `3 min + 2 sec` | `Blitz` | 3m + 2s/move increment |
| `5 min` | `Blitz` | 5m, no increment |
| `10 min` | `Rapid` | 10m, no increment |
| `15 min + 10 sec` | `Rapid` | 15m + 10s/move increment |
| `No Clock` | `Untimed` | Casual / unclocked play |

---

## 8. Game Workspace (Left Rail, Player Bars, Board)

Files: `src/App.tsx`, `src/components/PlayerBar.tsx`, `src/components/ChessBoard.tsx`, `src/components/EvalBar.tsx`

### Navigation Rail (Desktop & Mobile)
| Item | Desktop Label | Mobile Label | Purpose |
|---|---|---|---|
| AI Mode | `Bots & AI` | `Bots` | Starts or configures Stockfish bot game |
| Coach Mode | `Play Coach` | `Coach` | Opens Play with Coach setup |
| Friend Mode | `Friends` | `Friends` | Opens online Friend Lobby |
| Analysis Mode | `Analysis Lab` | `Analysis` | Opens free analysis board |
| Local Mode | `Pass & Play` | `Local` | Starts 2-player local board |
| Custom Button | `Custom Match` | *(Icon: `Custom Match`)* | Opens Custom Match modal |
| Utilities | `Flip Board` · `Mute Sound`/`Unmute Sound` · `Change board theme` · `Light`/`Dark` · `Sign In`/`Sign Out` · `Dashboard` | *(Compact icons)* | Workspace controls |

### Board Themes (`BOARD_THEMES`)
| ID | Display Name | Purpose |
|---|---|---|
| `obsidian` | `Obsidian & Ivory` | Default dark-brown & warm ivory board |
| `ember` | `Ember & Charcoal` | High-contrast orange-brown & cream board |
| `slate` | `Carbon Slate` | Cool gray & silver board |

### Player Bar & Board Labels
| Element | Current Copy | Purpose |
|---|---|---|
| Turn Status | `Thinking...` / `Your move` | Indicates active clock/engine turn |
| Untimed Tag | `White` / `Black` | Side indicator when `No Clock` or `Analysis` |
| Opponent Names | `Coach {tier.name}` · `Waiting for White` · `Waiting for Black` · `Player 1 (White)` · `Player 2 (Black)` | Dynamic player/opponent labels |
| Promotion Modal | `Promote your pawn` · `Choose its new piece.` · `Cancel` | Shown when pawn reaches 8th rank |
| Eval Bar `aria-label` | `Engine evaluation {display}` | Screen-reader score announcement |

---

## 9. Right Sidebar Panel & Focused Play Coach UI

File: `src/components/SidebarPanel.tsx`

### Mode Headers
| Mode | Copy | Purpose |
|---|---|---|
| Bots & AI | `Bot Opponent` · `{rating} Elo` · `Custom` (`Skill {n}/20`) · `Play White` / `Play Black` | Selects opponent, color, and clock |
| Play Coach | `Coach {tier.name}` · `{rating}` · `Coach is checking that move...` | Focused Coach speech bubble + Voice & Eval Bar toggles |
| Play Coach Prompt | `{guidanceNote} Make your move for live badges, tips, and voice commentary.` | Initial prompt before move 1 |
| Play Coach Actions | `Give Me a Hint` · `Undo That Move` · `Show Best ({bestSan})` · `Speak coach comment` | Draws hint arrow, takes back move, replays audio voice |
| Friend Match | `Friend Match Code` · `Copy Invite Link` / `Link Copied!` · `Room ready! Share the code {code} and your opponent can join the fun.` | Room sharing & join status |
| Friend Draw Offer | `Your opponent offers a draw. Call it a day?` · `Accept Draw` · `Decline` | Interactive draw offer banner |
| Friend No Room | `Create a room or join a friend's game to get the match started.` · `Open Lobby` | Fallback CTA if no room active |
| Pass & Play | `Pass & Play` · `Local two-player showdown` | Local header + clock dropdown |
| Analysis Lab | `Analysis Lab` · `Explore positions. Test ideas. Blame the engine.` · `Load FEN / PGN` · placeholder `Paste FEN or PGN notation here...` · `Cancel` · `Load Position` | Position/PGN importer |

### Stockfish Engine Panel
*(Hidden during active Play Coach to keep the UI focused on Coaching & Playing; shown in Bots, Analysis Lab, Local, and post-game.)*
| Element | Current Copy | Purpose |
|---|---|---|
| Title | `Stockfish Engine` · `d{depth}` · `calculating...` | Engine header & search depth |
| Controls | `Show Best-Move Arrow` / `Hide Best-Move Arrow` · `Start Analysis` / `Analysis On` | Toggles hint arrow & live evaluation |
| Loading Line | `Stockfish is crunching the position...` | Shown before first line arrives |
| Friend Fair-Play Notice | `Engine analysis is off during live friend matches.` · `Fair Play First` | Prevents cheating during active friend games |

### Move History & Preview Navigation (Undo/Redo View)
| Element | Current Copy | Purpose |
|---|---|---|
| Empty Move List | `The board is yours. Make the first move.` | Shown before move 1 |
| Live Preview Banner | `Viewing move {viewPly}/{moves.length} — the live game is unchanged.` · `Back to Live Game` | Alerts player they are inspecting an older ply without altering the live game |
| Stepper Tooltips | `Back to the starting position` · `Previous move (ArrowLeft)` · `Next move (ArrowRight)` · `Jump to the latest move` | Non-destructive history navigation |
| Copy Buttons | `Copy PGN` / `Copy FEN` (after copy: `Copied!`) | Copies game notation or position |

### Bottom Match Action Bar
| Button | Current Copy | Purpose |
|---|---|---|
| Friend Active | `Offer Draw` / `Draw Offered` · `Resign` | In-game friend actions |
| Active Non-Friend | `New Game` · `Resign` | Reset or resign |
| Completed Game | `New Game` · `Full Analysis` | Starts fresh game or opens Analysis Lab |
| Analysis Mode | `New Game` · `Play a Friend` | Resets board or opens friend lobby |

---

## 10. Move Classifications, Coach Feedback & Post-Game Review

Files: `src/chess/review.ts`, `src/components/MoveSymbolBadge.tsx`, `src/components/GameReviewPanel.tsx`, `src/components/GameOverModal.tsx`

### Chess.com-Style Move Symbols (`CLASSIFICATION_META` + `MoveSymbolBadge`)
| Classification | Symbol / Icon | Label | Coach Note Template (`generateCoachFeedback`) |
|---|---|---|---|
| `brilliant` | `!!` | `Brilliant` | `{san} is brilliant! A bold sacrifice that gives your position serious main-character energy.` |
| `great` | `!` | `Great` | `{san} is a great move! ...` |
| `best` | `★` | `Best` | `{san} is the best move. ...` *(with move-aware context: castling, check, center push, capture)* |
| `excellent` | `✓` | `Excellent` | `{san} is excellent—...` |
| `good` | `👍` | `Good` | `{san} is a good, solid move that keeps your edge intact.` / `{san} is a steady move. Best was {bestSan}, though this keeps things very playable.` |
| `inaccuracy` | `?!` | `Inaccuracy` | `{san} is an inaccuracy. A little tension slipped away. Best was {bestSan}—worth a look next time.` |
| `mistake` | `?` | `Mistake` | `{san} is a mistake. ... Best was {bestSan}. We've all been there.` |
| `blunder` | `??` | `Blunder` | `{san} is a blunder. It drops material or opens a sharp tactic against you. Best was {bestSan}. Take a breath—you can undo or fight on.` |

### Game Review Panel (`GameReviewPanel.tsx`)
| Element | Current Copy | Purpose |
|---|---|---|
| Header | `Game Replay & Review` + progress `{done}/{total}` | Section title & progress counter |
| Action Button | `Review This Game` / `Review Again` | Triggers full-game Stockfish pass |
| Accuracy Cards | `White Accuracy` (`%`) · `Black Accuracy` (`%`) | Overall move precision scores |
| Eval Chart `aria-label` | `Evaluation advantage chart` | Advantage sparkline over plies |
| Move Card Header | `{san} is {label}` · `Best move: {bestSan}` | Selected move verdict & best-move button |
| Key Moment Jump | `Next Key Moment →` | Steps directly to next mistake/blunder/inaccuracy |

### Game Over Modal (`GameOverModal.tsx`)
| Element | Current Copy | Purpose |
|---|---|---|
| Result Headline | `It's a Draw!` / `{whiteName} Wins!` / `{blackName} Wins!` | Outcome banner |
| Default Reason Fallback | `Game complete` | Shown if no specific termination reason |
| Summary Stats | `Moves Played` · `Game Mode` (`Play Coach` / `Stockfish AI` / `Friend Match` / `Pass & Play`) · `White Accuracy` · `Black Accuracy` | Match metrics |
| Primary CTA | `Reviewing the game...` / `Open Game Review` / `Review Game with Stockfish` | Opens or runs Game Review |
| Secondary CTAs | `Play Again` · `Open Analysis Lab` | Rematch or free analysis |

---

## 11. Setup & Lobby Modals

### Coach Setup Modal (`src/components/CoachSetupModal.tsx`)
| Element | Current Copy | Purpose |
|---|---|---|
| Modal Title | `Set Up Your Coach` | Modal heading |
| Modal Subtitle | `Live move feedback, helpful hints, takebacks, and those all-important “aha!” moments.` | Explains Coach features |
| Step Labels | `Choose Your Level` · `Choose Your Side` (`White` / `Random` / `Black`) · `Pick a Time Control` | Configuration steps |
| Footer Buttons | `Cancel` · `Start Coaching` | Dismisses or begins session |

### Custom Challenge Modal (`src/components/CustomChallengeModal.tsx`)
| Element | Current Copy | Purpose |
|---|---|---|
| Modal Title | `Build Your Match` | Modal heading |
| Opponent Tabs | `Challenge a Bot` · `Invite a Friend` | Switches between AI and friend room creation |
| Bot Controls | `Choose Your Bot` · `Custom Bot Settings` · `Skill` (`{n}/20`) · `Depth` (`d{n}`) | Bot selection |
| Match Settings | `Choose Your Side` (`White` / `Random` / `Black`) · `Pick a Time Control` | Side & clock options |
| Custom Position Field | `Custom Starting Position (optional)` · placeholder `Leave blank for the classic starting position.` | Optional custom board setup |
| Validation Error | `That FEN doesn't look valid. Clear the field or check the notation and try again.` | Shown on malformed FEN |
| Footer Buttons | `Cancel` · `Create Invite Room` / `Creating Your Room...` / `Start Match` | Submits custom challenge |

### Friend Lobby Modal (`src/components/FriendLobbyModal.tsx`)
| Element | Current Copy | Purpose |
|---|---|---|
| Modal Title | `The Friend Zone` | Modal heading |
| Signed-Out Gate Heading | `Sign in to play friends online` | Explains login requirement |
| Signed-Out Gate Body | `Connect your Google account to keep your rating, live match rooms, and game archive in sync across devices.` | Explains cloud sync |
| Sign-In CTA | `Continue with Google` (busy: `Signing you in...`) | Google OAuth button |
| Guest Fallback Prompt | `Not ready to sign in? No drama. You can still get a game going:` · `Play Stockfish AI` · `Pass & Play Locally` | Offline alternatives |
| Modal Tabs | `Create / Join` · `Rooms ({count})` · `Game Archive` | Switches between room creation, active rooms, and history |
| Create Room Section | `Create an Invite Room` · `Create Friend Room` (busy: `Setting up the room...`) · `Send this code to your opponent` · `Copy Invite Link` / `Link Copied!` · `Enter Match` | Room creation & sharing |
| Join Room Section | `Join with Invite Code` · placeholder `PAWN-7K2M` · `Join Room` | Joins friend room by code |
| Join Errors | `Enter a valid invite code, for example PAWN-7K2M.` · `We couldn't join that room. Check the code and try again.` | Code validation errors |
| Empty States | `No active or recent rooms. It's almost suspiciously quiet in here.` · `Your game archive is waiting for its first classic. Games you finish while signed in will appear here.` | Empty list messages |
| Fallback Opponent Label | `Waiting for your friend` | Shown before second player joins |

---

## 12. Engine & Utility Error Messages

File: `src/chess/engine.ts`

| Condition | Current Copy | File |
|---|---|---|
| Empty FEN/PGN input | `Paste a FEN position or PGN game first.` | `src/chess/engine.ts` |
| Invalid FEN/PGN input | `That notation doesn't look valid. Check it and try again.` | `src/chess/engine.ts` |
| Empty/blank username | `Player` | `src/chess/engine.ts` |
