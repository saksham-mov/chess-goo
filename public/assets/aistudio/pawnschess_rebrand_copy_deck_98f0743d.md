# pawnschess — ThePawnStars Edition
## Complete app copy deck

**Brand:** `pawnschess`  
**Byline:** `by ThePawnStars`  
**Voice:** cheeky, warmly competitive, a little cheesy, and always easy to understand.

### The voice in one sentence
Chess is serious enough; the copy doesn't have to be. Make the player feel welcome, let the pawns have their moment, and never let a joke obscure what a control does.

### Copy rules
- **Punchlines around the product, clarity inside the controls.** Keep action labels such as `Join Room`, `Accept`, and `Sign Out` obvious.
- **Friendly, never mean.** Tease the occasional blunder, not the person who made it.
- **Use chess puns as seasoning.** A pun in a heading or empty state is fun; a pun on every button gets old fast.
- **Keep technical terms accurate.** Retain chess notation, Elo, FEN, PGN, Stockfish, and move classifications where players need them.
- **Keep dynamic tokens and IDs unchanged.** Values such as `{rating}`, `{code}`, `{tier.name}`, and `{bestSan}` are placeholders and should remain exactly as written.

---

## 1. Brand, SEO & app metadata

| Element | Recommended copy |
|---|---|
| App name (`<title>`, `og:title`, `metadata.json`) | `pawnschess — by ThePawnStars` |
| Wordmark (`BrandMark`) | `pawnschess` — keep `pawns` in the existing brand colour and `chess` in orange. Where a byline fits, use `by ThePawnStars`. |
| SEO & meta description | `Big moves, friendly rivalries, and delightfully questionable gambits. Play chess with friends, take on bots, learn with Coach, and review every move with Stockfish on pawnschess by ThePawnStars.` |
| Short tagline | `Make moves. Make mates. Make questionable decisions.` |
| Share-card tagline | `Your next great move is one pawn away.` |

## 2. Landing, login & sign-up

**File:** `src/components/OnboardingFlow.tsx`

### Header

| Element | Recommended copy |
|---|---|
| Theme toggle — dark theme active | `Switch to light theme` |
| Theme toggle — light theme active | `Switch to dark theme` |
| Top-right secondary button | `Log In` |
| Top-right primary button | `Sign Up` |

### Hero & auth card

| Element | Recommended copy |
|---|---|
| Main headline | `Your friends. Your rivals. Your next questionable move.` |
| Subheadline | `Play your people, challenge some seriously committed bots, or let Coach help you stop hanging pieces. All the chess, none of the boring.` |
| Avatar picker label | `Choose your chess alter ego` |
| Avatar picker live name | Show the selected avatar name, e.g. `Big Brain Energy`. |
| Card left button | `Log In`; busy state: `Getting you back to the board...` |
| Card right button | `Sign Up`; busy state: `Setting up your side of the board...` |
| Guest link | `Just browsing? Play as a guest →` |
| Fallback auth error | `Google sign-in didn't stick. No worries—give it another go.` |

### Footer

| Element | Recommended copy |
|---|---|
| Footer left | `pawnschess · by ThePawnStars` |
| Footer right | `Built for good games, friendly rivalries & the occasional blunder.` |

## 3. Preset chess avatars

**File:** `src/chess/avatars.tsx`

Keep the existing avatar IDs and artwork. These are display names only.

| Avatar ID | Recommended display label | Recommended `aria-label` |
|---|---|---|
| `preset:crown` | `Crown Enthusiast` | `Choose Crown Enthusiast avatar` |
| `preset:swords` | `Fork Artist` | `Choose Fork Artist avatar` |
| `preset:bolt` | `Blitz Gremlin` | `Choose Blitz Gremlin avatar` |
| `preset:shield` | `Castle Keeper` | `Choose Castle Keeper avatar` |
| `preset:flame` | `Gambit Goblin` | `Choose Gambit Goblin avatar` |
| `preset:target` | `Endgame Eagle Eye` | `Choose Endgame Eagle Eye avatar` |
| `preset:trophy` | `Clubhouse Legend` | `Choose Clubhouse Legend avatar` |
| `preset:sparkles` | `Big Brain Energy` | `Choose Big Brain Energy avatar` |

