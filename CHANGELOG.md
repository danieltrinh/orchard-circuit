# Orchard Circuit changelog

## December 18, 2026 · Clover’s first day

Clover, the terracotta caretaker, now appears in the main game. He walks in four directions with distance-timed footsteps and a trailing sprout, waters with a can, bends to pick crops, hands off produce crates, and hammers during construction. At rest he blinks and stretches. Reduced motion keeps the work poses without the cyclic flourishes. The farm simulation, saves and archived games are unchanged.

## December 18, 2026 · Pilot-based progression

The main game again uses the Pilot map, animated farmhands, tool tray, illustrated tutorial, rotation, move controls and paid choice of adjoining parcels. The Field Crops tree adds XP-funded blueprints, a Farm Stand that sells produce for Coins, and fuel-free bots. Radish, Lettuce and Barley start open; later crop names and icons are revealed when unlocked. The Pilot and earlier Field Crops prototype keep their own saves.

## Cows and sheep on the farm
- Inspect an idle Woolly Pen to adopt a cow or sheep, or keep your Woolly as-is. Animals wander, graze, and rest.
- Feeder Bots bring crops. Cows produce milk and sheep produce wool; sell directly from each pen. A full tray pauses feeding until sold. Waste Bots can still collect manure for fertilizer.
- Existing saves, Woolly Pens, and farm layouts are preserved.

## Move buildings without chasing an idle moment
- Tap Move beside the camera controls, choose a building, preview a new spot, and confirm. You can now move Bramble’s Cottage and the starter Biofuel Converter without losing their contents. They still cannot be recycled.
- Busy buildings reserve the destination until helpers finish their current jobs. Cancel a queued move any time before it starts. The queue survives save and reload.

## Homes and helpers with their own style
- Eight homes have individual rooflines and details, from Haiku’s turf burrow and Echo’s sawtooth workshop to Pinion’s clock loft and Splunk’s seed greenhouse. The map and home preview show the same building art.
- Haiku hops, the fox trots, and the Water Bot rolls with a swaying tank in all four directions. Reduced motion skips those flourishes. Existing layouts, prices, and saves are unchanged.

## Farmhands face their work
- Bramble, animal residents, the fox and bots now face four directions, including distinct front and back views. Camera rotation keeps their direction lined up with the path.
- Foot shadows, paws, hats and robot attachments help the little figures read at a glance. Farm jobs and save data are unchanged.

## Animals that move like animals
- Redesigned the house residents as natural animals. The badger and beaver walk on all four feet, the rabbit and frog hop, and the owl has folded wings and talons. Bramble and the bots are unchanged.

## Meet the farmhands
- House residents have distinct animal designs, including Forbic the badger, Haiku the rabbit, and Echo the beaver. Their portraits appear in Farmhands and home previews.
- Each bot has a job-specific shape, from the Berry Bot’s tracked picker to the Water Bot’s tank and the Waste Bot’s scoop. This is a visual update; farm jobs and saves are unchanged.

## Find berry bushes faster
- Build lists unlocked berry bushes first, with Blueberries at the start of the campaign berry list. Locked berries follow in progression order. Prices and unlock requirements are unchanged.

## Make building moves easier to see
- Carts start visibly at the old site, travel more slowly, and show a dotted path and destination. Delayed browser frames no longer skip the trip.
- Farm menu → Moving carts can show carts even when the device requests reduced motion. Inspect also offers an explicit one-time Move by cart in that case.

## Choose land and move by cart
- Pick adjoining land on a map before paying, including north and south on the main farms. Existing villages stay where they are.
- Buildings ride a small moving cart to their new spot. Reduced-motion players still get an instant, safe move.
- More Rusty-style details: park a bot after its current job and it returns home without recharging. Inspect a patch to see what Splunk will plant or why he is waiting. Unsigned patches now prioritize recent unlocks.

## Category lessons and the biofuel market
- Every farm tab now opens with a short illustrated lesson explaining the tools and when they help.
- Tap Biofuel to sell 1, 10, 100 or all surplus. Set an optional reserve and enable the Market Bot to sell surplus automatically. Both kinds of sale hold back at least one recharge per existing bot.

## Know what a home does before buying
- Homes show their main benefit on the build card. Open a preview to see the resident, what they do, the price and whether you can afford it before you choose a spot.
- The illustrated Homes lesson is available from the start, directly from the Homes tab or the tutorial deck.

## Illustrated tutorial deck
- Help opens picture cards with Previous, Next, arrow keys and touch swipes. The full field guide is still available.
- Advanced lessons unlock when their farm milestones are reached. A New badge opens the next unread lesson; read status is remembered for each farm in this browser.

## A breather between jobs
- Bramble blinks, shifts his stance and occasionally stretches while waiting. He gets straight to work once there’s a task. This is visual only and respects reduced-motion settings.

## Turn the farm
- The 90° button rotates the map left for portrait play or narrow browser windows. Four taps bring back the original view.
- Characters, building art, and controls stay upright. The view preference is remembered in your browser without changing farm saves.

## Easier touch play
- Crew & priorities is now available from the Farm menu, including in landscape where the worker card is tucked away.
- Increased the height of small-screen controls, kept the active tab readable after tapping, and removed the unrelated pet hint from campaign crew screens.

## A farm worth looking at
- Bramble’s cottage has a terracotta roof, a lit window, and a small flower box. The well has a crossbar and bucket; the biofuel converter has a distinct brass base.
- Wheat, radishes, and cabbage look different even before harvest. Quieter meadow texture and shaded plot edges improve contrast without changing where you can build.

## See the crew at work
- Bramble strides with a watering can, Water Bots roll and spray, Harvest Bots reach with opening claws, and Biofuel Bots carry crops in their cargo beds.
- Illustrated help and the first postcard now show the same caretaker sprite as the farm. No change to job timing or saves.

## Meet Bramble
- Meet Bramble, the apron-wearing caretaker. The Water Bot carries a blue tank, the Harvest Bot leads with a claw, and the Hauler has a low, wide cargo bed.
- Updated on-farm sprites, bot icons, the cottage name, story, and help. Older saves still work; their original caretaker name displays as Bramble without changing the save format or custom names.

## First-time play
- Added a visible Help button and a skippable three-step tutorial on sowing, Rusty’s automatic work, and the first Water Bot.
- Kept simulation, map unlocks, and save format unchanged.
- Existing sound remains opt-in. See SOUND-PLAN.md for sound design and validation.

## Clear goals and illustrated help
- The farm now shows the long-term goal and current expansion count above the next action.
- The tutorial illustrates planting, automatic work, and biofuel-powered bots with game sprites.
- Freshened Open Range with less terrain speckle, subtle wildflowers, and brighter building trim. Simulation rules, save format, and runtime remain unchanged.

## Postcards from Open Range
- Added four optional illustrated story cards, available from Farm goal and Help. Existing milestones unlock the later cards; no cutscenes or new save fields.

## Item descriptions
- Hover or focus seeds, buildings, bots, or resources for a readable description. Hover placed buildings and growing crops to identify them; on touch, tap a catalog item for details or use Inspect on the farm.

## Quiet farm sounds
- Replaced the generic click and constant harvest chimes with soft, distinct cues for sowing, construction, first harvest, first bot, expansion, and actual biofuel batches. Farm sound starts muted and goes silent immediately when muted or sent to the background. No external audio assets.
