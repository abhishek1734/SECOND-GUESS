import type { CategoryId } from './categories'

export type Trick = 'Classic trap' | 'Stroop trap' | 'Spot the flaw' | 'Which is better?' | 'True or false' | 'Odd one out' | 'Perception test'
export type Visual = 'stroop' | 'gray' | 'arrows' | 'colorform' | 'contrast' | 'layout' | 'alignment' | 'targets' | 'memory' | 'uxform' | 'undo' | 'uiForm' | 'touch' | 'motion' | 'curves' | 'timing' | 'reduced' | 'stroopRed' | 'stroopGreen' | 'stroopPink' | 'stroopTeal' | 'stroopPurple'
export interface Question {
  id: string
  category: CategoryId
  type: Trick
  difficulty: 1 | 2 | 3 | 4
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
  trickNote: string
  fakeStatPercent: number
  visualComponent?: Visual
}
type Row = [Question['difficulty'], Trick, string, string, string, Visual?, string?]

const C = 'Classic trap', S = 'Stroop trap', F = 'Spot the flaw', B = 'Which is better?',
  T = 'True or false', O = 'Odd one out', P = 'Perception test'

function bank(category: CategoryId, rows: Row[]): Question[] {
  return rows.map(([difficulty, type, prompt, choices, explanation, visualComponent, hint], index) => ({
    id: `${category}-${index + 1}`,
    category, type, difficulty, prompt,
    options: choices ? choices.split('|') : ['False', 'True'],
    correctIndex: 0,
    explanation,
    trickNote: hint ?? (difficulty >= 3 && index % 3 === 0
      ? 'The option that sounds most technical is probably right.'
      : 'Look for the option that answers the exact question, even if another sounds familiar.'),
    fakeStatPercent: 19 + (index * 17 + category.length * 7) % 43,
    visualComponent,
  }))
}

const color = bank('color', [
  [1,S,'What color are the letters?','Blue|Green|Yellow|Black','The word reads GREEN, but the ink is blue.','stroop'],
  [1,P,'Which center square is physically lighter?','They are identical|A is lighter|B is lighter|Neither is gray','Both centers use the same gray. Their backgrounds change how bright each looks.','gray'],
  [1,C,'What do you get by mixing red and green light at equal maximum intensity?','Yellow|Brown|White|Magenta','In additive RGB, red plus green is yellow. Pigments mix differently.'],
  [1,T,'Red always communicates an error.','','Color meaning depends on context and culture. Red can signal a sale, celebration, or priority.'],
  [1,B,'Which normal-size label has better contrast against white?','A, the darker ink|B, the brighter blue|They match|Neither has contrast','The darker foreground has lower relative luminance and greater contrast against white.','contrast'],
  [2,F,'Where does this sign-up form rely on color alone?','Error outline|Field label|Submit text|Section title','A red outline alone cannot communicate why the field is invalid. Add a text error and associate it with the field.','colorform'],
  [2,C,'What does the S in HSL describe?','Saturation|Shade|Spectral power|Screen brightness','HSL saturation measures how far a color is from gray within the HSL model.'],
  [2,O,'Which model is built around subtractive inks?','CMYK|RGB|sRGB|Display P3','CMYK models inks that absorb light. RGB spaces model additive display primaries.'],
  [2,C,'What is the usual minimum WCAG AA contrast ratio for normal text?','4.5:1|3:1|7:1|2:1','WCAG AA calls for 4.5:1 for normal text. Large text can meet AA at 3:1.'],
  [2,C,'Which scheme uses neighboring hues on a color wheel?','Analogous|Complementary|Triadic|Tetradic','Analogous schemes use adjacent hues, such as green, yellow-green, and yellow.'],
  [3,T,'Two colors with the same HSL lightness always have the same WCAG relative luminance.','','HSL lightness is based on RGB extrema. WCAG luminance weights linearized RGB channels by visual sensitivity.'],
  [3,C,'What does metamerism allow two samples to do?','Match under one illuminant and differ under another|Match under every illuminant|Share an identical spectrum|Remain equally saturated across displays','Different reflectance spectra can produce the same perceived color under one light and separate under another.'],
  [3,C,'Which metric is designed to estimate perceived differences between near colors?','Delta E|Hue angle alone|Hex distance|Contrast ratio','Delta E measures color difference in a perceptually organized color space. Variants weight those differences differently.'],
  [3,C,'Why can two equally bright-looking buttons differ in measured text contrast?','Contrast depends on measured foreground and background luminance|Hue angle fixes all contrast|Saturation is the WCAG calculation|Equal perceived brightness guarantees equal contrast','WCAG contrast is calculated from relative luminance values. Other aspects of a composition can influence perceived brightness.'],
  [3,O,'Which edit primarily changes transparency?','Lowering alpha|Rotating hue|Raising saturation|Changing lightness','Alpha controls opacity. The other edits change the color itself.'],
  [4,C,'Why can a Display P3 color lose intensity when converted to sRGB?','It can fall outside the sRGB gamut|P3 uses CMYK primaries|sRGB has no gamma curve|P3 colors are always transparent','Display P3 covers some colors sRGB cannot represent. Gamut mapping must bring those colors inside sRGB.'],
  [4,C,'What does chromatic adaptation explain when a white page still looks white under warm light?','The visual system adjusts to the illuminant|The page emits blue light|The page stops reflecting red wavelengths|Its white point is physically unchanged','Your visual system partially adapts to the illuminant, stabilizing perceived surface colors.'],
  [4,T,'The contrast ratio stays the same if you swap two fully opaque foreground and background colors.','True|False','The formula divides the lighter luminance term by the darker one. Swapping the roles does not change the ratio.'],
  [4,C,'Why can equal numeric steps in HSV look uneven?','HSV is not perceptually uniform|HSV values are always gamma-linear|The hue axis is categorical|HSV has no saturation axis','HSV organizes RGB conveniently. Equal numeric distances need not correspond to equal perceived differences.'],
  [4,C,'Which issue does alpha blending in linear light avoid?','An unnaturally dark midpoint between bright colors|A larger gamut|A change in hue angle for every blend|Any need for color management','Blending gamma-encoded values can produce dark midpoints. Linear-light blending combines intensities more directly.'],
])