## 4. Theme toggle

**File:** `src/components/ThemeToggleButton.tsx`

| State | Button text | Tooltip / `aria-label` |
|---|---|---|
| Dark mode active | `Light` | `Switch to light theme` |
| Light mode active | `Dark` | `Switch to dark theme` |

Optional theme names for places where the full theme name is shown:

| Theme | Display name |
|---|---|
| Dark | `Obsidian After Hours` |
| Light | `Chess, Not Checkers` |

## 5. Profile dashboard

**File:** `src/components/ProfileDashboard.tsx` (plus `experienceLabel` in `src/components/BrandMark.tsx`)

### Top navigation

| Element | Recommended copy |
|---|---|
| Nav link 1 | `Play Coach` |
| Nav link 2 | `Challenge a Bot` |
| Nav link 3 | `Friends` |
| Nav link 4 | `Custom Match` |
| Nav link 5 | `Analysis Lab` |
| Auth CTA — signed out | `Connect Google` |
| Auth button — signed in | `Sign Out` |

### Player card & stats

| Element | Recommended copy |
|---|---|
| Fallback guest username | `Guest` / `Player` |
| Rating suffix | `{rating} Elo` |
| Experience labels | `Fresh off the Opening` · `Weekend Blitzer` · `Club-Level Schemer` · `Endgame Enthusiast` |
| Default style / pace tags | `Sharp 1. e4` · `Blitz 3+2` (retain the existing time-control value and logic) |
| Avatar button | `Change Avatar`; tooltip: `Pick a new chess alter ego` |
| Avatar drawer heading | `Choose Your Chess Face` |
| Name edit controls | `Edit Name` / `Save` / `Cancel` |
| Stat labels | `Games` · `Wins` · `Losses` · `Draws` |

### Quick-launch tiles

| Tile | Title | Subtitle |
|---|---|---|
| Primary orange tile | `Play with Coach` | `Live feedback. Fewer “oh no” moments.` |
| Friends tile | `Play a Friend` | `Send a link. Settle the score.` |
| Custom tile | `Custom Match` | `Pick your side, clock & starting position.` |
| Analysis mini-tile | `Analysis Lab` | `Stockfish has thoughts.` |
| Local mini-tile | `Pass & Play` | `Two players. One screen. No excuses.` |

### Play with Coach section

| Element | Recommended copy |
|---|---|
| Section heading | `Meet Your Pawn Whisperer` |
| Section subtitle | `Play a game and get live move ratings, friendly tips, and the occasional “we should talk about that move.”` |
| Section link | `Set Up Your Coach →` |
| Card CTA template | `Play with {tier.name} Coach →` |

### Challenge master bots section

| Element | Recommended copy |
|---|---|
| Section heading | `Meet Your Opponents` |
| Section subtitle | `From “still learning the horsey moves” to “does this bot ever sleep?”, pick a personality or tune Stockfish yourself.` |
| Bot card CTA | `Challenge {bot.name} →` |
| Custom bot card title | `Build Your Own Bot` |
| Custom bot sliders | `Skill Level` (`{customSkill}/20`) · `Search Depth` (`d{customDepth}`) |
| Custom bot button | `Challenge Custom Bot ({customElo})` |

### Friend rooms & recent games

