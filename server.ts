import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI instance
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY not found in environment variables. Falling back to rule-based party engine.');
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

// Helper: Fallback party plan generator when offline or API key is not present
function generateFallbackPlan(params: {
  partyType: string;
  theme: string;
  budget: number;
  guestCount: number;
  eventDate?: string;
  dietary?: string;
  vibe?: string;
  specialRequests?: string;
}) {
  const { partyType, theme, budget, guestCount, eventDate, dietary, vibe, specialRequests } = params;
  const count = Math.max(1, guestCount || 20);
  const targetBudget = budget || (count > 60 ? 1800 : count > 30 ? 850 : 280);
  
  const textCheck = `${partyType || ''} ${theme || ''} ${specialRequests || ''}`.toLowerCase();
  const isKids = textCheck.includes('kid') || textCheck.includes('children') || textCheck.includes('superhero');
  const isCorporate = textCheck.includes('corporate') || textCheck.includes('team') || textCheck.includes('professional') || textCheck.includes('summit');
  const isWedding = textCheck.includes('wedding') || textCheck.includes('reception') || textCheck.includes('garden/outdoor') || textCheck.includes('outdoor wedding');
  const isTropical = textCheck.includes('tropical') || textCheck.includes('luau');
  const isBirthday = textCheck.includes('birthday');

  // Realistic quantities
  const plateCount = Math.ceil(count * 1.5);
  const cupCount = Math.ceil(count * 2);
  const napkinCount = Math.ceil(count * 3);
  const iceBags = Math.max(2, Math.ceil(count / 8));

  let items: any[] = [];
  let summary = '';
  let themeDescription = '';
  let prepTimeline: any[] = [];
  let proTips: string[] = [];

  if (isKids) {
    // Scenario 1: Children's Birthday Party (Superhero)
    items = [
      {
        id: 'kid-f-1',
        name: 'Cymbal Kitchen Crispy Chicken Tenders & Honey Mustard Party Tray',
        category: 'Food & Refreshments',
        brand: 'Cymbal Kitchen',
        unitPrice: 24.99,
        quantity: Math.max(1, Math.ceil(count / 12)),
        unit: 'party platters',
        estimatedTotal: 24.99 * Math.max(1, Math.ceil(count / 12)),
        description: 'Golden crispy 100% white meat chicken breast tenders with dipping sauces.',
        tags: ['Kid Favorite', 'Hot & Ready'],
        isEssential: true,
        dietaryFlags: ['Nut-Free'],
        sku: 'CYM-KD-101',
      },
      {
        id: 'kid-f-2',
        name: 'Cymbal Fresh Fruit Snack Pouches & Sweet Apple Slices (15-pack)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Fresh',
        unitPrice: 12.99,
        quantity: Math.max(1, Math.ceil(count / 15)),
        unit: 'boxes (15ct)',
        estimatedTotal: 12.99 * Math.max(1, Math.ceil(count / 15)),
        description: 'Nutritious pre-portioned organic fruit purée pouches and crisp apple wedges.',
        tags: ['Organic', 'Kid Friendly'],
        isEssential: true,
        dietaryFlags: ['Vegan', 'Gluten-Free', 'Nut-Free'],
        sku: 'CYM-KD-102',
      },
      {
        id: 'kid-f-3',
        name: 'Cymbal Bakery Superhero Comic Emblem Birthday Cupcake Platter (24ct)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Bakery',
        unitPrice: 22.5,
        quantity: 1,
        unit: 'platter (24ct)',
        estimatedTotal: 22.5,
        description: 'Vibrant blue, red, and yellow frosted vanilla & chocolate cupcakes with superhero shields.',
        tags: ['Themed Bakery', 'Birthday Highlight'],
        isEssential: true,
        dietaryFlags: ['Nut-Aware'],
        sku: 'CYM-KD-103',
      },
      {
        id: 'kid-d-1',
        name: 'Cymbal Kids 100% Real Apple & Berry Juice Boxes (32-pack)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Kids',
        unitPrice: 14.29,
        quantity: Math.max(1, Math.ceil(count / 16)),
        unit: 'cases (32ct)',
        estimatedTotal: 14.29 * Math.max(1, Math.ceil(count / 16)),
        description: '100% real fruit juice with no added sugar, Vitamin C boosted, spill-proof straws.',
        tags: ['100% Juice', 'No Added Sugar'],
        isEssential: true,
        dietaryFlags: ['Gluten-Free', 'Vegan'],
        sku: 'CYM-KD-201',
      },
      {
        id: 'kid-d-2',
        name: 'Cymbal Sparkling Natural Fruit Water Cans for Parents & Kids (12-pack)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Sparkling',
        unitPrice: 7.99,
        quantity: 2,
        unit: '12-packs',
        estimatedTotal: 15.98,
        description: 'Lightly flavored raspberry-lime sparkling spring water.',
        tags: ['Zero Sugar', 'Family Drink'],
        isEssential: false,
        dietaryFlags: ['Vegan'],
        sku: 'CYM-KD-202',
      },
      {
        id: 'kid-t-1',
        name: 'Cymbal Celebrations Superhero Action Plates & Napkins Kit (30ct)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Celebrations',
        unitPrice: 15.99,
        quantity: 1,
        unit: 'party combo kit',
        estimatedTotal: 15.99,
        description: 'Sturdy leak-proof superhero illustrated dinner plates and 3-ply lunch napkins.',
        tags: ['Theme Match', 'Heavy Duty'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-KD-301',
      },
      {
        id: 'kid-t-2',
        name: 'Cymbal Party Superhero Cape & Mask Favor Kit (15ct)',
        category: 'Entertainment & Favors',
        brand: 'Cymbal Party',
        unitPrice: 22.0,
        quantity: Math.max(1, Math.ceil(count / 15)),
        unit: 'boxes (15ct)',
        estimatedTotal: 22.0 * Math.max(1, Math.ceil(count / 15)),
        description: 'Satin superhero party capes with matching felt eye masks for instant dress-up fun.',
        tags: ['Party Favors', 'Interactive'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-KD-302',
      },
      {
        id: 'kid-t-3',
        name: 'Cymbal Party Superhero Balloon Garland & Happy Birthday Banner',
        category: 'Tableware & Decor',
        brand: 'Cymbal Party',
        unitPrice: 16.5,
        quantity: 1,
        unit: 'kit',
        estimatedTotal: 16.5,
        description: 'Easy-inflate superhero balloon arch kit with foil lightning bolts and birthday banner.',
        tags: ['Easy Setup', 'Photo Backdrop'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-KD-303',
      },
      {
        id: 'kid-e-1',
        name: 'Cymbal Pure Triple-Filtered Party Ice Cubes (10 lb bag)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Pure Ice',
        unitPrice: 3.99,
        quantity: 2,
        unit: 'bags (10lb)',
        estimatedTotal: 7.98,
        description: 'Clean ice for keeping juice boxes and sodas chilled in party tubs.',
        tags: ['Essential'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-401',
      },
      {
        id: 'kid-e-2',
        name: 'Cymbal Clean Anti-Bacterial Hand & Surface Wet Wipes (3-pack)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Clean',
        unitPrice: 6.49,
        quantity: 1,
        unit: 'pack of 3',
        estimatedTotal: 6.49,
        description: 'Gentle plant-based cleansing wipes for sticky superhero fingers and quick spill cleanup.',
        tags: ['Must-Have For Kids'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-402',
      },
      {
        id: 'kid-e-3',
        name: 'Cymbal Clean Heavy-Duty Drawstring Party Clean-Up Trash Bags',
        category: 'Essentials & Ice',
        brand: 'Cymbal Clean',
        unitPrice: 5.99,
        quantity: 1,
        unit: 'box',
        estimatedTotal: 5.99,
        description: 'Durable tear-resistant cleanup bags for wrapping paper and juice box disposal.',
        tags: ['Quick Cleanup'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-403',
      },
    ];

    summary = `Curated CymbalMart Children's Superhero Birthday Party shopping plan for ${count} kids and families.`;
    themeDescription = `An action-packed Superhero adventure with themed cupcakes, 100% juice boxes, chicken tender party platters, dress-up capes & masks, and quick-clean essentials.`;
    prepTimeline = [
      { timeWindow: '3 Days Before', task: `Order CymbalMart delivery for Saturday morning and confirm ${count} kids RSVP count`, category: 'Planning' },
      { timeWindow: '1 Day Before', task: 'Assemble superhero favor bags with capes and masks; chill juice boxes', category: 'Prep' },
      { timeWindow: '1 Hour Before', task: 'Hang superhero balloon banner, set up cupcake display, and ice juice cooler', category: 'Host Ready' },
      { timeWindow: 'During Party', task: 'Conduct superhero obstacle games, serve chicken tenders and birthday cupcakes!', category: 'Enjoy' },
    ];
    proTips = [
      `Pre-open juice box straw wraps to prevent lines of waiting kids at refreshment time.`,
      `Place the superhero cape favor station right at the entrance so kids dress up as soon as they arrive.`,
      `Keep wet wipes on both ends of the food table for quick frosting cleanup before games.`,
    ];
  } else if (isCorporate) {
    // Scenario 2: Corporate Team Building Event (Professional, 50 guests)
    items = [
      {
        id: 'corp-f-1',
        name: 'Cymbal Executive Gourmet Artisan Wrap & Deli Sandwich Platter (Serves 50)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Kitchen',
        unitPrice: 185.0,
        quantity: 2,
        unit: 'catering platters',
        estimatedTotal: 370.0,
        description: 'Assorted roast turkey avocado, smoked ham & swiss, caprese pesto, and grilled veggie wraps.',
        tags: ['Corporate Catering', 'Executive Tier'],
        isEssential: true,
        dietaryFlags: ['GF & Vegan Options Included'],
        sku: 'CYM-CP-101',
      },
      {
        id: 'corp-f-2',
        name: 'Cymbal Select European Artisan Cheese & Mediterranean Charcuterie Board',
        category: 'Food & Refreshments',
        brand: 'Cymbal Select',
        unitPrice: 65.0,
        quantity: 2,
        unit: 'boards',
        estimatedTotal: 130.0,
        description: 'Aged manchego, brie, prosciutto, artisan crackers, kalamata olives, dried figs, and grapes.',
        tags: ['Upscale Grazing', 'Crowd Pleaser'],
        isEssential: true,
        dietaryFlags: ['Vegetarian Friendly'],
        sku: 'CYM-CP-102',
      },
      {
        id: 'corp-f-3',
        name: 'Cymbal Bakery Signature Executive Cookie & Brownie Bites Platter (60ct)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Bakery',
        unitPrice: 38.0,
        quantity: 2,
        unit: 'platters',
        estimatedTotal: 76.0,
        description: 'Decadent sea salt chocolate chunk cookies, fudgy espresso brownie bites, and raspberry bars.',
        tags: ['Dessert Tier', 'Bakery Fresh'],
        isEssential: true,
        dietaryFlags: ['Nut-Aware'],
        sku: 'CYM-CP-103',
      },
      {
        id: 'corp-d-1',
        name: 'Cymbal Fresh Cold Brew Coffee & Hot Artisan Tea Self-Serve Dispensers (5 Gallons)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Fresh',
        unitPrice: 48.0,
        quantity: 2,
        unit: 'dispensers (2.5 gal)',
        estimatedTotal: 96.0,
        description: 'Smooth Colombian cold brew coffee and Earl Grey tea with oat milk, dairy creamers, and sweeteners.',
        tags: ['Productivity Boost', 'Hot & Cold'],
        isEssential: true,
        dietaryFlags: ['Dairy & Oat Milk'],
        sku: 'CYM-CP-201',
      },
      {
        id: 'corp-d-2',
        name: 'Cymbal Sparkling Flavored Mineral Water Variety Cans (72-pack / 3 cases)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Sparkling',
        unitPrice: 21.99,
        quantity: 3,
        unit: '24-can cases',
        estimatedTotal: 65.97,
        description: 'Grapefruit, lime, and cucumber sparkling waters for refreshing all-day team hydration.',
        tags: ['Zero Calorie', 'All-Day Drink'],
        isEssential: true,
        dietaryFlags: ['Vegan', 'Sugar-Free'],
        sku: 'CYM-CP-202',
      },
      {
        id: 'corp-t-1',
        name: 'Cymbal Eco Premium Sugarcane Fiber Heavy-Duty Plates & Cutlery Sets (100ct)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Eco',
        unitPrice: 28.5,
        quantity: 1,
        unit: 'box (100 sets)',
        estimatedTotal: 28.5,
        description: 'High-end compostable bagasse plates with plant-starch birch-feel forks and knives.',
        tags: ['100% Compostable', 'Professional'],
        isEssential: true,
        dietaryFlags: ['Eco-Certified'],
        sku: 'CYM-CP-301',
      },
      {
        id: 'corp-t-2',
        name: 'Cymbal Office Team Facilitation Sticky Easel Pads, Markers & Name Badges',
        category: 'Entertainment & Favors',
        brand: 'Cymbal Office',
        unitPrice: 34.0,
        quantity: 1,
        unit: 'facilitation kit',
        estimatedTotal: 34.0,
        description: 'Flip-chart easel sticky pads, dry erase markers, workshop breakout stickies, and magnetic badges.',
        tags: ['Workshop Essential', 'Team Building'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-CP-302',
      },
      {
        id: 'corp-e-1',
        name: 'Cymbal Pure Triple-Filtered Ice Supply (5x 10lb bags)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Pure Ice',
        unitPrice: 3.99,
        quantity: 5,
        unit: 'bags (10lb)',
        estimatedTotal: 19.95,
        description: 'Pure ice for cold brew station and sparkling water tubs for 50 attendees.',
        tags: ['Essential Supply'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-401',
      },
      {
        id: 'corp-e-2',
        name: 'Cymbal Clean Office Event Heavy-Duty Trash & Recycling Liners',
        category: 'Essentials & Ice',
        brand: 'Cymbal Clean',
        unitPrice: 8.99,
        quantity: 1,
        unit: 'pack',
        estimatedTotal: 8.99,
        description: 'Large commercial recycling and waste liners for clean conference space handoff.',
        tags: ['Facility Clean'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-403',
      },
    ];

    summary = `Executive CymbalMart corporate catering and team summit plan calibrated for ${count} professionals.`;
    themeDescription = `A polished, professional team event setup featuring executive deli wraps, artisan grazing boards, self-serve cold brew & sparkling waters, eco dinnerware, and workshop facilitation tools.`;
    prepTimeline = [
      { timeWindow: '1 Week Before', task: `Lock in ${count} attendee headcount and dietary restrictions (vegan, GF, dairy-free)`, category: 'Planning' },
      { timeWindow: '1 Day Before', task: 'Confirm CymbalMart scheduled 10:30 AM delivery slot and prep workshop station', category: 'Prep' },
      { timeWindow: '1 Hour Before', task: 'Set up cold brew and tea beverage dispenser, unpack wrap platters, and lay out name badges', category: 'Host Ready' },
      { timeWindow: 'During Event', task: 'Open lunch buffet at 12:00 PM; facilitate breakout workshop sessions seamlessly', category: 'Enjoy' },
    ];
    proTips = [
      `Label wrap platters with distinct dietary flags (Gluten-Free, Vegan, Caprese) so guests navigate smoothly.`,
      `Set up cold brew coffee and beverage bars away from the main lunch buffet to prevent room congestion.`,
      `Provide compost bins right next to tableware disposal to reinforce your corporate sustainability goals.`,
    ];
  } else if (isWedding) {
    // Scenario 3: Outdoor Wedding Reception (Garden/Outdoor, 100 guests)
    items = [
      // Weather Protection & Outdoor Seating
      {
        id: 'wed-wp-1',
        name: 'Cymbal Garden Heavy-Duty 10x20ft Weather Protection Pop-Up Canopy Tent & Tie-Downs',
        category: 'Tableware & Decor',
        brand: 'Cymbal Garden Living',
        unitPrice: 145.0,
        quantity: 2,
        unit: 'commercial tents',
        estimatedTotal: 290.0,
        description: 'UV-blocking and waterproof cathedral pop-up shelter to protect catering & guest seating against sudden rain or sun.',
        tags: ['Weather Protection', 'Outdoor Crucial'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-WD-101',
      },
      {
        id: 'wed-wp-2',
        name: 'Cymbal Outdoor Waterproof Comfort Cushion & Chair Drape Cover Set (100ct)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Garden Living',
        unitPrice: 1.85,
        quantity: 100,
        unit: 'cushions & drapes',
        estimatedTotal: 185.0,
        description: 'Padded moisture-resistant seating cushions and elegant ivory chair drapes for garden ceremony and dining.',
        tags: ['Outdoor Seating', 'Comfort & Elegance'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-WD-102',
      },
      {
        id: 'wed-wp-3',
        name: 'Cymbal Patio Citronella Outdoor Bug Barrier Torches & Herb Spray Station (8-pack)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Patio',
        unitPrice: 38.5,
        quantity: 2,
        unit: 'sets (8-pack)',
        estimatedTotal: 77.0,
        description: 'Smokeless lemongrass and citronella garden torches plus all-natural guest insect repellent misting station.',
        tags: ['Weather & Pest Shield', 'Outdoor Essential'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-WD-103',
      },
      {
        id: 'wed-wp-4',
        name: 'Cymbal Outdoor Cooling Handheld Misting Fans & Parasol Shading Kit (24ct)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Garden Living',
        unitPrice: 48.0,
        quantity: 1,
        unit: 'basket kit (24ct)',
        estimatedTotal: 48.0,
        description: 'Graceful bamboo lace sun parasols and silent rechargeable misting fans for outdoor garden guest comfort.',
        tags: ['Guest Comfort', 'Weather Protection'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-WD-104',
      },

      // Catering & Dessert
      {
        id: 'wed-f-1',
        name: 'Cymbal Catering Deluxe Smoked Salmon, Bruschetta & Artisanal Hors d’Oeuvres (100 Servings)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Kitchen Catering',
        unitPrice: 280.0,
        quantity: 2,
        unit: 'grand catering tier',
        estimatedTotal: 560.0,
        description: 'Chef-prepared caprese skewers, wild smoked salmon canapés, truffle mushroom tarts, and roasted beef crostini.',
        tags: ['Wedding Catering', 'Gourmet Deluxe'],
        isEssential: true,
        dietaryFlags: ['Dietary Options Included'],
        sku: 'CYM-WD-201',
      },
      {
        id: 'wed-f-2',
        name: 'Cymbal Bakery Elegant Tiered Garden Floral Wedding Cake (Serves 100-120)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Bakery Special Order',
        unitPrice: 195.0,
        quantity: 1,
        unit: '3-tier decorated cake',
        estimatedTotal: 195.0,
        description: '3-tiered wedding cake with vanilla bean cream, berry coulis, champagne buttercream, and edible garden floral decor.',
        tags: ['Wedding Cake', 'Centerpiece'],
        isEssential: true,
        dietaryFlags: ['Vegetarian'],
        sku: 'CYM-WD-202',
      },

      // Drinks & Toast
      {
        id: 'wed-d-1',
        name: 'Cymbal Sparkling Organic Apple-White Grape Toasting Cider & Champagne Flute Sets (120ct)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Sparkling Reserve',
        unitPrice: 85.0,
        quantity: 1,
        unit: 'celebration case & flutes',
        estimatedTotal: 85.0,
        description: 'Crisp celebratory organic sparkling cider bottles accompanied by 120 crystal-look flutes for the grand toast.',
        tags: ['Grand Toast', 'Elegance'],
        isEssential: true,
        dietaryFlags: ['Non-Alcoholic', 'Organic'],
        sku: 'CYM-WD-301',
      },
      {
        id: 'wed-d-2',
        name: 'Cymbal Fresh Cold-Pressed Garden Herbal Lemonade & Berry Punch Gallons (8 Gallons)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Fresh',
        unitPrice: 14.5,
        quantity: 8,
        unit: 'gallons',
        estimatedTotal: 116.0,
        description: 'Lavender-infused lemonade, strawberry mint cooler, and iced botanical waters in glass beverage urns.',
        tags: ['Garden Refreshment', 'All-Day Drink'],
        isEssential: true,
        dietaryFlags: ['100% Natural'],
        sku: 'CYM-WD-302',
      },

      // Tableware & Decor
      {
        id: 'wed-t-1',
        name: 'Cymbal Eco Elegance Compostable Palm Leaf Dinnerware & Linen-Feel Napkins (150ct)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Eco',
        unitPrice: 65.0,
        quantity: 1,
        unit: 'deluxe box (150ct)',
        estimatedTotal: 65.0,
        description: 'Textured natural palm leaf dinner & dessert plates with heavy linen-feel embossed napkins and gold birch utensils.',
        tags: ['Eco Luxury', 'Heavy Duty'],
        isEssential: true,
        dietaryFlags: ['Compostable'],
        sku: 'CYM-WD-401',
      },
      {
        id: 'wed-t-2',
        name: 'Cymbal Outdoor Warm White Garden Fairy Lights & Mason Jar Lanterns (10-pack)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Garden Living',
        unitPrice: 42.0,
        quantity: 2,
        unit: 'sets of 10',
        estimatedTotal: 84.0,
        description: 'Dimmable waterproof Edison bulb string lighting and glass tabletop solar tea lanterns.',
        tags: ['Romantic Atmosphere', 'Waterproof'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-WD-402',
      },

      // Essentials & Ice
      {
        id: 'wed-e-1',
        name: 'Cymbal Heavy-Duty Insulated Beverage Chests & Pure Ice Supply (100 lbs)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Pure Ice',
        unitPrice: 3.99,
        quantity: 10,
        unit: '10lb bags',
        estimatedTotal: 39.9,
        description: 'Abundant clear ice to keep 100 guests’ drinks ice-cold throughout the entire garden evening.',
        tags: ['Crucial Volume'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-401',
      },
      {
        id: 'wed-e-2',
        name: 'Cymbal Clean Deluxe Event Waste Stations & Rapid Post-Reception Cleanup Kit',
        category: 'Essentials & Ice',
        brand: 'Cymbal Clean',
        unitPrice: 15.0,
        quantity: 1,
        unit: 'venue kit',
        estimatedTotal: 15.0,
        description: 'Discrete white venue waste receptacles and heavy-duty liners for pristine garden teardown.',
        tags: ['Venue Cleanup'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-403',
      },
    ];

    summary = `Bespoke CymbalMart Garden & Outdoor Wedding Reception plan for ${count} guests with dedicated weather protection and outdoor seating.`;
    themeDescription = `An idyllic outdoor garden wedding with pop-up weather canopy shelters, waterproof chair cushions, citronella mosquito barriers, 3-tier floral wedding cake, deluxe hors d’oeuvres, sparkling toast flutes, and romantic fairy lighting.`;
    prepTimeline = [
      { timeWindow: '2 Weeks Before', task: `Finalize garden venue layout, tent placement, and schedule CymbalMart early morning delivery`, category: 'Planning' },
      { timeWindow: '1 Day Before', task: 'Erect weather protection canopy tents, test lighting strings, and set up outdoor seating cushions', category: 'Prep' },
      { timeWindow: '3 Hours Before', task: 'Place citronella barriers, ice beverage dispensers, and stage wedding cake table in shaded tent', category: 'Host Ready' },
      { timeWindow: 'Reception Evening', task: 'Commence cocktail hour hors d’oeuvres, toast the happy couple, and celebrate under string lights!', category: 'Enjoy' },
    ];
    proTips = [
      `Secure pop-up canopy tie-downs with weight bags to safeguard against unexpected afternoon garden breezes.`,
      `Place the insect repellent and cooling misting fan basket near the ceremony entrance so guests can self-serve immediately.`,
      `Position the tiered wedding cake inside the shaded canopy tent to preserve delicate buttercream structure.`,
    ];
  } else if (isTropical) {
    // Scenario: Tropical Birthday Celebration (20 guests)
    items = [
      {
        id: 'trop-f-1',
        name: 'Cymbal Kitchen Hawaiian Teriyaki Chicken & Sweet Roll Sliders (24ct)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Kitchen',
        unitPrice: 32.99,
        quantity: Math.max(1, Math.ceil(count / 18)),
        unit: 'catering platters',
        estimatedTotal: 32.99 * Math.max(1, Math.ceil(count / 18)),
        description: 'Slow-marinated teriyaki chicken on glazed Hawaiian sweet brioche rolls with grilled pineapple slice.',
        tags: ['Party Favorite', 'Hot & Ready'],
        isEssential: true,
        dietaryFlags: ['Crowd Pleaser'],
        sku: 'CYM-TR-101',
      },
      {
        id: 'trop-f-2',
        name: 'Cymbal Fresh Tropical Pineapple, Mango & Papaya Skewer Platter',
        category: 'Food & Refreshments',
        brand: 'Cymbal Fresh',
        unitPrice: 19.5,
        quantity: Math.max(1, Math.ceil(count / 10)),
        unit: 'platters',
        estimatedTotal: 19.5 * Math.max(1, Math.ceil(count / 10)),
        description: 'Hand-cut ripe golden pineapple, fresh Ataulfo mango, and sweet papaya with lime-mint dipping drizzle.',
        tags: ['Fresh Fruit', 'Tropical'],
        isEssential: true,
        dietaryFlags: ['Vegan', 'Gluten-Free'],
        sku: 'CYM-TR-102',
      },
      {
        id: 'trop-f-3',
        name: 'Cymbal Select Artisan Guacamole & Crispy Plantain Chips Duo',
        category: 'Food & Refreshments',
        brand: 'Cymbal Select',
        unitPrice: 8.99,
        quantity: Math.max(2, Math.ceil(count / 6)),
        unit: 'party tubs',
        estimatedTotal: 8.99 * Math.max(2, Math.ceil(count / 6)),
        description: 'Chunky Hass avocado guacamole paired with lightly salted kettle plantain crisps.',
        tags: ['Crunchy', 'Snack'],
        isEssential: false,
        dietaryFlags: ['Vegan', 'Gluten-Free'],
        sku: 'CYM-TR-103',
      },
      {
        id: 'trop-f-4',
        name: isBirthday
          ? 'Cymbal Bakery Tropical Coconut Passionfruit Birthday Cake (Serves 20-24)'
          : 'Cymbal Bakery Tropical Mango Passionfruit Tart Platter',
        category: 'Food & Refreshments',
        brand: 'Cymbal Bakery',
        unitPrice: 28.0,
        quantity: 1,
        unit: 'decorated cake',
        estimatedTotal: 28.0,
        description: 'Tiered vanilla sponge layered with silky coconut buttercream, passionfruit curd, and toasted coconut flakes.',
        tags: ['Celebration', 'Signature Bakery'],
        isEssential: true,
        dietaryFlags: ['Vegetarian'],
        sku: 'CYM-TR-104',
      },
      {
        id: 'trop-d-1',
        name: 'Cymbal Sparkling Island Coconut & Lime Spritz (12-pack)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Sparkling',
        unitPrice: 13.99,
        quantity: Math.max(2, Math.ceil(count / 8)),
        unit: '12-packs',
        estimatedTotal: 13.99 * Math.max(2, Math.ceil(count / 8)),
        description: 'Zero-sugar sparkling water with natural toasted coconut extract and fresh Key lime juice.',
        tags: ['Zero Sugar', 'Refreshing'],
        isEssential: true,
        dietaryFlags: ['Vegan', 'Sugar-Free'],
        sku: 'CYM-TR-201',
      },
      {
        id: 'trop-d-2',
        name: 'Cymbal Fresh Cold-Pressed Guava Passionfruit Party Punch (Gallon)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Fresh',
        unitPrice: 12.5,
        quantity: Math.max(2, Math.ceil(count / 10)),
        unit: 'gallons',
        estimatedTotal: 12.5 * Math.max(2, Math.ceil(count / 10)),
        description: 'Luscious pink guava, passionfruit nectar, and orange zest punch base.',
        tags: ['Party Punch', 'Mixer'],
        isEssential: true,
        dietaryFlags: ['100% Juice'],
        sku: 'CYM-TR-202',
      },
      {
        id: 'trop-d-3',
        name: 'Cymbal Craft Cane Sugar Ginger Beer & Hibiscus Soda (12-pack)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Craft',
        unitPrice: 11.49,
        quantity: Math.max(1, Math.ceil(count / 14)),
        unit: '12-packs',
        estimatedTotal: 11.49 * Math.max(1, Math.ceil(count / 14)),
        description: 'Spiced island ginger beer brewed with real cane sugar and tart hibiscus flowers.',
        tags: ['Craft Soda'],
        isEssential: false,
        dietaryFlags: ['Non-Alcoholic'],
        sku: 'CYM-TR-203',
      },
      {
        id: 'trop-t-1',
        name: `Cymbal Eco Natural Palm Leaf Heavy-Duty Dinner Plates (Pack of 50)`,
        category: 'Tableware & Decor',
        brand: 'Cymbal Eco',
        unitPrice: 19.99,
        quantity: Math.max(1, Math.ceil(plateCount / 50)),
        unit: 'packs (50ct)',
        estimatedTotal: 19.99 * Math.max(1, Math.ceil(plateCount / 50)),
        description: 'Biodegradable, leak-proof natural fallen Areca palm leaf dinnerware matching tropical luau vibes.',
        tags: ['Eco-Friendly', 'Heavy Duty'],
        isEssential: true,
        dietaryFlags: ['Compostable'],
        sku: 'CYM-TR-301',
      },
      {
        id: 'trop-t-2',
        name: `Cymbal Crystal-Clear Recyclable Island Tumblers (Pack of 50)`,
        category: 'Tableware & Decor',
        brand: 'Cymbal Party',
        unitPrice: 11.99,
        quantity: Math.max(1, Math.ceil(cupCount / 50)),
        unit: 'packs (50ct)',
        estimatedTotal: 11.99 * Math.max(1, Math.ceil(cupCount / 50)),
        description: 'Shatterproof 14oz crystal cold cups with ribbed insulation grip.',
        tags: ['Recyclable', 'BPA Free'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-TR-302',
      },
      {
        id: 'trop-t-3',
        name: 'Cymbal Tropical Luau Monstera Leaf & Hibiscus Garland Decor Kit',
        category: 'Tableware & Decor',
        brand: 'Cymbal Celebrations',
        unitPrice: 21.5,
        quantity: 1,
        unit: 'party kit',
        estimatedTotal: 21.5,
        description: 'Silk faux monstera leaf table runners, vibrant hibiscus floral banners, and birthday party photo backdrop.',
        tags: ['Theme Match', 'Easy Setup'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-TR-303',
      },
      {
        id: 'trop-t-4',
        name: 'Cymbal Bamboo Tiki Cocktail Picks & Eco Striped Straws (100ct)',
        category: 'Tableware & Decor',
        brand: 'Cymbal Eco',
        unitPrice: 7.99,
        quantity: 1,
        unit: 'box (100ct)',
        estimatedTotal: 7.99,
        description: 'Fun bamboo drink umbrellas, fruit skewers, and biodegradable paper straws.',
        tags: ['Luau Accent', 'Biodegradable'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-TR-304',
      },
      {
        id: 'trop-e-1',
        name: 'Cymbal Pure Triple-Filtered Party Ice Cubes (10 lb bag)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Pure Ice',
        unitPrice: 3.99,
        quantity: iceBags,
        unit: 'bags (10lb)',
        estimatedTotal: 3.99 * iceBags,
        description: 'Crystal-clear drinking and drink-cooler ice to keep beverages ice-cold.',
        tags: ['Must-Have', 'Cooler'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-401',
      },
      {
        id: 'trop-e-2',
        name: 'Cymbal Home Extra Absorbent 3-Ply Tropical Floral Napkins (120ct)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Home',
        unitPrice: 5.49,
        quantity: Math.max(1, Math.ceil(napkinCount / 120)),
        unit: 'packs (120ct)',
        estimatedTotal: 5.49 * Math.max(1, Math.ceil(napkinCount / 120)),
        description: 'Soft linen-feel 3-ply party napkins with tropical leaf print border.',
        tags: ['Essential'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-402',
      },
      {
        id: 'trop-e-3',
        name: 'Cymbal Clean Heavy-Duty Drawstring Clean-Up & Recyclable Bags',
        category: 'Essentials & Ice',
        brand: 'Cymbal Clean',
        unitPrice: 6.99,
        quantity: 1,
        unit: 'box',
        estimatedTotal: 6.99,
        description: 'Extra thick trash and recycling bags for quick 5-minute post-party wrapup.',
        tags: ['Post-Party Clean'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-403',
      },
    ];

    summary = `Curated CymbalMart shopping & prep plan for ${count} guests celebrating a ${theme || partyType || 'Party'} on ${eventDate || 'Next Saturday'}.`;
    themeDescription = `A lush Tropical Luau birthday experience featuring fresh pineapple-mango skewers, Hawaiian sliders, coconut spritzers, palm leaf tableware, and festive island garland accents.`;
    prepTimeline = [
      { timeWindow: '3 Days Before (Wednesday)', task: `Confirm ${count} RSVPs and schedule CymbalMart ${eventDate || 'Saturday'} morning delivery slot`, category: 'Planning' },
      { timeWindow: '1 Day Before (Friday)', task: 'Chill tropical juices and sparkling waters in cooler; prep fruit skewers', category: 'Prep' },
      { timeWindow: '2 Hours Before (Party Day)', task: 'Arrange palm leaf table setting, hang luau garlands, and ice beverage tub', category: 'Host Ready' },
      { timeWindow: 'During Party', task: 'Serve birthday cake and Hawaiian sliders warm; enjoy with guests!', category: 'Enjoy' },
    ];
    proTips = [
      `For ${count} guests over 3-4 hours, plan on ~3.5 drinks per person and keep extra ice stored in a shaded cooler.`,
      `Tropical fruit skewers and chips & guacamole are zero-mess crowd favorites that keep guests satisfied before dessert.`,
      `Place napkin and plate caddies on both sides of the food table to keep the line moving smoothly.`,
    ];
  } else {
    // Default Plan
    items = [
      {
        id: 'f-1',
        name: `${theme || 'Artisan'} Gourmet Appetizer & Slider Platter`,
        category: 'Food & Refreshments',
        brand: 'Cymbal Select',
        unitPrice: 28.5,
        quantity: Math.max(1, Math.ceil(count / 8)),
        unit: 'platters',
        estimatedTotal: 28.5 * Math.max(1, Math.ceil(count / 8)),
        description: `Chef-crafted savoury sliders and skewers, suitable for ${theme} party style.`,
        tags: ['Catering', 'Popular'],
        isEssential: true,
        dietaryFlags: dietary ? [dietary] : ['Fresh'],
        sku: 'CYM-FD-101',
      },
      {
        id: 'f-2',
        name: 'Organic Crudité & Artisanal Dip Board',
        category: 'Food & Refreshments',
        brand: 'Cymbal Fresh Organic',
        unitPrice: 16.99,
        quantity: Math.max(1, Math.ceil(count / 10)),
        unit: 'boards',
        estimatedTotal: 16.99 * Math.max(1, Math.ceil(count / 10)),
        description: 'Crisp market vegetables paired with roasted red pepper hummus and herb tzatziki.',
        tags: ['Vegetarian', 'Gluten-Free'],
        isEssential: true,
        dietaryFlags: ['Vegetarian', 'GF'],
        sku: 'CYM-FD-102',
      },
      {
        id: 'f-3',
        name: 'Gourmet Truffle & Herb Kettle Chips (Multi-pack)',
        category: 'Food & Refreshments',
        brand: 'Cymbal Pantry',
        unitPrice: 6.49,
        quantity: Math.max(2, Math.ceil(count / 5)),
        unit: 'packs',
        estimatedTotal: 6.49 * Math.max(2, Math.ceil(count / 5)),
        description: 'Crispy kettle-cooked potato chips with sea salt and black truffle oil.',
        tags: ['Crunchy', 'Snack'],
        isEssential: false,
        dietaryFlags: ['Vegetarian'],
        sku: 'CYM-FD-103',
      },
      {
        id: 'f-4',
        name: `${theme || 'Celebration'} Mini Dessert Petit Fours & Birthday Cupcakes`,
        category: 'Food & Refreshments',
        brand: 'Cymbal Bakery',
        unitPrice: 22.0,
        quantity: Math.max(1, Math.ceil(count / 12)),
        unit: 'boxes (18ct)',
        estimatedTotal: 22.0 * Math.max(1, Math.ceil(count / 12)),
        description: 'Decadent mini cupcakes and chocolate-dipped macaron bite collection.',
        tags: ['Sweet', 'Bakery'],
        isEssential: true,
        dietaryFlags: ['Nut-Aware'],
        sku: 'CYM-FD-104',
      },
      {
        id: 'd-1',
        name: 'Artisanal Sparkling Citrus Spritz & Botanicals (12-pack)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Sparkling',
        unitPrice: 14.5,
        quantity: Math.max(1, Math.ceil(count / 6)),
        unit: '12-packs',
        estimatedTotal: 14.5 * Math.max(1, Math.ceil(count / 6)),
        description: 'Refreshing sparkling water infused with blood orange, yuzu, and rosemary.',
        tags: ['Zero Sugar', 'Non-Alcoholic'],
        isEssential: true,
        dietaryFlags: ['Vegan', 'Sugar-Free'],
        sku: 'CYM-BV-201',
      },
      {
        id: 'd-2',
        name: 'Craft Cold-Pressed Juice & Punch Mixer Gallon',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Fresh Squeezed',
        unitPrice: 11.99,
        quantity: Math.max(1, Math.ceil(count / 10)),
        unit: 'gallons',
        estimatedTotal: 11.99 * Math.max(1, Math.ceil(count / 10)),
        description: 'Fresh pomegranate, pineapple, and ginger party punch base.',
        tags: ['Crowd Pleaser', 'Mixer'],
        isEssential: true,
        dietaryFlags: ['100% Juice'],
        sku: 'CYM-BV-202',
      },
      {
        id: 'd-3',
        name: 'Signature Crafted Craft Soda & Tonic Sampler (24-pack)',
        category: 'Drinks & Beverages',
        brand: 'Cymbal Craft',
        unitPrice: 19.99,
        quantity: Math.max(1, Math.ceil(count / 12)),
        unit: 'cases',
        estimatedTotal: 19.99 * Math.max(1, Math.ceil(count / 12)),
        description: 'Assorted craft ginger beer, cane cola, and elderflower tonic water.',
        tags: ['Chilled', 'Bar Staple'],
        isEssential: false,
        dietaryFlags: ['Non-Alcoholic'],
        sku: 'CYM-BV-203',
      },
      {
        id: 't-1',
        name: `Premium Compostable Palm Leaf Dinner Plates (Pack of ${plateCount > 50 ? 100 : 50})`,
        category: 'Tableware & Decor',
        brand: 'Cymbal Eco Living',
        unitPrice: 18.5,
        quantity: Math.max(1, Math.ceil(plateCount / 50)),
        unit: 'packs (50ct)',
        estimatedTotal: 18.5 * Math.max(1, Math.ceil(plateCount / 50)),
        description: 'Heavy-duty, biodegradable natural palm leaf plates for sustainable hosting.',
        tags: ['Eco-Friendly', 'Heavy Duty'],
        isEssential: true,
        dietaryFlags: ['Biodegradable'],
        sku: 'CYM-TB-301',
      },
      {
        id: 't-2',
        name: `Crystal-Clear Reusable Tumbler Cups (Pack of ${cupCount > 50 ? 100 : 50})`,
        category: 'Tableware & Decor',
        brand: 'Cymbal Party Essentials',
        unitPrice: 12.99,
        quantity: Math.max(1, Math.ceil(cupCount / 50)),
        unit: 'packs (50ct)',
        estimatedTotal: 12.99 * Math.max(1, Math.ceil(cupCount / 50)),
        description: 'Shatterproof 12oz recyclable beverage cups with embossed grip line.',
        tags: ['Recyclable', 'BPA Free'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-TB-302',
      },
      {
        id: 't-3',
        name: `${theme || 'Celebration'} Ambient Theme Decor & Banner Kit`,
        category: 'Tableware & Decor',
        brand: 'Cymbal Celebrations',
        unitPrice: 24.0,
        quantity: 1,
        unit: 'kit',
        estimatedTotal: 24.0,
        description: `Curated garland, metallic letter banner, table runners, and accent styling matching ${theme}.`,
        tags: ['Theme Match', 'Easy Setup'],
        isEssential: false,
        dietaryFlags: [],
        sku: 'CYM-TB-303',
      },
      {
        id: 'e-1',
        name: 'Triple-Filtered Party Ice Cubes (10 lb bag)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Pure Ice',
        unitPrice: 3.99,
        quantity: iceBags,
        unit: 'bags (10lb)',
        estimatedTotal: 3.99 * iceBags,
        description: 'Crystal-clear drinking and cooler ice. Fast melting prevention.',
        tags: ['Crucial', 'Cooler'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-401',
      },
      {
        id: 'e-2',
        name: 'Extra Absorbent 3-Ply Cocktail Napkins (Pack of 120)',
        category: 'Essentials & Ice',
        brand: 'Cymbal Home',
        unitPrice: 5.29,
        quantity: Math.max(1, Math.ceil(napkinCount / 120)),
        unit: 'packs (120ct)',
        estimatedTotal: 5.29 * Math.max(1, Math.ceil(napkinCount / 120)),
        description: 'Soft linen-feel paper cocktail napkins with embossed border.',
        tags: ['Essential'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-402',
      },
      {
        id: 'e-3',
        name: 'Heavy-Duty Clean-Up & Recyclable Bags Kit',
        category: 'Essentials & Ice',
        brand: 'Cymbal Clean',
        unitPrice: 6.99,
        quantity: 1,
        unit: 'box',
        estimatedTotal: 6.99,
        description: 'Drawstring trash and recycling bags for effortless 5-minute post-party wrapup.',
        tags: ['Post-Party Clean'],
        isEssential: true,
        dietaryFlags: [],
        sku: 'CYM-ES-403',
      },
    ];

    summary = `Curated CymbalMart shopping & prep plan for ${count} guests celebrating a ${theme || partyType || 'Party'} on ${eventDate || 'Next Saturday'}.`;
    themeDescription = `Tailored ${vibe || 'vibrant'} aesthetic with balanced food, refreshing drinks, and seamless hosting essentials.`;
    prepTimeline = [
      { timeWindow: '3 Days Before', task: `Confirm ${count} RSVPs and schedule CymbalMart delivery slot`, category: 'Planning' },
      { timeWindow: '1 Day Before', task: 'Chill beverages, unpack decor, and prepare reusable serveware', category: 'Prep' },
      { timeWindow: '2 Hours Before', task: 'Set up food station, light fairy accents, and load ice bucket', category: 'Host Ready' },
      { timeWindow: 'During Event', task: 'Replenish snacks at mid-point and enjoy with guests!', category: 'Enjoy' },
    ];
    proTips = [
      `For ${count} guests, allow 3-4 drink servings per person for a 3-4 hour event.`,
      `Keep backup ice in a cooler to avoid running back and forth to the freezer.`,
      `Place napkin and plate caddies at both ends of the refreshment table to avoid queues.`,
    ];
  }

  const totalCalculated = items.reduce((sum, item) => sum + item.estimatedTotal, 0);

  return {
    summary,
    themeDescription,
    items,
    budgetBreakdown: {
      foodDrink: items
        .filter((i) => i.category.includes('Food') || i.category.includes('Drinks'))
        .reduce((sum, i) => sum + i.estimatedTotal, 0),
      decorTableware: items
        .filter((i) => i.category.includes('Tableware') || i.category.includes('Decor') || i.category.includes('Entertainment'))
        .reduce((sum, i) => sum + i.estimatedTotal, 0),
      essentials: items
        .filter((i) => !i.category.includes('Food') && !i.category.includes('Drinks') && !i.category.includes('Tableware') && !i.category.includes('Decor') && !i.category.includes('Entertainment'))
        .reduce((sum, i) => sum + i.estimatedTotal, 0),
      total: Number(totalCalculated.toFixed(2)),
      targetBudget,
    },
    prepTimeline,
    proTips,
    perGuestEstimates: {
      drinksPerPerson: isKids ? 2.5 : 3.5,
      foodServingsPerPerson: isWedding ? 5.5 : 4.0,
      costPerGuest: +(totalCalculated / count).toFixed(2),
    },
  };
}

// POST /api/generate-plan
app.post('/api/generate-plan', async (req, res) => {
  try {
    const { partyType, theme, budget, guestCount, eventDate, durationHours, ageGroup, vibe, dietary, specialRequests, locationType } = req.body;
    const ai = getAIClient();

    if (!ai) {
      const fallback = generateFallbackPlan({
        partyType,
        theme,
        budget: Number(budget),
        guestCount: Number(guestCount),
        eventDate,
        dietary,
        vibe,
        specialRequests,
      });
      return res.json(fallback);
    }

    const prompt = `You are CymbalMart's expert AI Party Planner & Shopping Assistant.
Create a complete, budget-conscious shopping list and event preparation plan for the host with exact CymbalMart item catalog names, realistic quantities, and calculated prices.

Event Details:
- Event Type: ${partyType || 'Party'}
- Theme: ${theme || 'Festive Gathering'}
- Target Budget: $${budget || 200}
- Guest Count: ${guestCount || 12} people
- Event Date / Timing: ${eventDate || 'Upcoming Weekend'}
- Duration: ${durationHours || 3} hours
- Guest Demographics / Age Group: ${ageGroup || 'All Ages'}
- Desired Vibe: ${vibe || 'Fun & Lively'}
- Dietary Needs: ${dietary || 'None specified'}
- Location: ${locationType || 'Indoor/Home'}
- Special Requests: ${specialRequests || 'None'}

Requirements:
1. Generate 10-14 realistic CymbalMart grocery and party items. Categories MUST be one of:
   - "Food & Refreshments"
   - "Drinks & Beverages"
   - "Tableware & Decor"
   - "Essentials & Ice"
   - "Entertainment & Favors"
2. Calculate quantities realistically:
   - Drinks: ~3 per guest for a standard party.
   - Food: adequate portions for ${guestCount || 12} people.
   - Tableware: 1.5 plates and napkins per guest.
   - Ice: 1 bag (10lb) per 8-10 guests.
3. Total calculated price MUST be reasonably aligned with the target budget of $${budget || 200}. If user requested a budget, make the sum within +/- 10% of that budget.
4. Each item MUST have:
   - id (string, unique like 'cym-1', 'cym-2')
   - name (realistic CymbalMart product name, e.g. "Cymbal Fresh Artisan Guacamole & Chips Combo")
   - category (exact category name)
   - brand (e.g., "Cymbal Fresh", "Cymbal Select", "Cymbal Pantry", "Cymbal Eco", "Cymbal Bakery")
   - unitPrice (number)
   - quantity (number)
   - unit (string, e.g., "pack", "tray", "12-pack", "bag", "box")
   - estimatedTotal (number: unitPrice * quantity)
   - description (1 concise helpful sentence)
   - tags (array of strings like ["Crowd Favorite", "Eco-Friendly", "Ready to Serve"])
   - isEssential (boolean)
   - dietaryFlags (array of strings, e.g. ["Vegan", "Gluten-Free", "Nut-Free"] if applicable)
   - sku (string like 'CYM-1092')

5. Also provide:
   - summary (string: brief encouraging overview)
   - themeDescription (string: how the items realize this theme)
   - prepTimeline (array of 4 milestones with { timeWindow, task, category })
   - proTips (array of 3 practical hosting tips)
   - perGuestEstimates ({ drinksPerPerson, foodServingsPerPerson, costPerGuest })

Return ONLY valid JSON matching this exact structure:
{
  "summary": "...",
  "themeDescription": "...",
  "items": [ ... ],
  "budgetBreakdown": {
    "foodDrink": 0,
    "decorTableware": 0,
    "essentials": 0,
    "total": 0,
    "targetBudget": ${budget || 200}
  },
  "prepTimeline": [
    { "timeWindow": "...", "task": "...", "category": "..." }
  ],
  "proTips": ["...", "...", "..."],
  "perGuestEstimates": {
    "drinksPerPerson": 3.5,
    "foodServingsPerPerson": 4,
    "costPerGuest": 15.5
  }
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '';
    const parsed = JSON.parse(rawText);

    // Calculate budget totals accurately
    let total = 0;
    let foodDrink = 0;
    let decorTableware = 0;
    let essentials = 0;

    if (Array.isArray(parsed.items)) {
      parsed.items.forEach((item: any) => {
        const itemTotal = Number(item.unitPrice || 0) * Number(item.quantity || 1);
        item.estimatedTotal = Number(itemTotal.toFixed(2));
        total += item.estimatedTotal;

        const cat = (item.category || '').toLowerCase();
        if (cat.includes('food') || cat.includes('drink') || cat.includes('beverage')) {
          foodDrink += item.estimatedTotal;
        } else if (cat.includes('tableware') || cat.includes('decor') || cat.includes('entertainment')) {
          decorTableware += item.estimatedTotal;
        } else {
          essentials += item.estimatedTotal;
        }
      });
    }

    parsed.budgetBreakdown = {
      foodDrink: Number(foodDrink.toFixed(2)),
      decorTableware: Number(decorTableware.toFixed(2)),
      essentials: Number(essentials.toFixed(2)),
      total: Number(total.toFixed(2)),
      targetBudget: Number(budget || 200),
    };

    if (parsed.perGuestEstimates && guestCount) {
      parsed.perGuestEstimates.costPerGuest = Number((total / Number(guestCount)).toFixed(2));
    }

    return res.json(parsed);
  } catch (error: any) {
    console.error('Error generating party plan:', error);
    const fallback = generateFallbackPlan({
      partyType: req.body.partyType,
      theme: req.body.theme,
      budget: Number(req.body.budget) || 200,
      guestCount: Number(req.body.guestCount) || 12,
      dietary: req.body.dietary,
      vibe: req.body.vibe,
      specialRequests: req.body.specialRequests,
    });
    return res.json(fallback);
  }
});

// POST /api/refine-plan (Agent conversational adjustments, budget cuts, vegan swaps, additions)
app.post('/api/refine-plan', async (req, res) => {
  try {
    const { currentPlan, userPrompt, chatHistory } = req.body;
    const ai = getAIClient();
    const promptText = (userPrompt || '').toLowerCase();

    // Fallback heuristic function when AI is offline or as safety net
    const applyHeuristicRefine = (items: any[], text: string) => {
      let modifiedItems = JSON.parse(JSON.stringify(items || []));
      let actionMsg = `I've updated your shopping list based on your request.`;
      let advice = 'You can ask me to add items, cut budget, swap to store brands, or adjust portion sizes.';

      if (text.includes('ice') && (text.includes('add') || text.includes('more') || text.includes('extra') || text.includes('need'))) {
        const iceItem = modifiedItems.find((i: any) => i.category.includes('Essentials') && i.name.toLowerCase().includes('ice'));
        if (iceItem) {
          iceItem.quantity += 2;
          iceItem.estimatedTotal = Number((iceItem.unitPrice * iceItem.quantity).toFixed(2));
        } else {
          modifiedItems.push({
            id: `cym-ice-${Date.now()}`,
            name: 'Cymbal Pure Triple-Filtered Party Ice Cubes (10 lb bag)',
            category: 'Essentials & Ice',
            brand: 'Cymbal Pure Ice',
            unitPrice: 3.99,
            quantity: 2,
            unit: 'bags (10lb)',
            estimatedTotal: 7.98,
            description: 'Triple-filtered clear ice cubes for chilled drink tubs and coolers.',
            tags: ['Must-Have', 'Cooler'],
            isEssential: true,
            dietaryFlags: [],
            sku: 'CYM-ES-401',
          });
        }
        actionMsg = `Added extra Cymbal Pure Ice to keep all beverages ice-cold.`;
      } else if (text.includes('vegan') || text.includes('vegetarian') || text.includes('plant-based')) {
        modifiedItems.forEach((item: any) => {
          if (item.category.includes('Food')) {
            if (!item.dietaryFlags?.includes('Vegan') && !item.dietaryFlags?.includes('Vegetarian')) {
              item.dietaryFlags = [...(item.dietaryFlags || []), '100% Plant-Based'];
              item.name = item.name.replace(/Chicken|Ham|Turkey|Beef|Salmon/gi, 'Plant-Based Artisan');
            }
          }
        });
        actionMsg = `Adjusted all food items to be 100% plant-based and vegetarian friendly.`;
      } else if (text.includes('store brand') || text.includes('cheaper') || text.includes('save') || text.includes('cut') || text.includes('reduce')) {
        modifiedItems.forEach((item: any) => {
          if (item.unitPrice > 12) {
            item.brand = 'Cymbal Everyday Value';
            item.unitPrice = Number((item.unitPrice * 0.8).toFixed(2));
            item.estimatedTotal = Number((item.unitPrice * item.quantity).toFixed(2));
            item.tags = [...(item.tags || []).filter((t: string) => t !== 'Executive Tier'), 'Store Brand Value'];
          }
        });
        actionMsg = `Swapped items to Cymbal Everyday Value store brands, saving ~20% across the shopping list.`;
      } else if (text.includes('remove') || text.includes('delete')) {
        const words = text.replace(/remove|delete|the|please/gi, '').trim();
        const initialLen = modifiedItems.length;
        modifiedItems = modifiedItems.filter((i: any) => !i.name.toLowerCase().includes(words) && !i.category.toLowerCase().includes(words));
        if (modifiedItems.length < initialLen) {
          actionMsg = `Removed matching item from your shopping list and recalculated budget totals.`;
        }
      } else if (text.includes('add') || text.includes('include')) {
        const customName = userPrompt.replace(/add|include|please|can you/gi, '').trim();
        if (customName) {
          modifiedItems.push({
            id: `cym-custom-${Date.now()}`,
            name: `Cymbal Fresh ${customName.charAt(0).toUpperCase() + customName.slice(1)}`,
            category: 'Food & Refreshments',
            brand: 'Cymbal Fresh',
            unitPrice: 14.99,
            quantity: 1,
            unit: 'pack',
            estimatedTotal: 14.99,
            description: `Custom added party item: ${customName}.`,
            tags: ['Host Request', 'Custom Add'],
            isEssential: true,
            dietaryFlags: [],
            sku: `CYM-CUST-${Math.floor(Math.random() * 900 + 100)}`,
          });
          actionMsg = `Added "${customName}" to your shopping list.`;
        }
      }

      // Recalculate totals
      let total = 0;
      let foodDrink = 0;
      let decorTableware = 0;
      let essentials = 0;

      modifiedItems.forEach((item: any) => {
        item.estimatedTotal = Number((Number(item.unitPrice || 0) * Number(item.quantity || 1)).toFixed(2));
        total += item.estimatedTotal;
        const cat = (item.category || '').toLowerCase();
        if (cat.includes('food') || cat.includes('drink') || cat.includes('beverage')) {
          foodDrink += item.estimatedTotal;
        } else if (cat.includes('tableware') || cat.includes('decor') || cat.includes('entertainment')) {
          decorTableware += item.estimatedTotal;
        } else {
          essentials += item.estimatedTotal;
        }
      });

      return {
        message: actionMsg,
        actionTaken: 'list_updated',
        updatedItems: modifiedItems,
        advice,
        budgetBreakdown: {
          foodDrink: Number(foodDrink.toFixed(2)),
          decorTableware: Number(decorTableware.toFixed(2)),
          essentials: Number(essentials.toFixed(2)),
          total: Number(total.toFixed(2)),
          targetBudget: currentPlan?.budgetBreakdown?.targetBudget || 280,
        },
      };
    };

    if (!ai) {
      return res.json(applyHeuristicRefine(currentPlan?.items || [], promptText));
    }

    const prompt = `You are CymbalMart's AI Party Planning Shopping Agent (CymbalMart Assistant).
The customer wants to update their shopping list or adjust their budget totals.

Current Shopping Items:
${JSON.stringify(currentPlan?.items || [], null, 2)}

Target Budget: $${currentPlan?.budgetBreakdown?.targetBudget || 200}
Guest Count: ${currentPlan?.perGuestEstimates?.costPerGuest ? Math.round((currentPlan?.budgetBreakdown?.total || 100) / currentPlan.perGuestEstimates.costPerGuest) : 20}

Customer Request: "${userPrompt}"

Instructions:
1. Apply the user's requested changes directly to the items list (e.g. add new requested items with realistic CymbalMart name, unitPrice, quantity; remove items; adjust quantities; substitute cheaper store brand options; add dietary flags).
2. Ensure all items have: id, name, category, brand, unitPrice (number), quantity (number), unit, estimatedTotal (unitPrice * quantity), description, tags, isEssential, dietaryFlags, sku.
3. Provide a warm, conversational 1-2 sentence response explaining the updates made and confirming the budget recalculation.
4. Return ONLY valid JSON:
{
  "message": "...",
  "actionTaken": "...",
  "updatedItems": [ ... ],
  "advice": "..."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    if (Array.isArray(parsed.updatedItems)) {
      let total = 0;
      let foodDrink = 0;
      let decorTableware = 0;
      let essentials = 0;

      parsed.updatedItems.forEach((item: any) => {
        item.unitPrice = Number(item.unitPrice || 0);
        item.quantity = Number(item.quantity || 1);
        item.estimatedTotal = Number((item.unitPrice * item.quantity).toFixed(2));
        total += item.estimatedTotal;

        const cat = (item.category || '').toLowerCase();
        if (cat.includes('food') || cat.includes('drink') || cat.includes('beverage')) {
          foodDrink += item.estimatedTotal;
        } else if (cat.includes('tableware') || cat.includes('decor') || cat.includes('entertainment')) {
          decorTableware += item.estimatedTotal;
        } else {
          essentials += item.estimatedTotal;
        }
      });

      parsed.budgetBreakdown = {
        foodDrink: Number(foodDrink.toFixed(2)),
        decorTableware: Number(decorTableware.toFixed(2)),
        essentials: Number(essentials.toFixed(2)),
        total: Number(total.toFixed(2)),
        targetBudget: currentPlan?.budgetBreakdown?.targetBudget || 200,
      };
    }

    return res.json(parsed);
  } catch (error: any) {
    console.error('Error refining plan with Gemini:', error);
    const { currentPlan, userPrompt } = req.body;
    // Safely fallback to heuristic
    const promptText = (userPrompt || '').toLowerCase();
    const fallbackResult = (function (items: any[], text: string) {
      let modifiedItems = JSON.parse(JSON.stringify(items || []));
      let actionMsg = `I've updated your shopping list.`;
      if (text.includes('ice')) {
        const iceItem = modifiedItems.find((i: any) => i.name.toLowerCase().includes('ice'));
        if (iceItem) iceItem.quantity += 2;
        actionMsg = 'Added 2 additional bags of ice to your list.';
      }
      let total = 0;
      modifiedItems.forEach((item: any) => {
        item.estimatedTotal = Number((item.unitPrice * item.quantity).toFixed(2));
        total += item.estimatedTotal;
      });
      return {
        message: actionMsg,
        actionTaken: 'list_updated',
        updatedItems: modifiedItems,
        advice: 'You can continue giving me commands to add, delete, or substitute items.',
        budgetBreakdown: {
          total: Number(total.toFixed(2)),
          targetBudget: currentPlan?.budgetBreakdown?.targetBudget || 200,
        },
      };
    })(currentPlan?.items || [], promptText);

    return res.json(fallbackResult);
  }
});

// POST /api/suggest-substitutes (Single item alternative suggestions)
app.post('/api/suggest-substitutes', async (req, res) => {
  try {
    const { item, reason } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        substitutes: [
          {
            name: `Cymbal Everyday Value ${item.name.replace(/Cymbal [A-Za-z]+ /, '')}`,
            brand: 'Cymbal Value',
            unitPrice: +(item.unitPrice * 0.75).toFixed(2),
            unit: item.unit,
            savingsOrBenefit: 'Saves 25% with store brand quality',
            sku: 'CYM-SUB-01',
          },
          {
            name: `Cymbal Eco Organic ${item.name.replace(/Cymbal [A-Za-z]+ /, '')}`,
            brand: 'Cymbal Organic',
            unitPrice: +(item.unitPrice * 1.15).toFixed(2),
            unit: item.unit,
            savingsOrBenefit: '100% Certified Organic & Sustainable',
            sku: 'CYM-SUB-02',
          },
        ],
      });
    }

    const prompt = `Provide 2 or 3 realistic CymbalMart store substitute products for:
Item: "${item.name}" (Current price: $${item.unitPrice}/${item.unit}, Category: ${item.category})
Reason for substitution: "${reason || 'cheaper or better quality'}"

Return JSON:
{
  "substitutes": [
    {
      "name": "string (CymbalMart product name)",
      "brand": "string (e.g. Cymbal Value, Cymbal Select, Cymbal Eco, Cymbal Fresh)",
      "unitPrice": number,
      "unit": "string",
      "savingsOrBenefit": "string (e.g. 'Saves $4.20 per pack', 'Plant-based eco alternative', 'Premium artisan blend')",
      "sku": "string"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    return res.json(JSON.parse(response.text || '{"substitutes":[]}'));
  } catch (error: any) {
    console.error('Error suggesting substitutes:', error);
    return res.json({ substitutes: [] });
  }
});

// Setup Vite or static serving
async function setupServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // In dev mode with tsx, dynamically import Vite dev server
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CymbalMart Party Planner Shopping Agent server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
