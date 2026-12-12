import { ContentBankQuote } from '../types';

export const CONTENT_BANK_STORAGE_KEY = 'wonder_pads_content_bank_v1';
export const CONTENT_BANK_SEED_VERSION_KEY = 'wonder_pads_content_bank_seed_version';
export const CURRENT_CONTENT_BANK_SEED_VERSION = 'pov_143_v1';

export const CONTENT_BANK_DEFAULTS: string[] = [
  'Accidental Maker',
  'Sewing',
  'Fabrics',
  'Handmade',
  'Period Care',
  'My Journey',
  'Cloth Pads',
  'Team',
  'One-Woman Business',
  'Studio Life',
  'Customisation'
];

export interface ContentBankSeedItem {
  id?: string;
  text: string;
  cat: string;
  created: number;
}

export const POV_CONTENT_BANK_SEED: ContentBankSeedItem[] = [
  { id: 'pov_1', cat: 'Handmade', text: 'It doesn’t have to be a masterpiece to make someone’s day better.', created: 1797000000000 },
  { id: 'pov_2', cat: 'Handmade', text: 'What began as a necessity became something I love.', created: 1796999999000 },
  { id: 'pov_3', cat: 'Handmade', text: 'A little corner of my home became my happy place.', created: 1796999998000 },
  { id: 'pov_4', cat: 'Handmade', text: 'Hundreds of pads later, I still stop to admire each one.', created: 1796999997000 },
  { id: 'pov_5', cat: 'Handmade', text: 'An idea becomes something you can hold.', created: 1796999996000 },
  { id: 'pov_6', cat: 'Handmade', text: 'A piece of fabric waiting to become something useful, beautiful and loved.', created: 1796999995000 },
  { id: 'pov_7', cat: 'Handmade', text: 'Between the first stitch and the last, the world goes quiet.', created: 1796999994000 },
  { id: 'pov_8', cat: 'Handmade', text: 'The prettiest fabrics are the hardest to say goodbye to.', created: 1796999993000 },
  { id: 'pov_9', cat: 'Handmade', text: 'No two pads are alike. Neither are my moods.', created: 1796999992000 },
  { id: 'pov_10', cat: 'Handmade', text: 'Every pad has a story. Some stories the seam ripper has agreed not to publish.', created: 1796999991000 },
  { id: 'pov_11', cat: 'Handmade', text: 'Handmade with love. And occasionally stubbornness.', created: 1796999990000 },
  { id: 'pov_12', cat: 'Cloth Pads', text: 'Saving the prettiest pad for a special occasion.', created: 1796999989000 },
  { id: 'pov_13', cat: 'Cloth Pads', text: 'Made for periods. Dressed for a garden party.', created: 1796999988000 },
  { id: 'pov_14', cat: 'Cloth Pads', text: 'Different shapes, different sizes, one colourful family.', created: 1796999987000 },
  { id: 'pov_15', cat: 'Cloth Pads', text: 'Overnight pads: the superheroes of the stash.', created: 1796999986000 },
  { id: 'pov_16', cat: 'Cloth Pads', text: 'Wash day is spa day.', created: 1796999985000 },
  { id: 'pov_17', cat: 'Team', text: 'The fabric scraps are looking for new careers.', created: 1796999984000 },
  { id: 'pov_18', cat: 'Team', text: 'My pins have very clear boundaries.', created: 1796999983000 },
  { id: 'pov_19', cat: 'Team', text: 'Even my measuring tape is having an identity crisis.', created: 1796999982000 },
  { id: 'pov_20', cat: 'Team', text: 'The bobbin has officially resigned.', created: 1796999981000 },
  { id: 'pov_21', cat: 'One-Woman Business', text: 'Some days I run my business. Some days my business runs me.', created: 1796999980000 },
  { id: 'pov_22', cat: 'One-Woman Business', text: 'My hobby became my business. Now I need a hobby to take a break from my hobby.', created: 1796999979000 },
  { id: 'pov_23', cat: 'One-Woman Business', text: 'I work from home. My workplace knows where I sleep.', created: 1796999978000 },
  { id: 'pov_24', cat: 'One-Woman Business', text: 'Employee of the month. Again.', created: 1796999977000 },
  { id: 'pov_25', cat: 'One-Woman Business', text: 'Flexible hours means working around everything else.', created: 1796999976000 },
  { id: 'pov_26', cat: 'One-Woman Business', text: 'Marketing keeps interrupting production.', created: 1796999975000 },
  { id: 'pov_27', cat: 'One-Woman Business', text: 'My boss gave me a day off. My boss is also me.', created: 1796999974000 },
  { id: 'pov_28', cat: 'One-Woman Business', text: 'Staff meeting. Attendance: just me.', created: 1796999973000 },
  { id: 'pov_29', cat: 'Studio Life', text: 'It’s not messy. These are ongoing ideas.', created: 1796999972000 },
  { id: 'pov_30', cat: 'Studio Life', text: 'I came in here to put one thing away.', created: 1796999971000 },
  { id: 'pov_31', cat: 'Studio Life', text: 'I know where everything is. Please don’t tidy up.', created: 1796999970000 },
  { id: 'pov_32', cat: 'Studio Life', text: 'My sewing room is a physical representation of my thought process.', created: 1796999969000 },
  { id: 'pov_33', cat: 'Studio Life', text: 'Housework can wait. This fabric combination cannot.', created: 1796999968000 },
  { id: 'pov_34', cat: 'Studio Life', text: 'Unfinished projects are just future possibilities.', created: 1796999967000 },
  { id: 'pov_35', cat: 'Studio Life', text: 'My sewing room stays organised for approximately twelve minutes.', created: 1796999966000 },
  { id: 'pov_36', cat: 'Studio Life', text: 'Everything has a place. Finding it is another matter.', created: 1796999965000 },
  { id: 'pov_37', cat: 'Sewing', text: 'My sewing machine has two speeds: not today and unstoppable.', created: 1796999964000 },
  { id: 'pov_38', cat: 'Sewing', text: 'A little cleaning, a little oiling. Sewing machine spa day.', created: 1796999963000 },
  { id: 'pov_39', cat: 'Sewing', text: 'My sewing machine can sense a deadline.', created: 1796999962000 },
  { id: 'pov_40', cat: 'Sewing', text: 'We have a very professional relationship. We argue daily.', created: 1796999961000 },
  { id: 'pov_41', cat: 'Studio Life', text: 'Every finished pad gets a little moment of admiration.', created: 1796999960000 },
  { id: 'pov_42', cat: 'Studio Life', text: 'When the last piece of your favourite fabric is just enough.', created: 1796999959000 },
  { id: 'pov_43', cat: 'Studio Life', text: 'The click of a perfectly attached snap is music to my ears.', created: 1796999958000 },
  { id: 'pov_44', cat: 'Studio Life', text: 'Beautiful fabric. Complicated print placement. Suddenly it’s a maths problem.', created: 1796999957000 },
  { id: 'pov_45', cat: 'Studio Life', text: 'When the top thread and bobbin thread run out together. Pure magic.', created: 1796999956000 },
  { id: 'pov_46', cat: 'Studio Life', text: 'One tiny skipped stitch. One enormous emotional crisis.', created: 1796999955000 },
  { id: 'pov_47', cat: 'Studio Life', text: 'The satisfaction of turning a cloth pad right side out.', created: 1796999954000 },
  { id: 'pov_48', cat: 'Studio Life', text: 'Finding the perfect thread colour is a serious life decision.', created: 1796999953000 },
  { id: 'pov_49', cat: 'Fabrics', text: 'You see flowers. I see potential cloth pads.', created: 1796999952000 },
  { id: 'pov_50', cat: 'Fabrics', text: 'My fabric stash needs another cupboard.', created: 1796999951000 },
  { id: 'pov_51', cat: 'Fabrics', text: 'I have enough fabric. Said no fabric lover ever.', created: 1796999950000 },
  { id: 'pov_52', cat: 'Fabrics', text: 'Too pretty to cut. Too pretty not to use.', created: 1796999949000 },
  { id: 'pov_53', cat: 'Accidental Maker', text: 'I never intended to become an entrepreneur. I just got carried away with the solution.', created: 1796999948000 },
  { id: 'pov_54', cat: 'Accidental Maker', text: 'I taught myself to make cloth pads. Everything else came as an unexpected package deal.', created: 1796999947000 },
  { id: 'pov_55', cat: 'Accidental Maker', text: 'I wanted to stop buying disposables. Nobody said anything about buying endless fabrics.', created: 1796999946000 },
  { id: 'pov_56', cat: 'Accidental Maker', text: 'Other entrepreneurs start with market research. I started with my daughter’s old cotton frocks.', created: 1796999945000 },
  { id: 'pov_57', cat: 'Accidental Maker', text: 'I solved my period problems and created a fabric storage problem.', created: 1796999944000 },
  { id: 'pov_58', cat: 'Accidental Maker', text: 'Business plan? I didn’t even have a sewing plan.', created: 1796999943000 },
  { id: 'pov_59', cat: 'Accidental Maker', text: 'I made one for myself. Then another. And here we are.', created: 1796999942000 },
  { id: 'pov_60', cat: 'My Journey', text: 'Wonder Pads Reusables was born from a personal journey with irritation and discomfort caused by disposable pads.', created: 1796999941000 },
  { id: 'pov_61', cat: 'My Journey', text: 'Sometimes when you work alone from home, cutting fabrics, sewing late into the night, sorting prints, packing parcels… it can feel quiet and repetitive.', created: 1796999940000 },
  { id: 'pov_62', cat: 'Customisation', text: 'Custom sizing · Handmade by me · No account needed.', created: 1796999939000 },
  { id: 'pov_63', cat: 'Customisation', text: 'Your period changes. Your pads can too.', created: 1796999938000 },
  { id: 'pov_64', cat: 'Customisation', text: 'Every woman deserves a period product that suits her unique needs.', created: 1796999937000 },
  { id: 'pov_65', cat: 'Customisation', text: 'Your flow is yours. Your pad should be too.', created: 1796999936000 },
  { id: 'pov_66', cat: 'Customisation', text: 'At Wonder Pads, we believe that one size doesn’t fit everyone.', created: 1796999935000 },
  { id: 'pov_67', cat: 'Customisation', text: 'And yes… choosing the prints is the fun part.', created: 1796999934000 },
  { id: 'pov_68', cat: 'Customisation', text: 'One person. One period. But not one-size-fits-all.', created: 1796999933000 },
  { id: 'pov_69', cat: 'Period Care', text: 'It’s perfectly fine to start with one or two pads and see how comfortable they feel.', created: 1796999932000 },
  { id: 'pov_70', cat: 'Period Care', text: 'Yes, cloth pads can be an option for teenagers too.', created: 1796999931000 },
  { id: 'pov_71', cat: 'Period Care', text: 'Pretty printed pads can absolutely be practical period products.', created: 1796999930000 },
  { id: 'pov_72', cat: 'Period Care', text: 'Colour itself isn’t the problem. It’s what goes into producing that colour that matters.', created: 1796999929000 },
  { id: 'pov_73', cat: 'Period Care', text: 'Just fabric doing what fabric does best.', created: 1796999928000 },
  { id: 'pov_74', cat: 'Period Care', text: 'That’s it. No learning curve, no complicated setup.', created: 1796999927000 },
  { id: 'pov_75', cat: 'Period Care', text: 'Periods shouldn’t hurt. Or break the bank.', created: 1796999926000 },
  { id: 'pov_76', cat: 'Period Care', text: 'Menstruation isn’t a luxury. It’s a basic need.', created: 1796999925000 },
  { id: 'pov_77', cat: 'Period Care', text: 'No two women experience the same kind of period.', created: 1796999924000 },
  { id: 'pov_78', cat: 'Period Care', text: 'Changing to reusable isn’t just changing a product. It’s changing a mindset.', created: 1796999923000 },
  { id: 'pov_79', cat: 'Handmade', text: 'They’re made to be used, not just admired!', created: 1796999922000 },
  { id: 'pov_80', cat: 'Sewing', text: 'The prettier the pad stack, the messier the sewing room usually gets.', created: 1796999921000 },
  { id: 'pov_81', cat: 'Sewing', text: 'Behind every neat stack of reusable pads is a sewing room that looks like fabric chaos and questionable life choices.', created: 1796999920000 },
  { id: 'pov_82', cat: 'Sewing', text: 'Making pretty things usually involves making a very impressive mess first.', created: 1796999919000 },
  { id: 'pov_83', cat: 'Sewing', text: 'Measure twice. Cut once. Stare at the fabric for another twenty minutes.', created: 1796999918000 },
  { id: 'pov_84', cat: 'Sewing', text: 'My sewing machine and I have a very healthy relationship. We take turns testing each other’s patience.', created: 1796999917000 },
  { id: 'pov_85', cat: 'Sewing', text: 'The sewing takes minutes. Choosing which fabric to sew takes a committee meeting.', created: 1796999916000 },
  { id: 'pov_86', cat: 'Sewing', text: 'Behind every perfectly sewn pad is a seam ripper that knows too much.', created: 1796999915000 },
  { id: 'pov_87', cat: 'Sewing', text: 'They call it sewing. I call it measuring, cutting, ironing, unpicking and occasionally sewing.', created: 1796999914000 },
  { id: 'pov_88', cat: 'Fabrics', text: 'We’re the reason she has no cupboard space. And absolutely no regrets.', created: 1796999913000 },
  { id: 'pov_89', cat: 'Fabrics', text: 'Buying fabric and using fabric are two entirely different hobbies.', created: 1796999912000 },
  { id: 'pov_90', cat: 'Fabrics', text: 'My fabric cupboard is full. My imagination isn’t.', created: 1796999911000 },
  { id: 'pov_91', cat: 'Fabrics', text: 'I went to buy matching thread. The fabrics had other plans.', created: 1796999910000 },
  { id: 'pov_92', cat: 'Fabrics', text: 'Some people collect memories. I collect fabrics for projects I haven’t imagined yet.', created: 1796999909000 },
  { id: 'pov_93', cat: 'Fabrics', text: 'I don’t buy fabric without a reason. Sometimes I find the reason after buying it.', created: 1796999908000 },
  { id: 'pov_94', cat: 'Accidental Maker', text: 'I made my first pads from things already in my house.', created: 1796999907000 },
  { id: 'pov_95', cat: 'Accidental Maker', text: 'Started with a personal problem. Ended up finding a personal passion.', created: 1796999906000 },
  { id: 'pov_96', cat: 'Accidental Maker', text: 'The rashes eventually stopped. The fabric shopping didn’t.', created: 1796999905000 },
  { id: 'pov_97', cat: 'Accidental Maker', text: 'All I wanted was a rash-free period. How did I end up with a fabric inventory?', created: 1796999904000 },
  { id: 'pov_98', cat: 'Accidental Maker', text: 'I solved one problem and accidentally created a full-time hobby.', created: 1796999903000 },
  { id: 'pov_99', cat: 'Accidental Maker', text: 'It started with a needle and thread. Things escalated.', created: 1796999902000 },
  { id: 'pov_100', cat: 'Accidental Maker', text: 'I didn’t choose the cloth pad life. The cloth pad life chose me.', created: 1796999901000 },
  { id: 'pov_101', cat: 'Accidental Maker', text: 'Nobody warned me that making my own pads would lead to owning an entire fabric library.', created: 1796999900000 },
  { id: 'pov_102', cat: 'Accidental Maker', text: 'I wanted a solution to my period problems. Apparently, I started a business.', created: 1796999899000 },
  { id: 'pov_103', cat: 'Accidental Maker', text: 'It was supposed to be just for me.', created: 1796999898000 },
  { id: 'pov_104', cat: 'Team', text: 'The team when I say I am taking the day off.', created: 1796999897000 },
  { id: 'pov_105', cat: 'Team', text: 'I smooth things out. Sometimes I steam a bit.', created: 1796999896000 },
  { id: 'pov_106', cat: 'Team', text: 'Small, sharp and always where you do not expect us.', created: 1796999895000 },
  { id: 'pov_107', cat: 'Team', text: 'We talk a lot, and we hold everything together.', created: 1796999894000 },
  { id: 'pov_108', cat: 'Team', text: 'I have been the shape of every pad for years.', created: 1796999893000 },
  { id: 'pov_109', cat: 'Team', text: 'Every measurement is a big deal to me.', created: 1796999892000 },
  { id: 'pov_110', cat: 'Team', text: 'Nobody likes seeing me. Everyone needs me.', created: 1796999891000 },
  { id: 'pov_111', cat: 'Team', text: 'Strict, sharp and always missing when you need them.', created: 1796999890000 },
  { id: 'pov_112', cat: 'Team', text: 'Meet the boss. She works when she feels like it.', created: 1796999889000 },
  { id: 'pov_113', cat: 'Team', text: 'Meet the team behind every Wonder Pad.', created: 1796999888000 },
  { id: 'pov_114', cat: 'Handmade', text: 'A day in the life of a pad on its way to a new home.', created: 1796999887000 },
  { id: 'pov_115', cat: 'Handmade', text: 'Wash day, as seen by the pads.', created: 1796999886000 },
  { id: 'pov_116', cat: 'Handmade', text: 'When the customer says ‘I didn’t know cloth pads were this soft.’', created: 1796999885000 },
  { id: 'pov_117', cat: 'Handmade', text: 'How a custom order really happens.', created: 1796999884000 },
  { id: 'pov_118', cat: 'Fabrics', text: 'Not all heroes wear capes. Some make them from leftover fabric.', created: 1796999883000 },
  { id: 'pov_119', cat: 'Fabrics', text: 'And the final rose goes to… the floral print.', created: 1796999882000 },
  { id: 'pov_120', cat: 'Fabrics', text: 'The fabric scraps have called a meeting about what they want to become.', created: 1796999881000 },
  { id: 'pov_121', cat: 'Fabrics', text: 'When the fabric stash sees me walking past the fabric shop.', created: 1796999880000 },
  { id: 'pov_122', cat: 'Sewing', text: 'I said I would only walk her once a day.', created: 1796999879000 },
  { id: 'pov_123', cat: 'Sewing', text: 'Live from the studio: the thread needle sprint.', created: 1796999878000 },
  { id: 'pov_124', cat: 'Sewing', text: 'Something was wrong with that seam, and the seam ripper knew.', created: 1796999877000 },
  { id: 'pov_125', cat: 'Sewing', text: 'Me in a hurry vs me with all the time in the world.', created: 1796999876000 },
  { id: 'pov_126', cat: 'Sewing', text: 'When the bobbin runs out on the very last stitch.', created: 1796999875000 },
  { id: 'pov_127', cat: 'Sewing', text: 'When I look away for one second and the scissors move.', created: 1796999874000 },
  { id: 'pov_128', cat: 'Studio Life', text: 'When I just wanted to trim one thread and now I’m cleaning the whole sewing room.', created: 1796999873000 },
  { id: 'pov_129', cat: 'Studio Life', text: 'When I say I’ll just sew one more pad before bed.', created: 1796999872000 },
  { id: 'pov_130', cat: 'Studio Life', text: 'Same time tomorrow.', created: 1796999871000 },
  { id: 'pov_131', cat: 'Studio Life', text: 'Me at a family dinner, pulling a thread off my sleeve.', created: 1796999870000 },
  { id: 'pov_132', cat: 'Studio Life', text: 'When I sit down for one minute and the to-do list starts whispering.', created: 1796999869000 },
  { id: 'pov_133', cat: 'Studio Life', text: 'Running a handmade business: expectation vs reality.', created: 1796999868000 },
  { id: 'pov_134', cat: 'Studio Life', text: 'Meet the team. (It is all the same person.)', created: 1796999867000 },
  { id: 'pov_135', cat: 'My Journey', text: '10 years of learning, one stitch at a time.', created: 1796999866000 },
  { id: 'pov_136', cat: 'My Journey', text: 'How it started vs how it’s going.', created: 1796999865000 },
  { id: 'pov_137', cat: 'My Journey', text: 'I can’t tell you why you should switch, but I know why I did.', created: 1796999864000 },
  { id: 'pov_138', cat: 'Accidental Maker', text: 'It was supposed to be a DIY project. Things escalated.', created: 1796999863000 },
  { id: 'pov_139', cat: 'Fabrics', text: "I don't collect fabric. I collect future possibilities.", created: 1796999862000 },
  { id: 'pov_140', cat: 'Sewing', text: 'Some days we make beautiful things. Some days we negotiate.', created: 1796999861000 },
  { id: 'pov_141', cat: 'Period Care', text: 'Affordability matters. Period care should never be a luxury.', created: 1796999860000 },
  { id: 'pov_142', cat: 'Handmade', text: 'A little piece of my time, stitched into something useful.', created: 1796999859000 },
  { id: 'pov_143', cat: 'My Journey', text: 'My original target audience was ONE. Me.', created: 1796999858000 }
];