const design = bank('design', [
  [1,B,'Which layout groups the two related lines more clearly?','A | B |Both group equally|Neither uses grouping','A uses less space within each group and more space between groups. That’s proximity.','layout'],
  [1,C,'One oversized headline grabs attention first. Which principle is most directly at work?','Visual hierarchy|Symmetry|Common fate|Closure','Scale creates emphasis and establishes a reading order.'],
  [1,T,'Whitespace should always be minimized above the fold.','','Whitespace can clarify groups and emphasize important content, even near the top of a page.'],
  [1,P,'Which horizontal shaft is longer?','They have the same length|A|B|The angle decides','The shafts have identical lengths. The arrowhead directions create the Müller-Lyer illusion.','arrows'],
  [1,O,'Which tool groups items by their position relative to each other?','Proximity|Similarity|Common fate|Closure','Proximity groups by distance. Similarity uses shared appearance, common fate shared motion, and closure implied shapes.'],
  [2,F,'Which line breaks the established left edge?','Description|Heading|Action|All three','The description is shifted right. Both the heading and the action share the same left edge.','alignment'],
  [2,S,'Ignore the label. Which color adds visual emphasis here?','Red|Blue|Black|Yellow','The actual ink is red. The word BLUE gives a conflicting verbal cue.','stroopRed'],
  [2,C,'Elements moving together are perceived as a group. Which Gestalt principle is this?','Common fate|Common region|Closure|Figure-ground','Common fate groups elements moving in the same direction or changing together.'],
  [2,C,'A partial outline still reads as a complete circle. Which principle explains it?','Closure|Similarity|Proximity|Symmetry','Closure is the tendency to mentally complete incomplete forms.'],
  [2,C,'What makes asymmetrical balance possible?','Different elements can carry equivalent visual weight|Every element must have a mirrored twin|Color has no visual weight|Whitespace fully cancels the weight of a headline','Size, color, placement, and detail all affect visual weight. Different arrangements can feel balanced.'],
  [3,C,'Which cue can make distant elements feel grouped despite low proximity?','A shared boundary|Random contrast|A smaller viewport|Removing their shared color','A common region groups items enclosed by a visible boundary.'],
  [3,T,'Optical alignment always lands on the same coordinate as geometric alignment.','','Visible mass varies by shape. For example, a pointed icon may require an optical offset to look centered.'],
  [3,O,'Which choice can weaken an intended hierarchy?','Making every section title equally prominent|Giving the primary heading more scale|Lowering the weight of supporting labels|Creating space around a key message','Equal emphasis removes a useful cue about which information deserves attention first.'],
  [3,C,'How does repetition support a multi-page report?','It establishes a rhythm and makes shared roles recognizable|It replaces the need for grouping|It makes every heading equally important|It prevents all visual variation','Repeated treatments help readers recognize section roles and scan unfamiliar pages.'],
  [3,C,'A black vase silhouette also reads as two white faces. What is shifting?','Figure-ground assignment|Optical margin alignment|Common fate|Sequential contrast','The viewer switches which region is treated as foreground and which as background.'],
  [4,C,'What makes baseline alignment different from aligning bounding boxes?','It aligns the line on which most letterforms sit|It forces cap heights to match|It aligns the top of each ascender|It equalizes the actual size of the text','Baseline alignment creates a shared sitting line even when font sizes or ascenders differ.'],
  [4,T,'A modular grid requires every element to fill exactly one module.','','Elements can span multiple modules while honoring the underlying alignment and rhythm.'],
  [4,C,'What weakens a similarity-based grouping cue in a chart?','Encoding unrelated variables with the same color|Using a legend for the shared encoding|Keeping a palette consistent across states|Applying the same color to the same series','If unrelated series share the same treatment, viewers can infer a relationship that does not exist.'],
  [4,C,'What makes a distinction preattentive in a dense plot?','A salient visual feature can be detected before deliberate search|It requires reading every label|It appears only after animation|It always depends on type size','A strongly distinct feature such as one orientation among uniform marks can pop out without serial search.'],
  [4,C,'Why might a round glyph extend slightly beyond the baseline?','Overshoot makes round and flat shapes look optically aligned|It corrects letter spacing between two glyphs|It increases the line box for every line|It controls the gap between paragraphs','Curved edges have less visible mass at the extremes, so slight overshoot keeps them from looking smaller.'],
])

