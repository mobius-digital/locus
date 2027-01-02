/* What the hub has no field for yet, kept apart from the hub's own data so it is obvious what is still hand made.
 * A brand in this file gets this hub at /angles/<slug>/. Take it out here and in build.py and it goes back to the older one.
 * The hub feed (GET /api/angles/<slug>) wins wherever it has a value.
 *
 *   ideas     keyed by the hub's idea id, or by its title when the Week Card line has no idea behind it.
 *             v = our own copy of a creator's clip, s = where it starts, shots = [what, how, second it happens or null,
 *             [picture, whose]] where the clip does not show that shot. still = the card's picture when the clip is not ours.
 *   check     the last look before sending, for ideas we have not written shots for. Ours are checked shot by shot.
 *   products  the product pages. soldOut takes a product out of every idea list and off every button.
 *   fix       why videos come back, from the brand's own rules and what we send back for on TRYBE: [what, how to fix it, clip, second, what to check after]
 *   hold      words the brand has to OK first. Anything that matches gets a "Waiting on" tag.
 *   never     words this brand may not say. A line that has one is dropped, wherever it comes from. skip = whole ideas left out.
 *   flat      paid a set amount per sale on TRYBE, not a share of it. The amount is never shown.
 *   noAds     we do not run this brand's creator videos as Facebook or Instagram ads, so nothing on its hub says we do.
 *   names     better words for a product or section name from the feed.
 */