| Element | Recommended copy |
|---|---|
| Friend rooms heading | `The Hangout` |
| Friend rooms action | `Create or Join →` |
| Signed-out prompt | `Connect Google to host invite-only rooms, sync clocks, and keep your games together.` + `Sign in with Google` |
| Empty rooms state | `No one's made a move yet. Create a room and send your friends an invitation to the pawn-derful chaos.` |
| Room row format | `vs {opp}` · `{code} · {status} · {moveCount} moves` · `Open Room` |
| Recent games heading | `Recent Rumbles`; helper: `Pick a game to review` |
| Empty history state | `No games in the history books yet. Finish a match with Coach, a bot, or a friend and your recap will show up here.` |
| History row format | `{RESULT} vs {opponentName}` · `{resultReason} · {moveCount} plies` · `Review` |

## 6. Coach tiers & bot profiles

**File:** `src/chess/types.ts` (and custom generator in `src/chess/engine.ts`)

### Coach tiers (`COACH_TIERS`)

Keep the tier names and Elo values stable so existing logic and expectations are not changed.

| Tier | Elo | Recommended subtitle | Recommended guidance note |
|---|---:|---|---|
| `Beginner` | `650` | `Getting the pieces acquainted` | `We'll keep an eye on hanging pieces, basic checkmates, and the fundamentals. One move at a time—you've got this.` |
| `Intermediate` | `1150` | `Tactics are starting to click` | `Time to spot forks, pins, central control, and those sneaky tactical opportunities.` |
| `Advanced` | `1600` | `Club-player territory` | `Expect sharper plans, timely pawn breaks, and endgames that reward a little patience.` |
| `Master` | `2150` | `No more training wheels` | `High-precision sparring, with close attention to inaccuracies, missed chances, and blunders.` |

### Personality bots (`BOT_PROFILES`)

| Bot | Elo | Recommended title | Recommended style note |
|---|---:|---|---|
| `Jimmy` | `700` | `Pawn Star Rookie` | `Plays with confidence, experiments a lot, and occasionally forgets what the pieces do. A relaxed game, promise.` |
| `Elena` | `1250` | `Club Tactician` | `Likes forks, pins, and making the centre feel like a very busy place.` |
| `Speedy Naka` | `2150` | `GM Blitz Energy` | `Quick ideas, tricky sidelines, and relentless blitz pressure. Blink and the position has changed.` |
| `Magnus` | `2820` | `Grandmaster Mode` | `Calm, precise, and annoyingly good at squeezing every last drop out of an endgame.` |
| `Stockfish ({rating})` *(custom)* | `450–2950` | `Your Custom Opponent · Lvl {skill}` | `Set the engine to Skill {skill}/20 and depth {depth}. You choose the chaos level.` |

## 7. Time controls

**File:** `src/chess/types.ts`

Keep the actual time values and categories unchanged; use the short labels below.

| Label | Category | Optional helper text |
|---|---|---|
| `1 min` | `Bullet` | `Blink-and-you-miss-it chess.` |
| `3 min` | `Blitz` | `Fast moves. Faster decisions.` |
| `3 min + 2 sec` | `Blitz` | `Three minutes, plus a little breathing room.` |
| `5 min` | `Blitz` | `A quick classic.` |
| `10 min` | `Rapid` | `Enough time to have a plan. Maybe.` |
| `15 min + 10 sec` | `Rapid` | `A thoughtful game with a bit of extra time.` |
| `No Clock` | `Untimed` | `No rush. Let the big-brain moves happen.` |

## 8. Game workspace: navigation, player bars & board

**Files:** `src/App.tsx`, `src/components/PlayerBar.tsx`, `src/components/ChessBoard.tsx`, `src/components/EvalBar.tsx`

### Navigation rail