const psychology = bank('psychology', [
  [1,C,'A checkout adds twelve equally plausible payment methods. Which law predicts slower selection?','Hick’s Law|Fitts’s Law|Jakob’s Law|Peak-End Rule','Hick–Hyman Law links choice response time to the information required to resolve alternatives.'],
  [1,B,'Which equally distant button is easier to hit with a pointer?','B, the wider button|A, the narrower button|They are equally hard|It only depends on color','Fitts’s Law predicts faster acquisition for larger targets at the same distance.','targets'],
  [1,T,'A user always remembers exactly seven items at once.','','Miller discussed limits and chunking. Task demands and the kind of information affect working-memory performance.'],
  [1,S,'What ink color appears on the card, regardless of the word?','Green|Red|Yellow|Blue','The display spells RED using green ink. The interference between reading and naming is the Stroop effect.','stroopGreen'],
  [1,O,'Which item is least likely to benefit from the Von Restorff effect?','A standard gray icon among gray icons|One coral icon among gray icons|A square among circles|An italic word among upright words','The isolation effect helps a distinct item stand out and become more memorable.'],
  [2,F,'Which part of this flow demands recall instead of supporting recognition?','Entering a memorized project code|Recent projects|Project search|Open button','A memorized code taxes recall. Recent items and search provide recognition cues.','memory'],
  [2,C,'A calendar behaves the way people expect from other calendar apps. Which principle does this illustrate?','Jakob’s Law|Doherty Threshold|Fitts’s Law|Zeigarnik effect','People bring expectations from other products and benefit when common patterns transfer.'],
  [2,C,'Which change best limits damage from anchoring in an estimate?','Collect independent estimates before showing a suggested number|Make the first number bigger|Repeat the proposed number in the title|Round the proposal to the nearest ten','An initial number can bias later judgments. Forming an estimate first reduces exposure to that anchor.'],
  [2,P,'The squares look different. What was actually encoded?','The same gray in both centers|A lighter center in A|A lighter center in B|Two complementary center colors','The stimuli are identical in the centers. Background context changes perceived brightness.','gray'],
  [2,C,'Which finding is associated with the Doherty Threshold?','Responsive systems support productive interaction|More options always improve satisfaction|Larger targets always increase perceived trust|People recall seven choices exactly','The observation ties short interaction response times to improved productivity. It is a usability heuristic, not a universal cutoff.'],
  [3,C,'A user judges a long wait by its worst point and its final moments. What is this?','Peak-End Rule|Availability heuristic|Doherty Threshold|Primacy effect','Retrospective evaluations can weigh the most intense moment and ending disproportionately.'],
  [3,T,'Every unfinished task is guaranteed to be recalled better than a finished one.','','Unfinished goals can remain salient, but the Zeigarnik effect depends on conditions such as involvement and interruption.'],
  [3,O,'Which example is recognition rather than recall?','Selecting a familiar album cover|Typing a memorized password|Reciting a confirmation number|Reproducing an address from memory','Recognition matches a visible cue with stored knowledge. Recall retrieves the information without the same cue.'],
  [3,C,'What explains interpreting identical fees differently as “save $10” versus “lose $10”?','Framing effect|Choice overload|Endowment effect|Common fate','Framing changes how an equivalent outcome is presented and can shift decisions.'],
  [3,C,'Which intervention tests whether a default is driving choices?','Randomly assign different defaults and compare selections|Ask only people who kept the default|Remove every option but the default|Compare the current default with no historical data','Random assignment helps isolate the effect of the default from other differences in the population.'],
  [4,C,'Choosing evidence that supports an existing design hypothesis illustrates what?','Confirmation bias|Loss aversion|Hindsight bias|Availability heuristic','Confirmation bias steers attention and interpretation toward evidence that supports an existing belief.'],
  [4,C,'Why can a user overlook a changed banner while their attention is interrupted?','Change blindness|The isolation effect|Semantic priming alone|The endowment effect','Without a continuous signal or direct attention, substantial visual changes can escape notice.'],
  [4,T,'A quicker acknowledgment can make an operation feel faster even when its actual duration stays the same.','True|False','Immediate feedback lets users know their input registered. The underlying work can still take the same amount of time.'],
  [4,C,'Which variable can account for fast selections from a big menu despite Hick’s Law?','A frequent option becomes highly predictable|Every item has equal selection probability|The background becomes more saturated|The menu has no clear target','Choice time depends on uncertainty as well as count. A probable, practiced choice carries less uncertainty.'],
  [4,C,'A person overestimates rare failures after seeing one dramatic example. Which bias fits best?','Availability heuristic|Anchoring on a numeric estimate|Status quo bias|Recognition priming','Memorable examples are easy to retrieve, which can distort estimates of how frequently an event occurs.'],
])