(function () {
const MERCK = ['Merck Veterinary Manual', 'https://www.merckvetmanual.com/dog-owners/skin-disorders-of-dogs/allergies-in-dogs'];
const PILL = ['Survey of 1,590 dog owners, 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10967547/'];
window.HUB_EXTRAS = {
  vetripaws: {
    accent: '#005666', lit: '#74C6D4', logo: 'vp-logo.png', logoW: 112, tab: 'Products', crop: ['66%', '80%', '60%'],
    clip: { v: 'nothing', s: 5.6, len: 1.6, pos: '50% 26%', by: 'Kacey' }, thing: 'strips',
    fix: [
      ['The strip came too late', 'Move that part to the front, or film it again and start there.', 'nothing', 5.6, 'The strip is on the tongue in the first 2 seconds', 1.6],
      ['There was a cut while it melted', 'Keep filming from the tongue until it is gone. One shot.', 'nothing', 8, 'No cut while it melts'],
      ['You said cures, treats or fixes', 'Cut that line. Or film it again and say "Supports healthy skin and coat" or "Supports healthy joints." Leave itching and scratching out for now.', '', 0, 'No cures, treats or fixes'],
      ['You said a price, a sale or a code', 'Cut that part. We add the price in the edit.', '', 0, 'No price, sale or code'],
      ['There were no captions', 'Turn on captions in your editing app, so people can follow with the sound off.', 'nothing', 4.6, 'Captions are on', .8],
      ['There was music or a TV', 'Added a song? Take it off and save it again. Was it playing in the room? Film that part again.', '', 0, 'No music or TV'],
      ['It just stopped', 'End with "Tap the link and grab one for your pup."', '', 0, 'It ends with "Tap the link"']],
    // Tablet and laptop show the whole frame, and that clip has the scratching line printed on it, which waits on VetriPaws.
    check: ['Your dog takes the strip on camera', 'You said "supports", never cures or fixes', 'You ended with "Tap the link"'],
    soldOutWords: /\bbreath\b/i,
    hold: { re: /\b(?:itch|scratch)/i, who: 'VetriPaws' },
    products: {
      skin: { name: 'Skin & Coat', img: 'sc.webp', tint: '#9C2F22',
        who: 'For the dog who licks, sheds, or looks a little dull.', what: 'A strip that melts on the tongue. Supports skin and a shiny coat. Chicken and sweet potato flavor.',
        say: [
          { c: 'Itchy dogs don\'t just scratch. They lick their paws.', do: 'Strip first. Then show the licking.', src: MERCK, img: 's-lick.jpg' },
          { c: '6 in 10 owners have had trouble giving a pill.', do: 'Hold up the pill, then put it away. One strip, no fight.', src: PILL, img: 's-gambit.jpg' },
          { c: 'It melts in about 30 seconds.', do: 'Keep filming until it\'s gone. Don\'t cut.', src: ['VetriPaws'], img: 's-melt.jpg' }],
        never: ['cures', 'treats', 'fixes', 'vet recommended', 'results in 2 weeks'], instead: 'Supports healthy skin and coat.',
        demo: { v: 'nothing', img: 's-nothing.jpg', t: 'Copy how Kacey does it', m: [[3, 'Opens it while the dog waits.'], [6, 'Strip on the tongue.'], [8, 'Keeps filming while it melts.']] } },
      joint: { name: 'Bone & Joint', img: 'bj.webp', tint: '#1C6F80',
        who: 'For the older dog who takes the stairs slower now.', what: 'A strip that melts on the tongue. Supports joints. Beef and liver flavor.',
        say: [
          { c: 'Does your dog stop at the bottom step?', do: 'Film the pause. Don\'t talk for 2 seconds.', src: ['VetriPaws'] },
          { c: '6 in 10 owners have had trouble giving a pill.', do: 'Show how easy one strip is.', src: PILL, img: 's-gambit.jpg' }],
        never: ['cures', 'treats', 'fixes', 'vet recommended', 'results in 2 weeks'], instead: 'Supports healthy joints.' },
      breath: { name: 'Fresh Breath', img: 'fb.webp', tint: '#3B7A3A', soldOut: true,
        who: 'For the dog whose kisses make you turn your head.', what: 'A strip that melts on the tongue. Peanut butter flavor.' },
    },
    ideas: {
      'dca617025a93d450': { v: 'tin', img: 's-tin.jpg', top: '46%', by: 'Sarah G.', also: ['Watch what happens when I shake this.'],
        shots: [['Strip on the tongue', 'Prop your phone up. Say the line with the tin in your other hand.', null, ['p-tin-0', 'Sarah G.']], ['Shake the tin', 'Close to the camera. Sound on.', 3, ['c-tin-1', 'Sarah G.']], ['Dog comes running', 'From the other room. Say: "It supports his skin and coat."', 4.4, ['c-tin-2', 'Sarah G.']]] },
      '897f8910e532a202': { v: 'nothing', img: 's-nothing.jpg', pos: '52%', by: 'Kacey C.', also: ['My dog can find a pill in a meatball from across the room.'],
        shots: [['Strip on the tongue', 'You start here. Say the line and keep filming.', 5.4, ['c-nothing-0', 'Kacey C.'], '', ['23%', 1.8]], ['Let it melt', 'Same shot, no cut. Until it is gone.', 8, ['c-nothing-1', 'Kacey C.'], '', ['62%', 1.9]], ['Show the tin', 'Say: "It supports her skin and coat."', null, ['c-nothing-2', 'Kacey C.']]] },
      '3ff95c1888f53fb2': { v: 'scratch', s: 1, img: 's-scratch.jpg', by: 'Patricia G.', also: ['Hear her scratching from the other room?'],
        shots: [['Strip on the tongue', 'Say the line while the strip goes on the tongue.', 1], ['Show the tin', 'Hold it next to her face.', 3], ['Show her happy', 'Say: "It supports her skin and coat."', 9]] },
      '968797312a0d47f5': { still: 'p-picky.jpg' },
      '6f9b3344ec0695b3': { still: 'p-old.jpg', also: ["I'm 11. Getting off the couch takes me a minute now."],
        shots: [['Strip on the tongue', 'Say the line while the strip goes on the tongue.', null, ['c-old-0', 'Kacey C.']], ['The slow parts', 'Getting up from a nap, then the stairs.', 5, ['p-old-1', 'Theresa']], ['Out for a walk', 'Say: "It supports his joints."', 21, ['p-old-2', '']]] },
      '6dc6d598d6c93bfc': { v: 'fur', img: 's-fur.jpg', by: 'Sarah G.',
        shots: [['Fill the screen with fur', 'The floor, a jar, your black pants.', 0, ['c-fur-0', 'Sarah G.']], ['Show who did it', 'Your dog, looking innocent.', 4], ['Strip on the tongue', 'Say: "It supports his skin and coat."', null, ['p-fur-2', 'Sarah G.']]] },
    },
    winners: { '52619830377449': { idea: '897f8910e532a202', v: 'won-kacey', btn: 'Make it with Skin & Coat' }, '52619830333249': { idea: 'dca617025a93d450', v: 'won-patricia', from: 2, len: 1.4, pos: '50% 27%' } },
  },
  dartee: {
    accent: '#0A7360', lit: '#6FD3BC', logo: 'dartee-logo.png', logoW: 74, tab: 'The belt', crop: ['26%', '30%', '34%'],
    clip: { v: 'steve', s: 3.6, pos: '50% 42%', by: 'Steve' }, clipWide: { v: 'caleb', s: 5.3, pos: '50% 50%', by: 'Caleb' }, thing: 'belt',
    fix: [
      ['The marker came off too late', 'Move that part to the front, or film it again and start there.', 'evan', 24.5, 'The marker pops off in the first 2 seconds'],
      ['We never saw it in use', 'Mark a ball. Pull a tee. Clip the glove on. Two seconds each.', 'jett', 5.4, 'We see you use the belt'],
      ['You said it helps your game', 'Cut that line. A joke about your handicap is fine.', '', 0, 'No promise about your score'],
      ['You said real gator', 'Cut that line. Or film it again and say "embossed leather."', '', 0, 'You don\'t say real gator'],
      ['You said a price, a sale or a code', 'Cut that part. We add the price in the edit.', '', 0, 'No price, sale or code'],
      ['There were no captions', 'Turn on captions in your editing app, so people can follow with the sound off.', 'caleb', 1.2, 'Captions are on'],
      ['There was music or a TV', 'Added a song? Take it off and save it again. Was it playing in the room? Film that part again.', '', 0, 'No music or TV'],
      ['It just stopped', 'End with "Tap the link and grab yours."', '', 0, 'It ends with "Tap the link"']],
    check: ['The belt is on screen in the first 2 seconds', 'You did not say a price, a sale or a code', 'You ended with "Tap the link"'],
    slotImgs: ['bayou-brown-gator.webp', 'gulf-stream-gator.webp'],
    products: {
      belt: { name: 'The Dartee belt', img: 'bayou-brown-gator.webp', wide: true, tint: '#5A3A2A',
        who: 'For the golfer who\'s tired of digging in his pockets.', what: 'One belt. Cut it once and it fits, up to a 46 inch waist.',
        say: [
          { c: 'There are no holes in this belt.', do: 'Stretch it out, then click it tight. Sound on.', src: ['Dartee'], img: 'evan-2.jpg' },
          { c: 'My ball marker lives on the buckle.', do: 'Pop it off and snap it back with one hand.', src: ['Dartee'], img: 'shot-marker.jpg' },
          { c: 'My glove is on my belt too.', do: 'Clip it on while we watch. Two seconds.', src: ['Dartee'], img: 'steve-3.jpg' }],
        never: ['real gator', 'lowers your score', 'any price'], instead: 'Full-grain leather, gator pattern.',
        demo: { v: 'caleb', img: 'caleb-3.jpg', t: 'Copy how Caleb does it', m: [[1.2, 'Holds the box up.'], [5.7, 'Pops the marker off.'], [12.6, 'Puts the tees in the holder.']] } },
    },
    ideas: {
      '8c572875833e5479': { v: 'evan', img: 'evan-0.jpg', pos: '90%', top: '68%', by: 'Evan O.', key: 'noholes', grab: 'your glove and two tees',
        shots: [['Pop the marker off', 'You start with this. Evan does it later.', 24.5], ['Stretch the belt out', 'Say the line. Hold it close to the camera.', 3, undefined, '', ['62%', 2.4]], ['Slide it in and lock it', 'Pull on it so we see it hold.', 15.4], ['Show the tees and the glove', 'Two seconds each.', null, ['p-tired-2', 'Steve G.']]] },
      'Open the box': { v: 'caleb', img: 'caleb-3.jpg', by: 'Caleb G.', key: 'box', grab: 'the box, your glove and two tees',
        shots: [['Pop the marker off', 'You start with this. Caleb does it later.', 5.7], ['Hold the box up', 'Belt still inside? Film this one first. Then take the belt out.', 1.2, ['c-box-1', 'Caleb G.']], ['Put the tees in the holder', 'Then clip your glove to the belt.', 12.6]] },
      '10c2b13f7f8ce9cd': { v: 'steve', s: 3.6, img: 'steve-1.jpg', by: 'Steve G.', key: 'mybelt', grab: 'your glove and two tees',
        shots: [['Pop the marker off', 'You start with this. Steve does it a little later.', 4.3], ['Show the tees', 'Pull one out, put it back.', 7], ['Clip the glove on', 'Your glove clips to the belt. One move, close up.', 10.6]] },
      'ef8b0aa7baf7c10c': { v: 'swing', img: 'swing-2.jpg', by: 'Swing Sum Golf', key: 'tired', grab: 'your glove and two tees',
        shots: [['Pop the marker off', 'Before the walk.', 4], ['Walk up and say the line', 'A green, the range, your driveway.', 8], ['Show the tees and the glove', 'Two seconds each.', null, ['p-tired-2', 'Steve G.']]] },
      '4a306ea3b188007e': { v: 'jett', img: 'jett-2.jpg', by: 'Jett S.', key: 'whose', grab: 'a ball, your glove and two tees',
        shots: [['Pop the marker off', 'Straight off the buckle.', 3.8], ['Mark your ball', 'Phone on the ground.', 5.4], ['Snap it back on', 'Close to the buckle.', 9.2], ['Show the tees and the glove', 'Two seconds each.', null, ['p-tired-2', 'Steve G.']]] },
    },
    // A moment that shows the trick. A trick with no moment here is set in big type instead.
    tricks: {
      'Answer a real comment': { v: 'jett', img: 't-comment.jpg', from: 9.95, len: 1.15, pos: '50% 41%', sticker: '“Does the marker stay on?”' },
      'The click and the snap': { v: 'jett', img: 't-comment.jpg', from: 9.95, len: 1.15, pos: '50% 50%' },
      'Open the box flat': { v: 'caleb', img: 't-flat.jpg', from: 9, len: 5, pos: '50% 80%' },
      'Marker off the buckle on a real green': { v: 'jett', img: 'jett-2.jpg', from: 4, len: 5, pos: '50% 60%' } },
    winners: { '120248036985240741': { idea: '8c572875833e5479', v: 'evan', phone: 'won-evan', twist: 'Same idea, faster start:', from: 7.2, len: 2.7, pos: '50% 49%' }, '120247824462700741': { idea: 'Open the box', v: 'caleb' } },
  },
  'party-patch': {
    accent: '#0B63B5', lit: '#86C4FF', logo: 'pp-logo.png', logoW: 148, tab: 'The patch', icon: 'patch', crop: ['40%', '50%', '45%'], flat: true, noAds: true,
    clip: { v: 'pp-melody', s: 8.2, pos: '50% 50%', by: 'Melody' }, thing: 'patch', names: { 'TRYBE Party Patches': 'Party Patch' },
    // No health or hangover claims in anything a creator is asked to say.
    never: /\bhang\s?-?over|\bhungover|\bhangxi|\banxi|\bstress|\badvil|\bpedialyte|\belectrolyte|\brecover|\bdetox|\bliver\b|\bheadache|\bnause|\bwrecks me|\bnot anymore|\bwaterproof|\bsunglasses|wore a patch last night|and here's why|\btolerance|\bfixe[sd]\b|\bprevent|\bwellness|\bpharmacy|\bhits harder|\bin the car\b|saturdays left this year/i,
    skip: ['e63950b0ab52c8a6', '3301e1c5e968c5ab', '69e03ed798b77dac', 'c8cc466f3747cfa9', '18ffdea0e04e5627', '6f185435fe16e4fa', '048d791c7698a434', '0ea600aa4252483a', '5d6eb2bd881c4122'],
    notTricks: /\bbelt|\bchain\b|\btee\b|\bcans\b|pile vs/i,
    fix: [
      ['The patch went on too late', 'Move that part to the front, or film it again and start there.', 'pp-natalie', 1.7, 'The patch goes on in the first 2 seconds', 1.4],
      ['You talked about hangovers', 'Cut that line. Or film it again and say "for a better next day."', '', 0, 'Nothing about hangovers'],
      ['We never saw the next morning', 'Film the real thing you got up for. Two seconds is enough.', 'pp-melody', 15, 'We see your real morning', 2],
      ['You said waterproof', 'Cut that word. Say "water resistant."', '', 0, 'You said water resistant'],
      ['Somebody looked drunk or sick', 'Cut that part. A cheers is fine. Everybody on camera is 21 or older.', 'pp-melody', 11, 'Nobody looks drunk or sick', 1.6],
      ['You said a price or a code', 'Cut that part. We add the price in the edit.', '', 0, 'No price or code'],
      ['There were no captions', 'Turn on captions in your editing app, so people can follow with the sound off.', 'pp-melissa', 4.2, 'Captions are on'],
      ['There was music or a TV', 'Added a song? Take it off and save it again. Was it playing in the room? Film that part again.', '', 0, 'No music or TV'],
      ['It just stopped', 'End with "Tap the link and grab some before the party."', '', 0, 'It ends with "Tap the link"']],
    check: ['The patch goes on your skin in the first 2 seconds', 'You said "for a better next day" and nothing about hangovers', 'You ended with "Tap the link"'],
    slotImgs: ['pp-pack.webp'],
    products: {
      patch: { name: 'Party Patch', img: 'pp-pack.webp', tint: '#0B63B5',
        who: 'For the one who still has plans in the morning.', what: 'A vitamin patch. Put it on before the first drink. Take it off the next morning.',
        say: [
          { c: 'It goes on before the first drink.', do: 'Press it on while you say it.', src: ['Party Patch'], img: 's-pp-natalie.jpg' },
          { c: 'No scent. Zero calories. Nothing to swallow.', do: 'Hold your arm close to the camera.', src: ['Party Patch'], img: 't-pp-melody-0.jpg' },
          { c: 'They come in all these designs.', do: 'Fan out the ones you have.', src: ['Party Patch'], img: 't-pp-mary-2.jpg' }],
        never: ['anything about hangovers', 'waterproof', 'any price'], instead: 'For a better next day.',
        demo: { v: 'pp-natalie', img: 's-pp-natalie.jpg', t: 'Copy how Natalie does it', m: [[0, 'Rips it open.'], [1, 'Peels off the back.'], [2, 'Presses it on.']] } },
    },
    ideas: {
      '6f7ea9949328d528': { v: 'pp-melody', s: 8.2, img: 's-pp-melody.jpg', pos: '55%', by: 'Melody M.', also: ['I get one night off a week. I still want my Saturday.'],
        shots: [['Press the patch on', 'Your wrist or arm, close up. Say the line.', 8.2], ['The night out', 'A cheers with friends. Everybody 21 or older.', 11], ['The real morning', 'Up and out the door. Say: "I put it on for a better next day."', 15]] },
      '907f4de4338e76b9': { v: 'pp-mary', img: 's-pp-mary.jpg', by: 'Mary H.',
        shots: [['Press the patch on', 'Your shoulder or arm. Start talking right away.', 0], ['Have a friend smell it', 'Say the line. Wait for their face.', null, ['c-pp-smell-1', 'Ashley V.']], ['Show the design', 'Say: "No scent. Zero calories."', 9]] },
      '79035df58c0721bb': { v: 'pp-melissa', img: 's-pp-melissa.jpg', by: 'Melissa J.',
        shots: [['Press the patch on', 'Say the line with your own age.', null, ['c-pp-age-0', 'Natalie V.']], ['Hold the pack up', 'Close to your face, so we can read it.', 7], ['What you get up for', 'Kids, work, the gym. Say: "This is for a better next day."', 4]] },
      'One for every night': { v: 'pp-jocelyn', img: 's-pp-jocelyn.jpg', by: 'Jocelyn R.', key: 'pp-jocelyn', grab: 'your patches and your bag',
        shots: [['Press the patch on', 'You start with this. Jocelyn does it a little later.', 5.4], ['Pack one for each night', 'Say the line. Drop them in the bag one at a time.', 0.6], ['Where you went', 'The show, the beach, the wedding. Two seconds each.', 15]] },
      'd3e6cf29c143a0fa': { v: 'pp-ashley', s: 13, img: 's-pp-ashley.jpg', by: 'Ashley V.',
        shots: [['Press the patch on', 'Say the line. Show the alarm on your phone.', 13], ['Your night', 'A few seconds of it. Everybody 21 or older.', null, ['c-pp-alarm-1', 'Jocelyn R.']], ['The alarm goes off', 'Up and out the door. Say: "I put it on for a better next day."', null, ['c-pp-alarm-2', 'Melody M.']]] },
    },
    winners: { 'submission_03c6d235-e048-411a-87b1-d5723e14eab0': { idea: '79035df58c0721bb', v: 'pp-melissa', phone: 'pp-melissa-ph', pos: '50% 78%' } },
  },
  'ice-and-gold': {
    accent: '#85600F', lit: '#EBC872', logo: 'ig-logo.png', logoW: 132, tab: 'The gold', icon: 'gem', crop: ['72%', '82%', '78%'],
    clip: { v: 'ig-josie', s: 3.2, pos: '50% 50%', by: 'Josie' }, thing: 'piece', names: { "Won't turn green": 'Water and wear' },
    // 18K gold PVD, said exactly like that. No price talk, no gold tests, no luxury words.
    never: /\b(?:real|solid|pure|genuine)[\s-]+gold\b|\bplated\b|\bwaterproof|\bfine jewelry|\bluxur|\bexpensive|\bpric(?:e|ed|ey)\b|\bhow much\b|\bcost\b|\bworth\b|\b\w+-dollar\b|\bvinegar|\bmagnet|\bacid\b|\btarnish[- ](?:free|proof)|\bnever tarnish|\bmoved to houston|\bnamed a whole customer/i,
    skip: ['b57ad1a29c173cd9', 'e5113e28de22750e', '99fe28399b99f8ae', '3ac312580d64ccb7', '8a696fc49c637968', '3143a7e1d14c1c13'],
    notTricks: /\bbelt|\btee\b|\bcans\b|\bpatch|cure/i,
    fix: [
      ['We saw the piece too late', 'Have it on before you hit record. Or move the close up to the front.', 'ig-gabrielle', 3, 'The piece is on you in the first 2 seconds'],
      ['You said solid, real or plated gold', 'Cut that line. Or film it again and say "18K gold PVD."', '', 0, 'You said 18K gold PVD'],
      ['We could not see it up close', 'Film it again by a window. Get close and hold still for 2 seconds.', 'ig-katherine', 4, 'One close up, in good light', 1.6],
      ['You said waterproof', 'Cut that word. Say "water resistant."', '', 0, 'You said water resistant'],
      ['You tested the gold', 'Cut it. No vinegar, magnets or acid.', '', 0, 'No gold tests'],
      ['You said a price or a code', 'Cut that part. We add the price in the edit.', '', 0, 'No price or code'],
      ['There were no captions', 'Turn on captions in your editing app, so people can follow with the sound off.', 'ig-katherine', 0, 'Captions are on'],
      ['There was music or a TV', 'Added a song? Take it off and save it again. Was it playing in the room? Film that part again.', '', 0, 'No music or TV'],
      ['It just stopped', 'End with "Tap the link and find your piece."', '', 0, 'It ends with "Tap the link"']],
    check: ['The piece is on you in the first 2 seconds', 'You said "18K gold PVD", never solid or plated', 'You ended with "Tap the link"'],
    slotImgs: ['ig-set.webp', 'ig-hoops.webp'],
    products: {
      gold: { name: 'Ice & Gold', img: 'ig-set.webp', tint: '#6B4E12',
        who: 'For the one who puts it on and leaves it on.', what: 'Necklaces, earrings, chains and matching sets in 18K gold PVD. Water resistant and tarnish resistant.',
        say: [
          { c: 'It\'s 18K gold PVD, so I wear it every day.', do: 'Touch the piece while you say it.', src: ['Ice & Gold'], img: 't-ig-josie-1.jpg' },
          { c: 'The earrings match the necklace.', do: 'Point to one, then the other.', src: ['Ice & Gold'], img: 't-ig-natalie-1.jpg' },
          { c: 'It comes with a 1 year warranty.', do: 'Hold up the box.', src: ['Ice & Gold'], img: 't-ig-josie-2.jpg' }],
        never: ['solid gold', 'real gold', 'gold plated', 'waterproof', 'any price'], instead: '18K gold PVD.',
        demo: { v: 'ig-katherine', img: 's-ig-katherine.jpg', t: 'Copy how Katherine does it', m: [[2, 'Hair back, so we see the earring.'], [4, 'Gets really close.'], [9, 'Shows the necklace in the light.']] } },
    },
    ideas: {
      'Look at this necklace': { v: 'ig-gabrielle', s: 2.8, img: 's-ig-gabrielle.jpg', pos: '60%', by: 'Gabrielle C.', key: 'ig-gabrielle',
        shots: [['Your necklace, close up', 'On you, by a window. Say the line.', 3], ['Hold the pendant up', 'In your palm, so we see the size.', 0], ['Step back', 'Show the whole outfit. Say: "It\'s 18K gold PVD."', 5]] },
      '130ff87dba21494a': { v: 'ig-josie', top: '88%', img: 's-ig-josie.jpg', by: 'Josie E.',
        shots: [['Earrings and necklace on', 'Say the line. Touch each piece.', 0], ['Hold one up close', 'The earring first, then the necklace.', 3.2], ['Show the box', 'Say: "It\'s 18K gold PVD, so I wear it every day."', 11]] },
      '390c59eaf66b0cb0': { v: 'ig-natalie', img: 's-ig-natalie.jpg', top: '80%', by: 'Natalie B.',
        shots: [['The whole set on', 'Say the line. Touch the necklace.', 0], ['Touch the earring', 'Turn your head, so it catches the light.', 5], ['One ear, really close', 'Say: "It\'s 18K gold PVD."', 14]] },
      'fcbe026288d83465': { v: 'ig-chanler', img: 's-ig-chanler.jpg', pos: '70%', top: '85%', by: 'Chanler O.',
        shots: [['Necklace on, outside', 'Good daylight. Say the line.', 0], ['The back of your neck', 'Hair up. Let us see the chain.', 3.1], ['Another day, same necklace', 'Change your shirt. Say: "It\'s water resistant."', null, ['c-ig-rain-2', 'Josie E.']]] },
      '00a94c6de1de4dcc': { v: 'ig-katherine', s: 2, img: 's-ig-katherine.jpg', by: 'Katherine W.',
        shots: [['Hair back, earring in', 'Say the line. Touch it.', 2], ['One ear, really close', 'Turn slowly, so it catches the light.', 4], ['Show them in the box', 'Say: "They\'re 18K gold PVD."', 6.2]] },
      '464c98852a5b41cb': { v: 'ig-shanuka', s: 1.7, img: 's-ig-shanuka.jpg', pos: '70%', by: 'Shanuka J.',
        shots: [['Your letter, close up', 'Say the line. Hold the letter.', 7], ['Open the box', 'Let us see it sitting in there.', 1], ['Say whose letter it is', 'One person, one sentence. Then: "It\'s 18K gold PVD."', 13]] },
      '66297a0003f96ee2': { v: 'ig-kelly', img: 's-ig-kelly.jpg', by: 'Kelly S.',
        shots: [['Fill the screen with the coin', 'In your palm. Say the line.', 0], ['Put it on', 'Close up on your neck.', 7], ['Show the chain', 'Let it hang in the light. Say: "It\'s 18K gold PVD."', 15.5]] },
    },
    winners: { '120248626664710658': { idea: '464c98852a5b41cb', v: 'ig-shanuka', phone: 'ig-shanuka-ph', pos: '50% 48%' }, '120248624013320658': { idea: '66297a0003f96ee2', v: 'ig-kelly' }, '120248615728900658': { idea: '390c59eaf66b0cb0', v: 'ig-natalie' }, '120248615697420658': { idea: 'Look at this necklace', v: 'ig-gabrielle' } },
  },
};
})();