| Item | Desktop label | Mobile label |
|---|---|---|
| AI mode | `Bots & AI` | `Bots` |
| Coach mode | `Play Coach` | `Coach` |
| Friend mode | `Friends` | `Friends` |
| Analysis mode | `Analysis Lab` | `Analysis` |
| Local mode | `Pass & Play` | `Local` |
| Custom button | `Custom Match` | Icon only; retain an accessible label of `Custom Match` |
| Flip board | `Flip Board` | Icon with accessible label `Flip board` |
| Audio | `Mute Sound` / `Unmute Sound` | Icon with matching accessible label |
| Board theme | `Board Theme` | Icon with accessible label `Change board theme` |
| Appearance | `Light` / `Dark` | Icon with accessible label `Change colour theme` |
| Auth | `Sign In` / `Sign Out` | Icon with matching accessible label |
| Dashboard | `Dashboard` | Icon with accessible label `Dashboard` |

### Board themes (`BOARD_THEMES`)

| ID | Recommended display name |
|---|---|
| `obsidian` | `Obsidian & Ivory` |
| `ember` | `Ember & Charcoal` |
| `slate` | `Carbon Slate` |

### Player bar & board labels

| Element | Recommended copy |
|---|---|
| Turn status | `Thinking...` / `Your move` |
| Untimed tag | `White` / `Black` |
| Opponent names | `Coach {tier.name}` · `Waiting for White` · `Waiting for Black` · `Player 1 (White)` · `Player 2 (Black)` |
| Promotion modal | `Promote your pawn` · helper: `Choose its new piece.` · `Cancel` |
| Eval bar `aria-label` | `Engine evaluation {display}` |

## 9. Right sidebar & live Coach controls

**File:** `src/components/SidebarPanel.tsx`

### Mode headers & prompts

| Mode / element | Recommended copy |
|---|---|
| Bots & AI header | `Bot Opponent` · `{rating} Elo` · `Custom` (`Skill {n}/20`) · `Play White` / `Play Black` |
| Coach header | `Coach · {tier.name}` · `{rating} Elo` · `Coach is thinking about that move...` |
| Coach first-move prompt | `{guidanceNote} Make your move and I'll give you instant feedback. No judgement. Mostly.` |
| Coach hint action | `Give Me a Hint` |
| Takeback action | `Undo That Move` |
| Friend match header | `Friend Match Code` |
| Copy invite action | `Copy Invite Link` / `Link Copied!` |
| Waiting for friend | `Room ready! Share the code {code} and your opponent can join the fun.` |
| Friend draw offer | `Your opponent offers a draw. Call it a day?` · `Accept Draw` · `Decline` |
| No active friend room | `Create a room or join a friend's game to get the match started.` · `Open Lobby` |
| Pass & Play header | `Pass & Play` · `Local two-player showdown` |
| Analysis board header | `Analysis Lab` · `Explore positions. Test ideas. Blame the engine.` |
| Analysis import controls | `Load FEN / PGN` · placeholder: `Paste FEN or PGN notation here...` · `Cancel` · `Load Position` |

### Stockfish engine panel

| Element | Recommended copy |
|---|---|
| Title | `Stockfish Engine` · `d{depth}` · `calculating...` |
| Arrow control | `Show Best-Move Arrow` / `Hide Best-Move Arrow` |
| Analysis control | `Start Analysis` / `Analysis On` |
| Loading line | `Stockfish is crunching the position...` |
| Friend fair-play notice | `Engine analysis is off during live friend matches.` · `Fair Play First` |

### Move history & preview navigation

| Element | Recommended copy |
|---|---|
| Empty move list | `The board is yours. Make the first move.` |
| Live preview banner | `Viewing move {viewPly}/{moves.length} — the live game is unchanged.` · `Back to Live Game` |
| Start position tooltip | `Back to the starting position` |
| Previous move tooltip | `Previous move (ArrowLeft)` |
| Next move tooltip | `Next move (ArrowRight)` |
| Latest move tooltip | `Jump to the latest move` |
| Copy buttons | `Copy PGN` / `Copy FEN`; after copying: `Copied!` |

### Bottom match action bar

| State | Recommended copy |
|---|---|
| Friend match active | `Offer Draw` / `Draw Offered` · `Resign` |
| Active non-friend game | `New Game` · `Resign` |
| Completed game | `New Game` · `Full Analysis` |
| Analysis mode | `New Game` · `Play a Friend` |