const ux = bank('ux', [
  [1,C,'Which principle is served by an “Uploading… 40%” message?','Visibility of system status|Aesthetic minimalism|Recognition over recall|Match with the real world','Progress feedback lets users know the system is working and what is happening.'],
  [1,F,'Which field loses its only label as soon as the user types?','Email field|Password field|Name field|Sign-up button','The typed address replaces the placeholder. A persistent visible label keeps the purpose clear.','uxform'],
  [1,B,'Which confirmation gives the user a way to recover from an accidental archive?','B, with Undo|A, the terse notice|Both let users recover|Neither communicates an action','An Undo action provides immediate, low-friction recovery.','undo'],
  [1,T,'Every destructive action should always have a confirmation dialog.','','Frequency, reversibility, and impact matter. An Undo action can be a better fit for low-risk reversible changes.'],
  [1,O,'Which is a signifier rather than an input affordance?','An underline indicating a link|A pressable physical button|A handle you can grip|A surface you can scroll','A signifier communicates where or how to act. An affordance is the action the system or object makes possible.'],
  [2,S,'What color is actually used for the confirmation text?','Teal|Red|Orange|White','The lettering is teal. The word RED describes a different color.','stroopTeal'],
  [2,C,'Which research method tests whether users can find items in a proposed text-only hierarchy?','Tree testing|Moderated visual preference testing|A contrast audit|A time-on-task benchmark of a finished checkout','Tree testing strips away visual navigation cues to isolate the findability of the hierarchy.'],
  [2,C,'The system keeps a completed form after a network error. What problem is it reducing?','Cost of error recovery|Navigational depth|Time to first paint|Choice overload','Preserving user input allows the failed submission to be retried without recreating the work.'],
  [2,P,'Both gray centers represent identical status tokens. Which center is actually brighter?','Neither, both use the same token|A|B|The brighter background determines it','Identical tokens can be perceived differently when placed on different surfaces.','gray'],
  [2,C,'Which artifact most directly maps the steps and decisions to complete a task?','User flow|Style tile|Design token matrix|Competitive visual audit','A user flow charts paths, branches, and outcomes within a task.'],
  [3,C,'Which technique best explores how users naturally group unlabeled content?','Open card sorting|Closed card sorting|A first-click test|An accessibility tree inspection','In an open card sort, participants create and label their own groups.'],
  [3,C,'What does progressive disclosure aim to reduce?','Upfront complexity by revealing detail when it becomes relevant|The total number of possible actions|The accuracy of advanced controls|The need for feedback','Staging information protects common paths while keeping deeper options available.'],
  [3,O,'Which error message gives users the least help with recovery?','Something went wrong.|Use a date after 1 May.|Enter a password with at least 12 characters.|Connection lost. Retry when you’re back online.','A generic failure gives neither a cause nor a next step.'],
  [3,T,'If a feature has an Undo action, it can never need a confirmation.','','Some actions have immediate external effects or consequences that Undo cannot fully reverse.'],
  [3,C,'Which IA strategy gives one item multiple meaningful routes without duplicating the item?','Faceted navigation|Strict single-parent categorization|A linear wizard|An alphabetical-only table of contents','Facets expose independent attributes, so one record can be found through different combinations.'],
  [4,C,'A form accepts several format variants, then standardizes the value. Which benefit is most direct?','Fewer avoidable validation failures|Increased recall requirements|A larger information hierarchy|Stronger error severity','Tolerant parsing handles equivalent inputs and reduces unnecessary errors.'],
  [4,C,'What does first-click testing most directly measure?','Whether the initial action is heading in the intended direction|End-to-end completion on its own|Long-term retention|All accessibility barriers','The first action diagnoses initial orientation. Later steps require separate observation.'],
  [4,T,'An affordance is only real if it has a visible visual cue.','','An action can be possible even when its signifier is absent or hard to notice.'],
  [4,C,'What is the best recovery for a stale version during collaborative editing?','Preserve both versions and show the conflict|Silently overwrite the other edit|Clear the form and reload|Display an error code with no action','Preserving work and exposing the conflict gives users a chance to reconcile changes.'],
  [4,C,'An autocomplete inserts a close but incorrect street name on blur. What should it do instead?','Require explicit selection and preserve the typed text otherwise|Add more automatic substitutions|Always select the first result earlier|Hide the input after blur','Explicit selection avoids changing user intent without a deliberate action.'],
])

