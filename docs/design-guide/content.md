# Content guide

SECOND GUESS speaks like a knowledgeable opponent during play and a clear design reviewer afterward. Use short, direct language for actions. Save longer explanations for the result screen.

| Purpose | Pattern |
| --- | --- |
| Invite play | “Think you're a good designer?” followed by **Prove it** |
| Change or repeat a run | **Change category**, **Retry** |
| Explain a locked category | “Finish a run to unlock” |
| Communicate a timeout | “Time’s up.” and “No answer · time ran out” |
| Teach the principle | Show the prompt, then **You said**, **Answer**, and a brief explanation |
| Celebrate a record | **First record** or **New record**. Show the increase when a previous best exists |
| Show presence | **1 player live** or **0 players live**. Use the measured count across categories |

## Write and review a question

1. Pick one design decision or perceptual effect. Give enough context to make the correct answer defensible. Where the right choice depends on a goal, state that goal in the prompt.
2. Write short, plausible options with comparable detail. For A/B comparisons, label the samples consistently with the options. Give diagrams meaningful labels when they contribute to understanding the question.
3. Write a concise explanation of the principle and how it applies. Use the result screen to explain why a common alternative is less suitable.
4. Assign difficulty from 1 to 4. Keep difficulty about the reasoning involved. Check the question in context on mobile and desktop, including with reduced motion for animation exercises.
5. Append the row to its category in the [question bank](../../src/data/questions.ts). The row format is difficulty, trick type, prompt, pipe-separated choices with the correct choice first, explanation, optional visual key, and optional hint. An empty choice string falls back to `False|True` with **False** as the correct answer. For a true statement, specify `True|False` explicitly.
6. Verify the rendered options in play. The game shuffles answer positions. Check that the correct answer, submitted answer, and referenced visuals still match in the review. Add any new visual to the [visual renderer](../../src/features/game/QuestionVisual.tsx).

For UI labels, prefer the action itself over promotional language. Use text and icons together for feedback, and keep jokes out of instructions the player needs while the clock is running.

[Design guide](README.md) · [Design index](../../DESIGN.md)