## 10. Move classifications, Coach feedback & post-game review

**Files:** `src/chess/review.ts`, `src/components/GameReviewPanel.tsx`, `src/components/GameOverModal.tsx`

### Move classifications (`CLASSIFICATION_META`)

Keep the established classification names and symbols. The feedback can be playful, but it must still explain the chess consequence accurately.

| Classification | Symbol | Label | Recommended Coach note template (`generateCoachFeedback`) |
|---|---|---|---|
| `brilliant` | `!!` | `Brilliant` | `{san} is brilliant! A bold sacrifice that gives your position some serious main-character energy.` |
| `great` | `!` | `Great` | `{san} is a great move! You spotted an important turning point. The board approves.` |
| `best` | `★` | `Best` | `{san} is the engine's best move. Maximum control, minimum drama.` |
| `excellent` | `✓` | `Excellent` | `{san} is excellent—almost exactly what Stockfish had in mind. Great minds think alike.` |
| `good` | `•` | `Good` | `{san} is a good, solid move that keeps your position in the game.` / `{san} is a steady move. Best was {bestSan}, but this keeps things playable.` |
| `inaccuracy` | `?!` | `Inaccuracy` | `{san} is an inaccuracy. A little tension slipped away. Best was {bestSan}—worth a look next time.` |
| `mistake` | `?` | `Mistake` | `{san} is a mistake. It gives up some ground or misses a cleaner continuation. Best was {bestSan}. We've all been there.` |
| `blunder` | `??` | `Blunder` | `{san} is a blunder. It drops important material or allows a decisive tactic. Best was {bestSan}. Deep breath; onward.` |

### Game review panel (`GameReviewPanel.tsx`)

| Element | Recommended copy |
|---|---|
| Header | `Game Replay & Review` + progress `{done}/{total}` |
| Action button | `Review This Game` / `Review Again` |
| Accuracy cards | `White Accuracy` (`%`) · `Black Accuracy` (`%`) |
| Eval chart `aria-label` | `Evaluation advantage chart` |
| Move card header | `{san} is {label}` · `Best move: {bestSan}` |
| Key moment jump | `Next Key Moment →` |

### Game over modal (`GameOverModal.tsx`)

| Element | Recommended copy |
|---|---|
| Result headline | `It's a Draw!` / `{whiteName} Wins!` / `{blackName} Wins!` |
| Default reason fallback | `Game complete` |
| Termination reasons | `Checkmate` · `Stalemate` · `Threefold repetition` · `Insufficient material` · `50-move rule` · `Time expired` · `Resignation` · `Draw by agreement` |
| Summary stats | `Moves Played` · `Game Mode` (`Play Coach` / `Stockfish AI` / `Friend Match` / `Pass & Play`) · `White Accuracy` · `Black Accuracy` |
| Primary CTA — while analyzing | `Reviewing the game...` |
| Primary CTA — review ready | `Open Game Review` |
| Primary CTA — review not run | `Review Game with Stockfish` |
| Secondary CTAs | `Play Again` · `Open Analysis Lab` |

## 11. Setup & lobby modals

### Coach setup modal

**File:** `src/components/CoachSetupModal.tsx`

| Element | Recommended copy |
|---|---|
| Modal title | `Set Up Your Coach` |
| Modal subtitle | `Live move feedback, helpful hints, takebacks, and those all-important “aha!” moments.` |
| Step labels | `Choose Your Level` · `Choose Your Side` (`White` / `Random` / `Black`) · `Pick a Time Control` |
| Footer buttons | `Cancel` · `Start Coaching` |

### Custom challenge modal

**File:** `src/components/CustomChallengeModal.tsx`