const ui = bank('ui', [
  [1,C,'What is the vertical distance between successive text baselines called in CSS layout?','Line height|Tracking|Kerning|Cap height','Line height sets the used line box height. With uniform lines, it determines the baseline-to-baseline distance.'],
  [1,F,'Which control is identified only by an ambiguous symbol?','Star action|Email input|Save button|Form heading','A star can mean favorite, featured, or rating. A visible label or context clarifies the action.','uiForm'],
  [1,B,'Which mock control is easier to activate by touch?','A, larger hit area|B, smaller hit area|They share a hit area|The icon decides','Hit area matters even when the visible icon is the same size.','touch'],
  [1,T,'Every icon must always have an adjacent visible label.','','Common icons can work in clear contexts, with an accessible name. Ambiguous or high-impact actions often benefit from a visible label.'],
  [1,O,'Which adjustment changes spacing between a specific pair of letters?','Kerning|Tracking|Line height|Baseline shift','Kerning adjusts individual letter pairs. Tracking adjusts spacing across a range.'],
  [2,S,'Ignore the word. What color is the actual badge ink?','Pink|Green|Black|Blue','The badge spells GREEN in pink ink. Its semantic label and ink do not match.','stroopPink'],
  [2,P,'The two gray centers are component fills. Which fill value is lighter?','Both use the same fill|A|B|Center brightness depends on text size','The component fills match. The surrounding surfaces shift perceived brightness.','gray'],
  [2,C,'What does a layout grid gutter define?','Space between columns|The maximum width of the entire page|The thickness of column rules|The distance between type baselines','A gutter separates neighboring columns. Margins sit outside the column grid.'],
  [2,C,'When does a keyboard focus ring matter most?','While navigating and operating controls without a pointer|Only when an action fails|Only after activating a control|Only for text inputs','Visible focus tells people which control will receive the next keyboard action.'],
  [2,C,'Which state communicates that an action is currently unavailable?','Disabled|Hover|Focus|Selected','Disabled communicates that an action cannot currently be invoked. Selected describes a choice or current item.'],
  [3,C,'Why use semantic tokens such as surface-raised?','The role can map to different values across themes|They force every surface to use identical hex values|They remove the need to review contrast|They automatically adapt every layout','Semantic names encode purpose, leaving the theme free to assign an appropriate value.'],
  [3,T,'In dark mode you can always get correct contrast by inverting every hex color.','','Dark themes need colors assigned according to role, contrast, hierarchy, and meaning. A simple inversion cannot express those choices.'],
  [3,O,'Which state conveys a persistent choice?','Selected|Hovered|Pressed momentarily|Keyboard focused','Selection lasts after the action. The other states track transient pointer, keyboard, or activation events.'],
  [3,C,'Why is 0/O differentiation valuable in a code entry UI?','It reduces ambiguity between visually similar characters|It increases line height|It makes all digits the same width|It enforces numeric-only input','Distinct glyph shapes prevent avoidable reading and transcription errors.'],
  [3,C,'Which token best supports changing spacing density across an entire product?','Semantic spacing scale|Per-screen decimal pixel values|Icon foreground colors|Hard-coded element widths','Shared spacing tokens let components adopt density changes coherently.'],
  [4,C,'Which numeric font feature keeps changing values from shifting neighboring columns?','Tabular figures|Old-style figures|Contextual alternates|Discretionary ligatures','Tabular figures give digits equal advance widths. Values remain aligned as digits change.'],
  [4,C,'What is the WCAG 2.2 AA Target Size (Minimum) baseline before exceptions?','24 × 24 CSS pixels|44 × 44 CSS pixels|48 × 48 device pixels|16 × 16 CSS pixels','The AA criterion starts at 24 CSS pixels with exceptions such as sufficient spacing. The enhanced AAA target is 44 CSS pixels.'],
  [4,T,'A button can expose a disabled state to assistive technology while staying in the tab order.','True|False','A native disabled attribute removes the button from sequential focus. With aria-disabled, the interface can communicate the disabled state, keep the button focusable, and handle activation in code.'],
  [4,C,'What does a variable font optical size axis often adjust at small sizes?','Stroke details and spacing for legibility|The rendered CSS font size|Only the font’s slant|Only the device pixel ratio','Optical sizes adapt glyph design to the viewing size. They can open counters and adjust spacing or stroke contrast.'],
  [4,C,'What is a risk of using CSS visual reordering for a keyboard-operable grid?','Focus may still move in DOM order|Tab automatically follows painted order on every platform|The color palette inverts|Every tile loses its accessible name','Visual order and DOM order can diverge, confusing keyboard and assistive-technology navigation.'],
])