export const CONTENT_BANK_SEED: ContentBankSeedItem[] = [
  {
    text: 'Shorter pad, more absorbent. Longer pad, lighter flow. You choose each one separately.',
    cat: 'Length & Absorbency',
    created: 1796000000000
  },
  {
    text: 'Day 1 is not day 4. Day is not night. So why would one pad do it all?',
    cat: 'Period Care',
    created: 1795999999000
  },
  {
    text: 'We think we have freedom to choose. But can you choose what no one told you existed?',
    cat: 'Choice & Awareness',
    created: 1795999998000
  },
  {
    text: '“Wait… reusable pads actually exist?” Students asked me this, again and again.',
    cat: 'Choice & Awareness',
    created: 1795999997000
  },
  {
    text: 'No minimum order. Start with just one pad and see how it feels.',
    cat: 'Handmade',
    created: 1795999996000
  },
  {
    text: 'Leak-free is a fit thing, not a luck thing.',
    cat: 'Fit & Leaks',
    created: 1795999995000
  },
  {
    text: 'Nobody should promise you a perfect first cycle. An early leak is usually a fit lesson, not a failure.',
    cat: 'Fit & Leaks',
    created: 1795999994000
  },
  {
    text: 'Beginner tip: measure the disposable pad you use now. That length is a good starting point.',
    cat: 'Fit & Leaks',
    created: 1795999993000
  },
  {
    text: 'Get the fit right. Choose your length, absorbency and shape. No minimum order.',
    cat: 'Handmade',
    created: 1795999992000
  },
  {
    text: 'Saying no to plastic is not just carrying cloth shopping bags. Disposable pads are part of the story too. There is no Planet B.',
    cat: 'Planet & Waste',
    created: 1795999991000
  },
  {
    text: 'Should I? Shouldn’t I? We choose our food, clothes and cosmetics with care. Shouldn’t the pad we wear every month get the same care?',
    cat: 'Choice & Awareness',
    created: 1795999990000
  },
  {
    text: 'Being a woman is being beautiful, radiating love, sharing happiness… Also taking care of your reproductive health.',
    cat: 'Period Care',
    created: 1795999989000
  },
  {
    text: 'Buying disposables means wasting money on trash. Wonder Pads Reusables last for years, so you save money every month. Now that’s something to smile about.',
    cat: 'Cost & Savings',
    created: 1795999988000
  },
  {
    text: 'Cloth pads have no chemical gels. Cotton or organic cotton sits against your skin. Try reusables for a more comfortable period.',
    cat: 'Period Care',
    created: 1795999987000
  },
  {
    text: 'Some of us react to disposable pads with irritation. Mine did. That is how Wonder Pads started.',
    cat: 'My Journey',
    created: 1795999986000
  },
  {
    text: 'You don’t have to deal with waste when you use cloth pads. They go in the wash, not in the bin.',
    cat: 'Planet & Waste',
    created: 1795999985000
  },
  {
    text: 'Products available at Wonder Pads Reusables\n\nEveryday use liners\nMenstrual pads (various absorbencies in sizes ranging from 7″–20″)\nPostpartum pads\nIncontinence pads\nInterlabial pads\nFace pads\nBreast pads\nPouches / pad wrappers',
    cat: 'Handmade',
    created: 1795999984000
  },
  {
    text: 'Does a longer pad absorb more?\n\nNot at Wonder Pads. On most pads, the longer it is, the more it absorbs. In my shop, length and absorbency are two separate choices.\n\nSo a shorter pad can be made to absorb more, and a longer pad can be made light or moderate. You decide each one.',
    cat: 'Length & Absorbency',
    created: 1795999983000
  },
  {
    text: 'Why so many pad shapes?\n\nBecause your period is not the same all week. Day and night are different, and so are day 1 and days 3 to 4.\n\nUsing one pad type through the whole period never made sense to me, so you can choose the shape that fits the moment.',
    cat: 'Period Care',
    created: 1795999982000
  },
  {
    text: 'Is there a minimum order?\n\nNo minimum order. You can start with just one pad and see how it feels.\n\nMessage me on WhatsApp and we will sort out the length, absorbency and fabric together.',
    cat: 'Handmade',
    created: 1795999981000
  },
  {
    text: 'How long can my pad be?\n\nFrom 6 to 20 inches. The length is about what fits your body and your day, not just how it looks.\n\nAnd because length and absorbency are separate, a long pad does not have to be a heavy one.',
    cat: 'Length & Absorbency',
    created: 1795999980000
  },
  {
    text: 'Is it normal for my first cloth pad to leak?\n\nIt can be. Most people need a few cycles to find the right length, absorbency and underwear.\n\nStart at home and keep disposables as a backup for the first cycle or two.',
    cat: 'Fit & Leaks',
    created: 1795999979000
  },
  {
    text: 'How often should I change a cloth pad?\n\nA common guide is every 4 to 6 hours. On heavy flow days, every 2 to 4 hours.\n\nChange sooner if the pad feels full. Changing too late is one of the usual reasons for a leak.',
    cat: 'Period Care',
    created: 1795999978000
  },
  {
    text: 'How many pads do I need to start?\n\nA starter stash is 10 to 12 pads.\n\nInside that, 3 to 4 heavy pads plus 1 to 2 overnight pads is a good mix.',
    cat: 'Period Care',
    created: 1795999977000
  },
  {
    text: 'How do I wash my cloth pads?\n\nCold rinse first, then wash with normal detergent. No fabric softener and no bleach. Dry them fully.\n\nNew pads: wash them once or twice before the first wear.',
    cat: 'Care & Washing',
    created: 1795999976000
  },
  {
    text: 'What are Moderate and Heavy pads made of?\n\nA super absorbent organic bamboo fleece core and a black softshell fleece waterproof backer.\n\nOn top, you choose a printed cotton or organic cotton topper.',
    cat: 'Fabrics',
    created: 1795999975000
  },
  {
    text: 'Why does my cloth pad leak?\n\n1. Too short or too light. Match the pad to your heaviest usual need, not your lightest day.\n2. Changed too late. Every 4 to 6 hours is a common guide.\n3. Your underwear. Snug, well-fitting cotton usually works best.',
    cat: 'Fit & Leaks',
    created: 1795999974000
  },
  {
    text: 'Before you blame the pad\n\n✓ Did I wash the pad once or twice before wearing it?\n✓ Is the length right for my heaviest usual day?\n✓ Is my underwear snug, and is the snap fastened firmly?',
    cat: 'Fit & Leaks',
    created: 1795999973000
  },
  {
    text: 'How much are the pads?\n\nLiner: $5.50\nLight: $8.00\nRegular / Moderate: $11.00\nHeavy (9 to 14 inches): $14.00\nExtra long heavy (15 to 20 inches): $1 per inch',
    cat: 'Handmade',
    created: 1795999972000
  },
  {
    text: 'Where do disposable pads end up?\n\n1. Landfill\n2. Burning\n3. Open dumps\n4. Clogged drains\nCloth pads skip all four. They go in the wash.',
    cat: 'Planet & Waste',
    created: 1795999971000
  },
  {
    text: 'What is a cloth pad?\n\nJust like a disposable pad, except you wash and reuse it. That saves money and creates less waste.\n\nMine are handmade in Singapore, with the length, absorbency and fabric you choose.',
    cat: 'Period Care',
    created: 1795999970000
  },
  {
    text: 'Is a cloth pad hygienic?\n\nYes, when it is washed well, dried well and stored properly.\n\nThe routine is simple: cold rinse, wash with normal detergent, no fabric softener, no bleach, then dry fully.',
    cat: 'Care & Washing',
    created: 1795999969000
  },
  {
    text: 'How long can I reuse a pad?\n\nFor years, with good care. That is why cloth pads save you money every month.\n\nWash them well, dry them fully, and they keep going.',
    cat: 'Cost & Savings',
    created: 1795999968000
  },
  {
    text: "Which holds more, the long pad or the short one?\n\nTrick question. You can't tell from the length.\n\nLength is how far a pad reaches. Absorbency is how much it can hold.",
    cat: 'Length & Absorbency',
    created: 1795999967000
  },
  {
    text: 'Longer isn’t always safer. Length is reach. Absorbency is capacity. A good pad needs both to suit you.',
    cat: 'Length & Absorbency',
    created: 1795999966000
  },
  {
    text: 'Where does your pad leak?\n\n1. Front or back? Try more length.\n2. Through the middle? Try more absorbency.\n3. Out the sides? Look at shape and fit.\nA rule of thumb, not a diagnosis.',
    cat: 'Length & Absorbency',
    created: 1795999965000
  },
  {
    text: 'One size fits all never fit anyone’s period. So I make yours around you.',
    cat: 'Period Care',
    created: 1795999964000
  },
  {
    text: 'Do you and your best friend have the exact same period?\n\nSame flow, same cramps, same everything? Didn’t think so.\n\nSo why are we all using the same pad?',
    cat: 'Period Care',
    created: 1795999963000
  },
  {
    text: 'The pad that saved your friend might not be the one for you. And that is completely fine.',
    cat: 'Period Care',
    created: 1795999962000
  },
  {
    text: 'How does a custom pad get made?\n\n1. Message me about your flow and your day.\n2. Choose length, shape and absorbency.\n3. Pick a topper: printed cotton or organic solid cotton.\n4. I make it by hand and send it to you.',
    cat: 'Handmade',
    created: 1795999961000
  },
  {
    text: 'Every pad is chosen, cut, layered, stitched and checked. One at a time, by me.',
    cat: 'Handmade',
    created: 1795999960000
  },
  {
    text: 'Handmade takes time, not just a few minutes. Thank you for waiting for a pad made to fit you.',
    cat: 'Handmade',
    created: 1795999959000
  },
  {
    text: '“It is so pretty. I can’t use it!”\n\nI hear this a lot, and I understand.\n\nBut something useful can also bring a little joy. The print is part of what makes your pad feel like yours.',
    cat: 'Fabrics',
    created: 1795999958000
  },
  {
    text: 'My fabric stash has officially taken over the sewing room. Every time I say I have enough, a print I can’t live without turns up.',
    cat: 'Fabrics',
    created: 1795999957000
  },
  {
    text: 'What is a topper?\n\nIt’s the layer against your skin. Choose printed cotton, or ask about organic solid cotton options.\n\nEvery topper fabric gets a water-only wash before I sew it.',
    cat: 'Fabrics',
    created: 1795999956000
  },
  {
    text: 'A choice is only a choice when you know what’s on the table.',
    cat: 'Choice & Awareness',
    created: 1795999955000
  },
  {
    text: 'Who decided what “normal” period care looks like? Normal is just whatever we got used to.',
    cat: 'Choice & Awareness',
    created: 1795999954000
  },
  {
    text: 'If you can choose your outfit, why not your pad? Fabric, size and wing style. All yours to pick.',
    cat: 'Choice & Awareness',
    created: 1795999953000
  },
  {
    text: 'You don’t have to throw out every disposable pad tomorrow. Start with one cloth pad on a day you’re at home.',
    cat: 'Switching to Cloth',
    created: 1795999952000
  },
  {
    text: 'Sustainable doesn’t mean perfect. Cloth some days, disposable on others. A choice you can keep making is what counts.',
    cat: 'Switching to Cloth',
    created: 1795999951000
  },
  {
    text: 'What would your first step be?\n\nSome people use cloth only at home. Some only overnight. Some, a mix of everything.\n\nAll of it counts. Tell me yours in the comments.',
    cat: 'Switching to Cloth',
    created: 1795999950000
  },
  {
    text: 'A bin full of used pads, or a bin full of money?',
    cat: 'Cost & Savings',
    created: 1795999949000
  },
  {
    text: 'Aren’t cloth pads expensive?\n\nThe first purchase costs more than a pack of disposables. I get that it can feel like a lot at once.\n\nDisposables are a cost you pay again and again. Start with one or two, and see.',
    cat: 'Cost & Savings',
    created: 1795999948000
  },
  {
    text: 'A pack of disposables every month adds up, and never stops. Do your own sums.',
    cat: 'Cost & Savings',
    created: 1795999947000
  },
  {
    text: 'Your period at 25 isn’t your period at 45. Your pads can change too.',
    cat: 'Period Care',
    created: 1795999946000
  },
  {
    text: 'Same pads. Same week. Completely different periods.',
    cat: 'Period Care',
    created: 1795999945000
  },
  {
    text: 'Has your flow changed over the years?\n\nNeeds shift through different seasons of life.\n\nA flexible set of liners and pads can follow you through them. Tell me what has changed and we will work it out.',
    cat: 'Period Care',
    created: 1795999944000
  },
  {
    text: 'One little liner, so many different days. Spotting, very light days, backup for a cup.',
    cat: 'Period Care',
    created: 1795999943000
  },
  {
    text: 'What can one liner do?\n\n• Everyday discharge\n• Spotting\n• Very light days\n• Backup for a cup\nAnd it washes in a moment.',
    cat: 'Period Care',
    created: 1795999942000
  },
  {
    text: 'The easiest first step into reusables might not be a pad at all. Try a liner.',
    cat: 'Period Care',
    created: 1795999941000
  },
  {
    text: 'It’s midnight, the machine is still humming, and your order is almost done.',
    cat: 'My Journey',
    created: 1795999940000
  },
  {
    text: 'When you reorder, a small maker does a little happy dance. Thank you for coming back.',
    cat: 'My Journey',
    created: 1795999939000
  },
  {
    text: 'Each parcel leaves with a small piece of me inside it.',
    cat: 'My Journey',
    created: 1795999938000
  },
  {
    text: 'Quiz 1: Which holds more, a long pad or a short one?\n\nA) The long pad, always\nB) The short pad, always\nC) You can’t tell from length alone\n\nAnswer: C. Length is how far a pad reaches. Absorbency is how much it can hold. A long pad with light absorbency can still soak through.',
    cat: 'Quiz',
    created: 1795999937000
  },
  {
    text: 'Quiz 2: Your pad leaks out the front or back. What do you look at first?\n\nA) Absorbency\nB) Length\nC) The detergent\n\nAnswer: B. Front or back usually points to length, because the pad isn’t reaching far enough. A rule of thumb, not a diagnosis.',
    cat: 'Quiz',
    created: 1795999936000
  },
  {
    text: 'Quiz 3: Which one should you skip when washing cloth pads?\n\nA) A cold rinse first\nB) Fabric softener\nC) Normal detergent\n\nAnswer: B. No fabric softener and no bleach. Cold rinse, wash with normal detergent, then dry fully.',
    cat: 'Quiz',
    created: 1795999935000
  },
  {
    text: 'Quiz 4: True or false: you have to switch every pad at once.\n\nA) True\nB) False\n\nAnswer: B. False. Start with one cloth pad on a day you’re at home, and build up slowly. All of it counts.',
    cat: 'Quiz',
    created: 1795999934000
  },
  {
    text: 'Quiz 5: What is the minimum order at Wonder Pads?\n\nA) A full set\nB) Five pads\nC) There isn’t one\n\nAnswer: C. No minimum order. Start with just one pad and see how it feels. Message me on WhatsApp.',
    cat: 'Quiz',
    created: 1795999933000
  }
];

