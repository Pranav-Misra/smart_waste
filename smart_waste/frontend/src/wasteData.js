// ─────────────────────────────────────────────────────────────────────────────
// wasteData.js  –  Waste category definitions + comprehensive ImageNet mappings
// ─────────────────────────────────────────────────────────────────────────────

export const WASTE_CATEGORIES = {
  Plastic: {
    id: 'plastic', label: 'Plastic', recyclable: true, badge: 'green', icon: '🧴',
    pricePerKg: '₹ 8 – 25', carbonSaved: 1.5, rewardPoints: 15,
    instructions: [
      'Rinse the item to remove food residue.',
      'Check the resin code (bottom) — #1 PET and #2 HDPE are most accepted.',
      'Flatten bottles to save space.',
      'Place in the dry / blue recycling bin.',
    ],
    impact: 'Recycling 1 kg of plastic saves ~1.5 kg CO₂ and prevents ocean pollution.',
  },
  Paper: {
    id: 'paper', label: 'Paper', recyclable: true, badge: 'green', icon: '📄',
    pricePerKg: '₹ 5 – 12', carbonSaved: 1.0, rewardPoints: 10,
    instructions: [
      'Keep paper dry — wet paper cannot be recycled.',
      'Remove staples and plastic windows from envelopes.',
      'Do not include wax-coated or food-soiled paper.',
      'Bundle neatly and place in the recycling bin.',
    ],
    impact: 'Recycling 1 tonne of paper saves 17 trees and 26,500 litres of water.',
  },
  Cardboard: {
    id: 'cardboard', label: 'Cardboard', recyclable: true, badge: 'green', icon: '📦',
    pricePerKg: '₹ 4 – 10', carbonSaved: 0.9, rewardPoints: 10,
    instructions: [
      'Break boxes flat to save space.',
      'Remove tape, staples, and Styrofoam inserts.',
      'Keep dry — wet cardboard degrades quality.',
    ],
    impact: 'Cardboard is one of the most recyclable materials — over 70% is recovered globally.',
  },
  Glass: {
    id: 'glass', label: 'Glass', recyclable: true, badge: 'green', icon: '🫙',
    pricePerKg: '₹ 2 – 6', carbonSaved: 0.3, rewardPoints: 8,
    instructions: [
      'Rinse thoroughly before recycling.',
      'Wrap broken glass safely in newspaper first.',
      'Separate by color if your local plant requires it.',
    ],
    impact: 'Glass can be recycled indefinitely without any loss in purity or quality.',
  },
  Metal: {
    id: 'metal', label: 'Metal', recyclable: true, badge: 'green', icon: '🥫',
    pricePerKg: '₹ 20 – 60', carbonSaved: 4.0, rewardPoints: 20,
    instructions: [
      'Rinse cans to remove food residue.',
      'Do not crush aluminium cans — it makes sorting harder.',
      'Collect together in a dry bag for the scrap dealer.',
    ],
    impact: 'Recycling aluminium uses 95% less energy than producing it from raw ore.',
  },
  Organic: {
    id: 'organic', label: 'Organic / Biodegradable', recyclable: false, badge: 'red', icon: '🍃',
    pricePerKg: '₹ 0 – 2', carbonSaved: 0.2, rewardPoints: 5,
    instructions: [
      'Separate from dry waste at source.',
      'Use a dedicated green bin for wet/organic waste.',
      'Compost at home — peels, coffee grounds, eggshells.',
    ],
    impact: 'Composting organic waste reduces methane from landfills and enriches soil.',
  },
  EWaste: {
    id: 'ewaste', label: 'E-Waste', recyclable: true, badge: 'blue', icon: '💻',
    pricePerKg: '₹ 30 – 150', carbonSaved: 20.0, rewardPoints: 50,
    instructions: [
      'Never throw electronics in regular bins.',
      'Take to an authorized e-waste collection point.',
      'Remove batteries before dropping off if possible.',
      'Look for OEM take-back programs (Dell, HP, Apple, etc.).',
    ],
    impact: 'E-waste contains gold, silver, and copper recoverable at far lower energy than mining.',
  },
  Other: {
    id: 'other', label: 'Non-Recyclable / Other', recyclable: false, badge: 'red', icon: '🗑️',
    pricePerKg: '₹ 0', carbonSaved: 0, rewardPoints: 0,
    instructions: [
      'Dispose in the general / black waste bin.',
      'Avoid single-use items to reduce this waste type.',
      'Check with your local authority for special disposal options.',
    ],
    impact: 'Minimise this waste by choosing reusable alternatives wherever possible.',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Comprehensive ImageNet 1000-class → Waste Category mapping
// MobileNet returns these exact class name strings (lowercase checked)
// ─────────────────────────────────────────────────────────────────────────────
export const IMAGENET_MAP = [
  // ── PLASTIC ──────────────────────────────────────────────────────────────
  { keys: ['water bottle','plastic bag','pill bottle','milk can','bucket','tub','measuring cup',
           'soap dispenser','lotion','sunscreen','shampoo','detergent','bleach','tupperware',
           'food container','straw','disposable','cup','foam','styrofoam','bubble wrap',
           'cling wrap','pvc','polythene','nalgene','jerrycan','canteen','thermos',
           'lunch box','bento','squeeze bottle','spray bottle','trigger','pump'], cat: 'Plastic' },

  // ── PAPER ─────────────────────────────────────────────────────────────────
  { keys: ['newspaper','envelope','book jacket','crossword puzzle','comic book','menu',
           'packet','paper towel','tissue','toilet paper','napkin','receipt','invoice',
           'brochure','flyer','pamphlet','magazine','journal','letter','note','notebook',
           'sketchbook','pad','ream','stationery','label','tag','wrapping paper',
           'origami'], cat: 'Paper' },

  // ── CARDBOARD ─────────────────────────────────────────────────────────────
  { keys: ['carton','cardboard','shipping container','mailbox','chest','crate','pallet',
           'moving box','cereal box','pizza box','egg carton','shoe box','corrugated',
           'package','parcel','box','mailer','tube'], cat: 'Cardboard' },

  // ── GLASS ─────────────────────────────────────────────────────────────────
  { keys: ['wine bottle','beer bottle','pop bottle','whiskey jug','pitcher','beaker',
           'vase','medicine chest','lab coat','wine glass','cocktail glass','goblet',
           'shot glass','mason jar','jam jar','pickle jar','sauce bottle','perfume bottle',
           'cologne','decanter','carafe','flask','test tube','petri dish','lens',
           'mirror','windowpane','glass'], cat: 'Glass' },

  // ── METAL ─────────────────────────────────────────────────────────────────
  { keys: ['can opener','corkscrew','tin','steel drum','nail','screw','lock','chain',
           'frying pan','ladle','spatula','ice pick','knife','cleaver','spoon','fork',
           'colander','pot','pan','wok','kettle','toaster','iron','wrench','hammer',
           'screwdriver','pliers','saw','drill','hinge','bolt','nut','washer','rivet',
           'coin','medal','trophy','tin can','aluminum can','beer can','soda can',
           'food can','paint can','aerosol','hairspray','deodorant','lighter','foil',
           'copper wire','pipe'], cat: 'Metal' },

  // ── ORGANIC / BIODEGRADABLE ───────────────────────────────────────────────
  { keys: ['banana','apple','orange','lemon','strawberry','fig','pineapple','pomegranate',
           'mushroom','broccoli','cauliflower','cucumber','artichoke','ear of corn',
           'acorn','leaf','hay','daisy','sunflower','rapeseed','mango','papaya',
           'guava','watermelon','cantaloupe','grape','cherry','peach','plum','pear',
           'avocado','coconut','kiwi','lime','grapefruit','blueberry','raspberry',
           'blackberry','tomato','potato','carrot','onion','garlic','ginger','pepper',
           'chili','eggplant','zucchini','squash','pumpkin','lettuce','spinach',
           'cabbage','kale','celery','radish','turnip','beet','corn','rice','wheat',
           'bread','loaf','baguette','croissant','muffin','cake','pastry','cookie',
           'egg','egg shell','coffee','tea','compost','food waste','leftover',
           'grass','wood','twig','bark','flower','petal','soil','dirt'], cat: 'Organic' },

  // ── E-WASTE ───────────────────────────────────────────────────────────────
  { keys: ['laptop','notebook','computer keyboard','computer mouse','monitor','television',
           'remote control','mobile phone','cellular telephone','ipod','modem','router',
           'hard disc','hard drive','headphone','earphone','loudspeaker','projector',
           'joystick','game controller','slot machine','cd player','radio','cassette',
           'tape player','vcr','dvd','blu-ray','printer','scanner','photocopier','fax',
           'telephone','answering machine','pager','calculator','camera','camcorder',
           'tripod','flash','microphone','amplifier','synthesizer','circuit board',
           'cpu','gpu','ram','motherboard','power supply','usb','charger','adapter',
           'battery','solar cell','oscilloscope','multimeter','electric fan','hair dryer',
           'vacuum cleaner','washing machine','refrigerator','air conditioner',
           'microwave','oven','dishwasher','blender','mixer','rice cooker','waffle iron',
           'sandwich maker','watch','smartwatch','fitbit','tablet','ipad','kindle',
           'e-reader','drone','robot','electric motor','generator','transformer',
           'wire','cable','ethernet','hdmi','vga'], cat: 'EWaste' },

  // ── OTHER ─────────────────────────────────────────────────────────────────
  { keys: ['diaper','sanitary','ceramic','mirror','rubber','foam','sponge','pen','marker',
           'crayon','rubber band','tape','adhesive','glue','eraser','clothespin',
           'button','zipper','velcro','bandage','cotton ball','q-tip','toothbrush',
           'razor','blade','shaving'], cat: 'Other' },
];

/**
 * Map a raw MobileNet prediction label to a waste category key.
 */
export function labelToCategory(label) {
  const lower = label.toLowerCase();
  for (const entry of IMAGENET_MAP) {
    if (entry.keys.some(k => lower.includes(k))) return entry.cat;
  }
  return null;
}