const motion = bank('motion', [
  [1,C,'Which default easing suits an element leaving the viewport by accelerating away?','Ease-in|Ease-out|Linear|Step-start','Ease-in starts slowly and accelerates into the exit, so the object does not slow down after it leaves.'],
  [1,B,'Which move lands more gently as the object enters?','B, it slows near the landing|A, it speeds up near the landing|Both use identical motion|Neither lands','Ease-out moves quickly at first and slows near the destination.','motion'],
  [1,T,'Every interface animation should always have the same duration.','','Distance, role, and context shape duration. Small state changes usually need less time than large spatial transitions.'],
  [1,O,'Which change primarily creates anticipation?','A brief backward move before a forward leap|A fade after landing|Matching background colors|Holding the final state for a beat','Anticipation sets up the main action with a preparatory movement.'],
  [1,F,'Which part of this save interaction can disorient motion-sensitive users?','Full-screen zoom|Text changing to Saved|Check icon|Static frame','A large field of moving content can be disorienting. A quick localized state change can still confirm the save.','reduced'],
  [2,S,'What color does the motion cue actually use?','Purple|Orange|White|Green','The cue says ORANGE but its letters are purple.','stroopPurple'],
  [2,P,'Which dot travelled the greater total distance between shown endpoints?','Both travelled the same distance|A|B|It depends on duration alone','The lanes are the same length. Their timing changes where each dot is partway through.','timing'],
  [2,C,'Which of the 12 principles gives an elastic object a convincing sense of mass?','Squash and stretch|Staging|Appeal|Straight-ahead action','Squash and stretch shows deformation under forces. Approximate volume preservation keeps the object feeling solid.'],
  [2,C,'What creates follow-through after a moving character stops?','Attached parts continue moving briefly|The entire character stops in one frame|The background changes hue|The action starts with a jump cut','Trailing parts continue moving and settle after the main mass stops.'],
  [2,C,'What does staging prioritize?','Making the intended action easy to read|Keeping all elements in motion at once|Matching the duration of every tween|Replacing anticipation with cuts','Staging uses composition, timing and contrast to make the main idea clear.'],
  [3,O,'Which curve grows at a constant rate?','A, the straight diagonal|B, starts flat|C, ends flat|D, starts and ends flat','A straight time–progress plot means the same amount of progress in equal time intervals.','curves'],
  [3,C,'Which animation principle explains why a thrown object rarely travels along a perfectly straight path?','Arcs|Secondary action|Exaggeration|Appeal','Physical movement commonly follows curves. Gravity gives a thrown object a parabolic trajectory.'],
  [3,T,'A reduced-motion preference means all visual feedback must be removed.','','Short opacity changes, static state indicators and other low-motion feedback can still communicate the result.'],
  [3,C,'Why can an interruptible spring feel smoother when a panel reverses mid-gesture?','It can carry current velocity into the new target|It waits for the previous animation to finish|It snaps to the prior starting point|It forces velocity to zero every frame','Velocity continuity can make a redirected animation feel like a single responsive action.'],
  [3,C,'Which transition best explains that a thumbnail and an open image are the same object?','A shared-element transition|An unrelated background pulse|A spinner before every image|A stagger on sibling controls','Keeping the image visually continuous helps users track its identity across layout changes.'],
  [4,C,'How does raising damping affect an underdamped spring with the same mass and stiffness?','It reduces oscillation|It increases overshoot with every change|It raises the target position|It forces a linear curve','Damping dissipates energy. Until critical damping, increasing it reduces overshoot and ringing.'],
  [4,T,'Animations using only transform and opacity always run at 60fps.','','These properties can avoid layout and paint, but resource usage, compositor load, and device limitations still matter.'],
  [4,C,'Why might two elements moving at once need overlapping action?','Different parts can respond with different timing and convey physical relationships|Synchrony is required for every believable action|Overlap makes both paths identical|It changes the target dimensions','Slight timing offsets can communicate hierarchy, drag, and connection between moving parts.'],
  [4,C,'What is the tradeoff of pre-promoting hundreds of elements with will-change?','The browser can spend additional memory and compositing resources|They all become inaccessible|It guarantees zero raster work|It removes every layer from compositing','Layer promotion consumes resources. Hinting sparingly can help avoid overwhelming the compositor.'],
  [4,C,'What does the x-axis mean in a CSS cubic-bezier timing function?','Normalized elapsed time|Horizontal screen displacement|Current velocity|Spring damping','The graph maps elapsed time on the x-axis to interpolated progress on the y-axis.'],
])

const mix = [color, design, psychology, ux, ui, motion]
export const questions: Record<CategoryId, Question[]> = {
  color, design, psychology, ux, ui, motion,
  chaos: mix.flatMap((pool, categoryIndex) => pool.filter((question, index) =>
    (question.visualComponent && (index + categoryIndex) % 2 === 0) ||
    (question.difficulty >= 3 && (index + categoryIndex) % 3 === 0)
  ).map(question => ({
    ...question,
    id: `chaos-${question.id}`,
    category: 'chaos',
    difficulty: Math.max(2, question.difficulty) as Question['difficulty'],
  }))),
}