function normalizeQuoteText(text: string): string {
  return (text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function buildInitialContentBankQuotes(): ContentBankQuote[] {
  const baseQuotes: ContentBankQuote[] = CONTENT_BANK_SEED.map((s, i) => ({
    id: s.id ?? `s${i}`,
    text: s.text,
    cat: s.cat,
    created: s.created,
    used: false,
    fav: false
  }));
  const povQuotes: ContentBankQuote[] = POV_CONTENT_BANK_SEED.map((s, i) => ({
    id: s.id ?? `pov_${i + 1}`,
    text: s.text,
    cat: s.cat,
    created: s.created,
    used: false,
    fav: false
  }));
  return [...povQuotes, ...baseQuotes].sort((a, b) => (b.created || 0) - (a.created || 0));
}

export function loadContentBankQuotes(): ContentBankQuote[] {
  try {
    const raw = localStorage.getItem(CONTENT_BANK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const storedVersion = localStorage.getItem(CONTENT_BANK_SEED_VERSION_KEY);
        if (storedVersion !== CURRENT_CONTENT_BANK_SEED_VERSION) {
          const existingIds = new Set(parsed.map((q) => q?.id).filter(Boolean));
          const existingTexts = new Set(
            parsed.map((q) => normalizeQuoteText(q?.text || '')).filter(Boolean)
          );
          const additions: ContentBankQuote[] = [];
          POV_CONTENT_BANK_SEED.forEach((s, i) => {
            const id = s.id ?? `pov_${i + 1}`;
            const norm = normalizeQuoteText(s.text);
            if (!existingIds.has(id) && !existingTexts.has(norm)) {
              additions.push({
                id,
                text: s.text,
                cat: s.cat,
                created: s.created,
                used: false,
                fav: false
              });
              existingIds.add(id);
              existingTexts.add(norm);
            }
          });
          const merged = [...parsed, ...additions].sort(
            (a, b) => (b.created || 0) - (a.created || 0)
          );
          if (additions.length > 0) {
            saveContentBankQuotes(merged);
          }
          localStorage.setItem(CONTENT_BANK_SEED_VERSION_KEY, CURRENT_CONTENT_BANK_SEED_VERSION);
          return merged;
        }
        return [...parsed].sort((a, b) => (b.created || 0) - (a.created || 0));
      }
    }
  } catch {
    // ignore storage errors
  }
  const initial = buildInitialContentBankQuotes();
  saveContentBankQuotes(initial);
  try {
    localStorage.setItem(CONTENT_BANK_SEED_VERSION_KEY, CURRENT_CONTENT_BANK_SEED_VERSION);
  } catch {
    // ignore storage errors
  }
  return initial;
}

export function saveContentBankQuotes(quotes: ContentBankQuote[]): boolean {
  try {
    localStorage.setItem(CONTENT_BANK_STORAGE_KEY, JSON.stringify(quotes));
    return true;
  } catch {
    return false;
  }
}