| Element | Recommended copy |
|---|---|
| Modal title | `Build Your Match` |
| Opponent tabs | `Challenge a Bot` · `Invite a Friend` |
| Bot controls | `Choose Your Bot` · `Custom Bot Settings` · `Skill` (`{n}/20`) · `Depth` (`d{n}`) |
| Match settings | `Choose Your Side` (`White` / `Random` / `Black`) · `Pick a Time Control` |
| Custom position field | `Custom Starting Position (optional)` · placeholder: `Leave blank for the classic starting position.` |
| Validation error | `That FEN doesn't look valid. Clear the field or check the notation and try again.` |
| Footer buttons | `Cancel` · `Create Invite Room` / `Creating Your Room...` / `Start Match` |

### Friend lobby modal

**File:** `src/components/FriendLobbyModal.tsx`

| Element | Recommended copy |
|---|---|
| Modal title | `The Friend Zone` |
| Signed-out gate heading | `Sign in to play friends online` |
| Signed-out gate body | `Connect your Google account to keep your rating, live match rooms, and game archive in sync across devices.` |
| Sign-in CTA | `Continue with Google`; busy: `Signing you in...` |
| Guest fallback prompt | `Not ready to sign in? No drama. You can still get a game going:` · `Play Stockfish AI` · `Pass & Play Locally` |
| Modal tabs | `Create / Join` · `Rooms ({count})` · `Game Archive` |
| Create room section | `Create an Invite Room` · `Create Friend Room` (busy: `Setting up the room...`) · `Send this code to your opponent` · `Copy Invite Link` / `Link Copied!` · `Enter Match` |
| Join room section | `Join with Invite Code` · placeholder: `PAWN-7K2M` · `Join Room` |
| Join validation error | `Enter a valid invite code, for example PAWN-7K2M.` |
| Join failure error | `We couldn't join that room. Check the code and try again.` |
| Empty rooms state | `No active or recent rooms. It's almost suspiciously quiet in here.` |
| Empty archive state | `Your game archive is waiting for its first classic. Games you finish while signed in will appear here.` |
| Fallback opponent label | `Waiting for your friend` |

## 12. Engine & utility error messages

**File:** `src/chess/engine.ts`

Errors should be friendly, but precise enough to help the player fix the problem.

| Condition | Recommended copy |
|---|---|
| Empty FEN / PGN input | `Paste a FEN position or PGN game first.` |
| Invalid FEN / PGN input | `That notation doesn't look valid. Check it and try again.` |
| Empty / blank username fallback | `Player` |

---

## Suggested brand moments (optional additions)

These are optional extras, not replacements for existing functional copy.

| Placement | Suggested copy |
|---|---|
| Small dashboard eyebrow | `A little strategy. A lot of personality.` |
| Loading screen | `Waking up the knights...` |
| General empty state | `Nothing on this square yet.` |
| Successful room creation toast | `Room created. Let the friendly rivalry begin!` |
| Successful invite copy toast | `Invite copied. Go find your opponent.` |
| Successful save toast | `Saved. That's one less thing to think about.` |
| No network / connection issue | `The connection took a little detour. Check your internet and try again.` |
| App footer / About line | `A tiny chess corner from ThePawnStars. Big respect for the 64 squares.` |

## Implementation notes

1. Treat this document as the proposed source of truth for visible copy. Before shipping, search the codebase for the original strings so no old wording is left behind in tooltips, toasts, accessibility labels, loading states, or mobile layouts.
2. Keep all dynamic placeholders, enum values, classifications, time-control values, and IDs exactly as required by the app logic. The text around them can change; the underlying values should not change as part of a copy pass.
3. Check button widths and mobile layouts after replacing labels. A few new labels are longer than the originals; use shorter variants where space is tight.
4. Keep technical notation and the meaning of chess feedback intact. In particular, never let a joke change what a move classification, engine evaluation, draw offer, or game termination reason means.
5. The app can grow beyond the original friend group. The humour is intentionally welcoming and understandable to new players, not built around private in-jokes.
