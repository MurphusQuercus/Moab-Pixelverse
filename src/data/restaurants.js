window.MoabMap = window.MoabMap || {};

(function (ns) {
  // All 28 Moab restaurants positioned directly from live Google Maps pins!
  // North of Center: Odd = West, Even = East.
  // South of Center: Even = West, Odd = East.
  ns.RESTAURANTS = [
    // ================= NORTH US-191 DIAGONAL & CLIFFSIDE =================
    {
      id: 'sunset-grill',
      name: 'Sunset Grill',
      type: 'restaurant',
      category: 'Fine Dining & Grill',
      district: 'North Moab & Cliffside',
      address: '900 N Main St, Moab, UT 84532',
      hours: 'Daily 5:00 PM – 9:30 PM',
      priceTier: '$$$',
      tagline: 'Historic cliffside steakhouse overlooking the entire Moab Valley',
      summary:
        'Perched dramatically on an eastern red-rock bluff above US-191 inside the 1950s former home of uranium magnate Charlie Steen, Sunset Grill delivers the most sweeping sunset panoramas in Moab. Come for hand-cut prime rib, charbroiled steaks, fresh trout, and classic cocktails while the canyon walls turn glowing crimson below.',
      highlights: ['Panoramic Sunset Views', 'Steep Switchback Cliff Climb', 'Historic Charlie Steen Home', 'Full Bar & Wine List'],
      x: 882,
      y: 256,
      sprite: { kind: 'lodge', wall: '#c9885b', roof: '#6b2f26', accent: '#f2c166', trim: '#4b2718', icon: 'steak' },
      menuNote: 'Representative dinner menu. Seasonal specials and market fish rotate nightly.',
      menu: [
        {
          title: 'Starters & Salads',
          items: [
            { name: 'Steen’s Stuffed Mushrooms', description: 'Button mushrooms filled with herbed cream cheese, crab & toasted breadcrumbs.', price: '$14', tags: ['Popular'] },
            { name: 'Red Rock Shrimp Cocktail', description: 'Chilled jumbo gulf shrimp served with zesty house horseradish cocktail sauce.', price: '$16', tags: ['GF'] },
            { name: 'Wedge Salad', description: 'Crisp iceberg wedge, smoky bacon crumbles, cherry tomatoes & blue cheese dressing.', price: '$12', tags: ['GF'] },
            { name: 'French Onion Soup', description: 'Slow-caramelized sweet onions in rich beef broth topped with melted Gruyère.', price: '$10' },
          ],
        },
        {
          title: 'Steaks & Prime Rib',
          items: [
            { name: 'Slow-Roasted Prime Rib (12 oz)', description: 'Herb-crusted, slow-roasted prime rib served with au jus, creamy horseradish & baked potato.', price: '$42', tags: ['Popular', 'GF'] },
            { name: 'Canyonlands Ribeye (14 oz)', description: 'Charbroiled USDA Choice ribeye topped with roasted garlic compound butter.', price: '$44', tags: ['GF'] },
            { name: 'Filet Mignon (8 oz)', description: 'Center-cut tenderloin seared to order with red wine demi-glace & seasonal vegetables.', price: '$46', tags: ['GF'] },
          ],
        },
        {
          title: 'Entrees & Desserts',
          items: [
            { name: 'Utah Red Trout', description: 'Pan-seared local rainbow trout finished with lemon-caper brown butter & wild rice.', price: '$32', tags: ['GF'] },
            { name: 'Chicken Marsala', description: 'Sautéed chicken breast with crimini mushrooms in sweet Marsala reduction over linguine.', price: '$28' },
            { name: 'Warm Mud Pie', description: 'Coffee ice cream on chocolate cookie crust with hot fudge & whipped cream.', price: '$10', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'sultan-mediterranean',
      name: 'Sultan Mediterranean Grill',
      type: 'restaurant',
      category: 'Mediterranean',
      district: 'North Main',
      address: '574 N Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Warm pita, sizzling gyros, shawarma & fresh Mediterranean mezze',
      summary:
        'A bright, welcoming North Main favorite along the east side of US-191 serving authentic Mediterranean comfort food after a morning in Arches National Park. Known for tender vertical-spit shawarma, crispy house-made falafel, velvety hummus, and generous kebab platters.',
      highlights: ['Great Vegan & Vegetarian Options', 'House-Made Falafel', 'Fresh Pita & Baklava', 'Quick & Casual'],
      x: 965,
      y: 472,
      sprite: { kind: 'adobe', wall: '#eed9b0', roof: '#2d7d8a', accent: '#e09f3e', trim: '#5c3c24', icon: 'kebab' },
      menuNote: 'Representative menu. Platters served with saffron basmati rice, Greek salad & warm pita.',
      menu: [
        {
          title: 'Mezze & Starters',
          items: [
            { name: 'Classic Hummus & Warm Pita', description: 'Whipped chickpeas, tahini, lemon & olive oil with pillowy warm pita triangles.', price: '$9', tags: ['VG', 'Popular'] },
            { name: 'Crispy Falafel (5 pcs)', description: 'Herb-spiced chickpea fritters served with creamy tahini sauce & pickled turnips.', price: '$10', tags: ['VG', 'GF'] },
            { name: 'Stuffed Grape Leaves (Dolmas)', description: 'Tender vine leaves filled with seasoned rice, mint, tomato & lemon.', price: '$9', tags: ['VG', 'GF'] },
            { name: 'Baba Ghanoush', description: 'Fire-roasted smoky eggplant dip blended with tahini, garlic & olive oil.', price: '$10', tags: ['VG'] },
          ],
        },
        {
          title: 'Wraps & Gyros',
          items: [
            { name: 'Beef & Lamb Gyro', description: 'Shaved spiced gyro meat wrapped in warm pita with lettuce, tomato, onion & tzatziki.', price: '$15', tags: ['Popular'] },
            { name: 'Chicken Shawarma Wrap', description: 'Marinated vertical-roasted chicken, garlic toum sauce & pickles in flatbread.', price: '$15', tags: ['Popular'] },
            { name: 'Falafel Pita Wrap', description: 'Crispy falafel, crisp veggies, parsley & tahini sauce tucked into warm pita.', price: '$14', tags: ['VG'] },
          ],
        },
        {
          title: 'Grill Platters & Sweets',
          items: [
            { name: 'Sultan Mixed Grill', description: 'Skewers of lamb kofta, chicken tawook & beef kebab with rice, grilled tomato & tzatziki.', price: '$26', tags: ['Popular'] },
            { name: 'Mediterranean Vegetarian Plate', description: 'Falafel, hummus, baba ghanoush, dolmas, tabbouleh & warm pita.', price: '$20', tags: ['VG'] },
            { name: 'Pistachio Baklava', description: 'Flaky layers of phyllo pastry filled with crushed pistachios & honey blossom syrup.', price: '$6', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'eklecticafe',
      name: 'Eklecticafe',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'North Main',
      address: '352 N Main St, Moab, UT 84532',
      hours: 'Check Local Status (Historic North Main Spot)',
      priceTier: '$$',
      tagline: 'Bohemian porch cafe for creative breakfasts, curries & espresso',
      summary:
        'A longtime bohemian Moab favorite on the east side of North Main known for eclectic art, vintage finds, and a shaded garden porch serving inventive scrambles, lemon-ricotta pancakes, hearty vegan bowls, and espresso drinks.',
      highlights: ['Shaded Garden Porch', 'Creative Breakfast & Lunch', 'Vegetarian Friendly', 'East Side of North Main'],
      x: 1048,
      y: 705,
      sprite: { kind: 'cottage', wall: '#d8b4e2', roof: '#5b4b7a', accent: '#f4a261', trim: '#4b2d44', icon: 'coffee' },
      menuNote: 'Representative daytime menu. Check locally for current operating status.',
      menu: [
        {
          title: 'Morning Plates',
          items: [
            { name: 'Huevos Eklectica', description: 'Two eggs over black beans & corn tortillas with house green chili, avocado & queso fresco.', price: '$15', tags: ['Popular', 'GF', 'V'] },
            { name: 'Lemon Ricotta Pancakes', description: 'Fluffy griddle cakes dusted with powdered sugar, fresh berries & warm maple syrup.', price: '$14', tags: ['Popular', 'V'] },
            { name: 'Desert Garden Scramble', description: 'Three organic eggs with spinach, roasted red pepper, mushrooms, goat cheese & toast.', price: '$15', tags: ['V'] },
            { name: 'Tofu Veggie Hash', description: 'Seasoned crispy tofu, sweet potatoes, kale & bell peppers with tahini drizzle.', price: '$15', tags: ['VG', 'GF'] },
          ],
        },
        {
          title: 'Midday & Espresso',
          items: [
            { name: 'Thai Red Curry Bowl', description: 'Coconut red curry with roasted vegetables, steamed jasmine rice & cilantro (add chicken or tofu).', price: '$16', tags: ['VG', 'GF', 'Spicy'] },
            { name: 'Turkey Avocado Melt', description: 'Roasted turkey, cheddar, sliced avocado & pesto aioli grilled on artisan sourdough.', price: '$14' },
            { name: 'Spiced Desert Chai Latte', description: 'House-steeped cardamom cinnamon chai with steamed oat or whole milk.', price: '$5.50', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'antica-forma',
      name: 'Antica Forma',
      type: 'restaurant',
      category: 'Pizza & Italian',
      district: 'North Main',
      address: '267 N Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: '900°F wood-fired Neapolitan pizza & house-stretched mozzarella',
      summary:
        'Step inside this west-side North Main favorite (just north of W 200 N) for the crackle of an authentic brick wood-fired oven turning out blistered, leopard-spotted Neapolitan pies in 90 seconds. Antica Forma makes its mozzarella and pizza dough fresh daily, pairing classic Italian pies with handmade pasta and crisp salads.',
      highlights: ['Wood-Fired Brick Oven', 'House-Made Mozzarella', 'Local Favorite Pistachio Pizza', 'Craft Cocktails & Wine'],
      x: 874,
      y: 784,
      sprite: { kind: 'brick', wall: '#c76444', roof: '#4e271c', accent: '#4d8a4b', trim: '#f2e0c4', icon: 'pizza' },
      menuNote: 'Representative menu. Pizzas are personal 11-inch Neapolitan style; gluten-free crust available.',
      menu: [
        {
          title: 'Sfizi & Insalate',
          items: [
            { name: 'Arancini Siciliani', description: 'Crispy saffron risotto croquettes stuffed with ragù & fresh melted mozzarella.', price: '$13', tags: ['Popular'] },
            { name: 'Caprese Classica', description: 'House-pulled fior di latte mozzarella, heirloom tomatoes, fresh basil & aged balsamic.', price: '$14', tags: ['V', 'GF'] },
            { name: 'Bruschetta al Pomodoro', description: 'Wood-charred country bread rubbed with garlic, diced Roma tomatoes & EVOO.', price: '$11', tags: ['VG'] },
          ],
        },
        {
          title: 'Wood-Fired Neapolitan Pizza',
          items: [
            { name: 'Margherita Verace', description: 'Crushed San Marzano tomatoes, house-made fresh mozzarella, sweet basil & olive oil.', price: '$17', tags: ['Popular', 'V'] },
            { name: 'Pistachio & Sausage', description: 'Roasted pistachio pesto base, savory Italian sausage, fresh mozzarella & lemon zest.', price: '$21', tags: ['Popular'] },
            { name: 'Porchetta', description: 'Herb-roasted slow-cooked pork, provolone, rosemary oil & crispy blistered crust.', price: '$21' },
            { name: 'Diavola', description: 'San Marzano tomato sauce, spicy Calabrian salami, fresh mozzarella & chili oil.', price: '$20', tags: ['Spicy'] },
          ],
        },
        {
          title: 'Handmade Pasta & Dolce',
          items: [
            { name: 'Lasagna alla Bolognese', description: 'Layered fresh egg pasta, slow-simmered beef & pork ragù, creamy béchamel & Parmigiano.', price: '$22', tags: ['Popular'] },
            { name: 'Linguine con Polpette', description: 'Tender house-rolled Italian meatballs in bright basil marinara.', price: '$20' },
            { name: 'Tiramisu della Casa', description: 'Espresso-soaked ladyfingers layered with whipped mascarpone & dark cocoa.', price: '$10', tags: ['V'] },
          ],
        },
      ],
    },

    // ================= NORTH OF CENTER ST (WEST = ODD, EAST = EVEN) =================
    {
      id: 'love-muffin-cafe',
      name: 'Love Muffin Cafe',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '139 N Main St, Moab, UT 84532',
      hours: 'Daily 6:30 AM – 2:30 PM',
      priceTier: '$',
      tagline: 'Moab’s legendary dawn patrol stop for burritos, paninis & muffins',
      summary:
        'Before sunrise, hikers, climbers, and mountain bikers line up on the west side of Main Street (between W 100 N and W 200 N) for Love Muffin’s legendary scratch-made breakfast burritos, warm baked muffins, and espresso. Grab a Bombero burrito or pressed panini for the trail—it is pure Moab ritual.',
      highlights: ['Early 6:30 AM Trail Fuel', 'Famous Breakfast Burritos', 'Scratch Bakery & Espresso', 'Quick Counter Service'],
      x: 874,
      y: 912,
      sprite: { kind: 'cafe', wall: '#f0cb93', roof: '#b5492e', accent: '#629c5a', trim: '#4e2c1a', icon: 'muffin' },
      menuNote: 'Representative menu. Muffin flavors rotate every morning—arrive early for peak selection!',
      menu: [
        {
          title: 'Legendary Breakfast Burritos',
          items: [
            { name: 'The Wescial', description: 'Crisp bacon, fluffy eggs, sharp cheddar, Hatch green chiles & seasoned potatoes.', price: '$11.50', tags: ['Popular'] },
            { name: 'The Bombero', description: 'Smoky braised brisket, eggs, cheddar, creamy avocado & house spicy bombero sauce.', price: '$13.00', tags: ['Popular', 'Spicy'] },
            { name: 'The New Mexico', description: 'Savory chorizo, scrambled eggs, cheddar cheese & crispy breakfast potatoes.', price: '$11.50', tags: ['Spicy'] },
            { name: 'The Rooster', description: 'Slow-cooked pork, eggs, cheddar, tangy kimchi & sriracha BBQ drizzle.', price: '$12.50', tags: ['Spicy'] },
          ],
        },
        {
          title: 'Bowls & Paninis',
          items: [
            { name: 'Shaka Bowl', description: 'Warm quinoa, two eggs, fresh mozzarella, avocado, black beans & bright pico de gallo.', price: '$13.50', tags: ['V', 'GF'] },
            { name: 'Chipotle Turkey Panini', description: 'House-roasted turkey, pepper jack, greens & smoky chipotle mayo pressed golden.', price: '$13.50', tags: ['Popular'] },
            { name: 'Banh Mi Panini', description: 'Shredded braised pork, pickled veggies, cilantro & jalapeño aioli on crusty bread.', price: '$14.00' },
          ],
        },
        {
          title: 'Bakery & Coffee',
          items: [
            { name: 'Daily Scratch Muffin', description: 'Rotating favorites like blueberry crumb, pumpkin chocolate chip & lemon poppy.', price: '$4.50', tags: ['Popular', 'V'] },
            { name: 'Moab Mocha / Latte', description: 'Double-shot espresso with velvety steamed milk or oat milk (hot or iced).', price: '$5.25', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'doughbird',
      name: 'Doughbird',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '125 N Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 3:00 PM',
      priceTier: '$',
      tagline: 'Small-batch brioche donuts by morning, crispy fried chicken by midday',
      summary:
        'Moab’s happiest one-two punch on the west side of Main Street between W 100 N and W 200 N: pillowy hand-glazed brioche donuts and espresso in the morning, followed by golden buttermilk fried chicken sandwiches and waffle fries for lunch.',
      highlights: ['Brioche Donuts & Craft Coffee', 'Crispy Fried Chicken Lunch', 'Waffle Fries', 'Walk-Up Main St Vibe'],
      x: 874,
      y: 1064,
      sprite: { kind: 'cafe', wall: '#fff0d6', roof: '#e06356', accent: '#f6c25b', trim: '#4b2a1c', icon: 'donut' },
      menuNote: 'Donuts served starting at 7 AM until sold out; fried chicken starts at 11 AM.',
      menu: [
        {
          title: 'Morning Donuts & Espresso',
          items: [
            { name: 'Honey Glazed Brioche', description: 'Feather-light yeast donut dipped in warm vanilla-bean Utah honey glaze.', price: '$3.75', tags: ['Popular', 'V'] },
            { name: 'Maple Bacon Bar', description: 'Fluffy bar topped with pure maple icing & thick-cut candied bacon.', price: '$4.50', tags: ['Popular'] },
            { name: 'Desert Lavender Blueberry', description: 'Cake donut bursting with wild blueberries & subtle lavender glaze.', price: '$4.00', tags: ['V'] },
            { name: 'Cold Brew / Matcha Latte', description: 'Smooth 18-hour cold brew or ceremonial iced matcha with milk of choice.', price: '$5.25', tags: ['V'] },
          ],
        },
        {
          title: 'Crispy Chicken (11 AM+)',
          items: [
            { name: 'The Doughbird Chicken Sandwich', description: 'Crispy buttermilk fried chicken thigh, crunchy slaw, dill pickles & Doughbird sauce + waffle fries.', price: '$15.50', tags: ['Popular'] },
            { name: 'Nashville Hot Bird', description: 'Cayenne-brushed crispy chicken, pickles & cooling ranch on a toasted brioche bun + waffle fries.', price: '$16.00', tags: ['Spicy'] },
            { name: 'Fried Chicken Basket (3 pc)', description: 'Golden bone-in fried chicken served with house slaw, biscuit & waffle fries.', price: '$16.50' },
          ],
        },
      ],
    },
    {
      id: 'jailhouse-cafe',
      name: 'Jailhouse Cafe',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '101 N Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 1:00 PM (Seasonal)',
      priceTier: '$$',
      tagline: 'Historic 1885 courthouse & jail serving Moab’s most famous sit-down breakfast',
      summary:
        'Housed inside Grand County’s original 1880s adobe courthouse and jail right at the northwest corner of Main & W 100 North, Jailhouse Cafe is a treasured Moab breakfast landmark. Settle onto the sunny patio for ginger pancakes with Dutch apple butter, hearty scrambles, and thick-cut bacon.',
      highlights: ['Historic 1885 Building', 'Famous Ginger Pancakes', 'Sunny Garden Patio', 'NW Corner of Main & W 100 N'],
      x: 874,
      y: 1140,
      sprite: { kind: 'adobe', wall: '#d6a47c', roof: '#7c3f2c', accent: '#3d5a80', trim: '#4b2a1a', icon: 'pancake' },
      menuNote: 'Breakfast only! Seasonal winter closure may apply—check locally.',
      menu: [
        {
          title: 'Griddle & Sweet Classics',
          items: [
            { name: 'Ginger Pancakes', description: 'Spiced old-fashioned ginger buttermilk pancakes served with warm Dutch apple butter.', price: '$13.50', tags: ['Popular', 'V'] },
            { name: 'Swedish Pancakes', description: 'Delicate lacy crepes dusted with powdered sugar & tart imported lingonberries.', price: '$14.00', tags: ['Popular', 'V'] },
            { name: 'Whole-Grain Belgian Waffle', description: 'Crisp golden waffle topped with whipped butter & warm maple syrup.', price: '$13.00', tags: ['V'] },
          ],
        },
        {
          title: 'Savory Plates & Scrambles',
          items: [
            { name: 'Jailhouse Original Scramble', description: 'Three farm eggs scrambled with diced ham, cheddar, green onions, seasoned potatoes & toast.', price: '$16.00', tags: ['Popular'] },
            { name: 'Jailhouse Chorizo Scramble', description: 'Spicy pork chorizo, eggs, pepper jack, roasted peppers & house salsa with warm tortillas.', price: '$16.50', tags: ['Spicy'] },
            { name: 'Southwestern Eggs Benedict', description: 'Poached eggs & green chili pork on toasted English muffin with chipotle hollandaise.', price: '$17.50', tags: ['Popular'] },
            { name: 'Spinach, Feta & Mushroom Omelet', description: 'Fluffy three-egg omelet folded with sautéed cremini mushrooms, spinach & tangy feta.', price: '$16.00', tags: ['V', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'trailhead-public-house',
      name: 'Trailhead Public House & Eatery',
      type: 'restaurant',
      category: 'Brewery & Pub',
      district: 'Downtown Main St',
      address: '11 E 100 N, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Elevated tavern fare, green chili poutine & cold craft taps off Main St',
      summary:
        'Right on the northeast corner of Main Street and E 100 North, Trailhead Public House pairs cozy timber-tavern hospitality with standout pub food. Famous for crisp fish & chips, pork green chili poutine, and surprisingly thoughtful gluten-free comfort dishes.',
      highlights: ['NE Corner of Main & E 100 N', 'Strong Gluten-Free Options', 'Cold Craft Taps', 'Hearty Post-Trail Pub Fare'],
      x: 1055,
      y: 1130,
      sprite: { kind: 'pub', wall: '#8f5a38', roof: '#3d4c3b', accent: '#e5a93c', trim: '#3b1f12', icon: 'beer' },
      menuNote: 'Representative pub menu. Dedicated gluten-free fryer available for fries & select entrees.',
      menu: [
        {
          title: 'Pub Starters',
          items: [
            { name: 'Pork Green Chili Poutine', description: 'Crispy pub fries smothered in white cheddar curds & smoky Hatch green chili pork.', price: '$14', tags: ['Popular', 'GF'] },
            { name: 'Bar Q Outlaw Nachos', description: 'Crisp tortilla chips loaded with queso, slow-smoked meat, jalapeños, pico & BBQ drizzle.', price: '$16', tags: ['Popular'] },
            { name: 'Tavern Wings (8 pcs)', description: 'Crispy bone-in wings tossed in Buffalo, honey-sriracha, or garlic parmesan.', price: '$15', tags: ['GF'] },
          ],
        },
        {
          title: 'Mains & Baskets',
          items: [
            { name: 'Signature Fish & Chips', description: 'Beer-battered Alaskan cod fillets, crisp fries, house tartar sauce & tangy slaw.', price: '$19', tags: ['Popular'] },
            { name: 'Beer-Infused Pub Brat', description: 'Grilled bratwurst nestled in a toasted roll with warm sauerkraut & whole-grain mustard.', price: '$15' },
            { name: 'Trailhead Tavern Burger', description: 'Half-pound seared beef patty, aged cheddar, caramelized onions & pub sauce + fries.', price: '$17' },
          ],
        },
      ],
    },
    {
      id: 'moab-coffee-roasters',
      name: 'Moab Coffee Roasters',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '90 N Main St, Moab, UT 84532',
      hours: 'Daily 6:30 AM – 6:00 PM',
      priceTier: '$',
      tagline: 'In-house small-batch coffee roastery, smoothies & Italian gelato',
      summary:
        'Follow the aroma of freshly roasted beans to the southeast corner of Main Street & E 100 North. Moab Coffee Roasters pairs bright small-batch espresso and cold brew with flaky pastries, hearty bagels, fruit smoothies, and creamy Italian gelato.',
      highlights: ['SE Corner of Main & E 100 N', 'In-House Coffee Roaster', 'Gelato & Smoothies', 'Shaded Main St Patio'],
      x: 1048,
      y: 1272,
      sprite: { kind: 'cafe', wall: '#d99e6a', roof: '#5a3220', accent: '#3d8b8c', trim: '#381e12', icon: 'coffee' },
      menuNote: 'Representative cafe menu. Alternative milks (oat, almond, soy) available for all drinks.',
      menu: [
        {
          title: 'Espresso & Roastery Drinks',
          items: [
            { name: 'Red Rock Espresso Latte', description: 'House-roasted double espresso with velvety microfoam, hot or iced.', price: '$5.25', tags: ['Popular', 'V'] },
            { name: 'Moab Mudslide Mocha', description: 'Rich dark chocolate, caramel, double espresso & steamed milk.', price: '$5.75', tags: ['V'] },
            { name: 'Nitro Cold Brew', description: 'Cascading velvety single-origin cold brew poured straight from the tap.', price: '$5.50', tags: ['VG', 'Popular'] },
          ],
        },
        {
          title: 'Bites, Smoothies & Gelato',
          items: [
            { name: 'Green Chile Egg Bagel', description: 'Toasted artisan bagel with fried egg, pepper jack & mild roasted green chiles.', price: '$8.50', tags: ['V'] },
            { name: 'Canyon Berry Smoothie', description: 'Wild blueberries, strawberries, banana & apple juice blended frosty.', price: '$7.50', tags: ['VG', 'GF'] },
            { name: 'House-Made Gelato (2 Scoops)', description: 'Rotating creamy flavors including pistachio, stracciatella & prickly pear sorbetto.', price: '$6.50', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'moab-garage-co',
      name: 'Moab Garage Co.',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '78 N Main St, Moab, UT 84532',
      hours: 'Daily 7:00 AM – 3:00 PM',
      priceTier: '$$',
      tagline: 'Modern cafe serving craft coffee, avocado toast, bowls & homemade ice cream',
      summary:
        'A stylish, airy downtown café on the east side of Main Street between E Center St and E 100 N, Moab Garage Co. elevates breakfast and lunch with locally roasted espresso, loaded sourdough toasts, hearty breakfast sandwiches, fresh grain bowls, and creamy small-batch ice cream.',
      highlights: ['Craft Espresso Bar', 'Elevated Breakfast & Lunch', 'Small-Batch Ice Cream', 'Bright Modern Space'],
      x: 1048,
      y: 1378,
      sprite: { kind: 'modern', wall: '#e8e0cf', roof: '#3c454a', accent: '#d96b43', trim: '#2d3134', icon: 'coffee' },
      menuNote: 'Representative daytime menu. Gluten-free bread available for all toasts & sandwiches.',
      menu: [
        {
          title: 'Breakfast & Toasts',
          items: [
            { name: 'Garage Avocado Toast', description: 'Thick rustic sourdough, smashed avocado, pickled red onion, radish, microgreens & flaky salt.', price: '$12', tags: ['Popular', 'VG'] },
            { name: 'Brioche Breakfast Sando', description: 'Soft-scrambled egg, crispy bacon, aged white cheddar & smoky garlic aioli on warm brioche.', price: '$11.50', tags: ['Popular'] },
            { name: 'Green Chili Chilaquiles Bowl', description: 'Crisp tortilla strips simmered in salsa verde, topped with fried egg, crema & cotija.', price: '$14', tags: ['V', 'GF'] },
          ],
        },
        {
          title: 'Lunch & Treats',
          items: [
            { name: 'Desert Harvest Bowl', description: 'Farro, roasted sweet potato, baby kale, crispy chickpeas, avocado & lemon-tahini dressing.', price: '$15', tags: ['VG'] },
            { name: 'Banh Mi Chicken Sandwich', description: 'Herb-grilled chicken, quick-pickled carrots & daikon, cucumber, jalapeño & spicy mayo.', price: '$15', tags: ['Popular'] },
            { name: 'Small-Batch Waffle Cone', description: 'House-churned flavors like salted honey, toasted coconut & espresso chip.', price: '$6', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'josie-wyatts-grille',
      name: 'Josie Wyatt’s Grille',
      type: 'restaurant',
      category: 'Fine Dining & Grill',
      district: 'Center St & 100 W',
      address: '99 N 100 W (Hoodoo Moab), Moab, UT 84532',
      hours: 'Daily 7:00 AM – 10:30 AM & 5:00 PM – 9:30 PM',
      priceTier: '$$$',
      tagline: 'Chic modern Western grille & craft cocktail bar at the Hoodoo Moab',
      summary:
        'Named for pioneering Moab ranchwoman Josie Wyatt and nestled on the west side of N 100 West right by the Hoodoo Moab hotel (just south of W 100 N), this refined Western grille pairs sleek sandstone-and-leather ambiance with wood-grilled Utah steaks, Utah trout, and desert-botanical cocktails.',
      highlights: ['West Side of N 100 W (Hoodoo Moab)', 'Refined Western Steakhouse', 'Craft Cocktail Lounge', 'Breakfast & Dinner'],
      x: 285,
      y: 1140,
      sprite: { kind: 'lodge', wall: '#d4b494', roof: '#4a3228', accent: '#c98a3a', trim: '#2e1d16', icon: 'steak' },
      menuNote: 'Representative dinner menu. Also serves hearty Southwestern breakfast daily.',
      menu: [
        {
          title: 'Starters & Shareables',
          items: [
            { name: 'Smoked Trout Dip', description: 'House-smoked Utah trout whipped with crème fraîche, dill & charred sourdough.', price: '$15', tags: ['Popular'] },
            { name: 'Bison Tartare', description: 'Hand-cut grass-fed bison, cured egg yolk, shallots, capers & grilled crostini.', price: '$18' },
            { name: 'Roasted Beet & Burrata', description: 'Golden & red beets, creamy burrata, toasted pistachios & prickly pear vinaigrette.', price: '$15', tags: ['V', 'GF'] },
          ],
        },
        {
          title: 'Western Grille Entrees',
          items: [
            { name: 'Utah Ribeye Steak (14 oz)', description: 'Wood-grilled prime ribeye with smoked marrow butter, blistered broccolini & fingerlings.', price: '$46', tags: ['Popular', 'GF'] },
            { name: 'Braised Short Rib', description: 'Red-wine braised beef short rib over creamy smoked cheddar polenta.', price: '$38', tags: ['GF'] },
            { name: 'Josie’s Craft Burger', description: 'Wagyu beef patty, white cheddar, bacon jam & truffle fries.', price: '$22', tags: ['Popular'] },
          ],
        },
      ],
    },
    {
      id: 'arches-thai',
      name: 'Arches Thai',
      type: 'restaurant',
      category: 'Asian & Sushi',
      district: 'Center St & 100 W',
      address: '60 N 100 W, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Fragrant Thai curries, wok-fried noodles & crispy rolls just off Main',
      summary:
        'Tucked peacefully on the east side of N 100 West between W Center St and W 100 N (steps from the Food Truck Park), Arches Thai is a go-to spot for rich coconut curries, sizzling Pad Thai, and bold spice levels tailored from mild to Thai-hot.',
      highlights: ['Custom Spice Levels 1–5', 'Rich Coconut Curries', 'Vegan & GF Friendly', 'East Side of N 100 W'],
      x: 426,
      y: 1365,
      sprite: { kind: 'asian', wall: '#ebd3a7', roof: '#8f2924', accent: '#e0a43b', trim: '#4b2218', icon: 'noodle' },
      menuNote: 'Representative menu. Choice of chicken, pork, tofu, veggies, beef (+$2), or shrimp (+$3).',
      menu: [
        {
          title: 'Starters & Soups',
          items: [
            { name: 'Crispy Thai Spring Rolls (4)', description: 'Glass noodles, cabbage & carrots fried golden with sweet plum dipping sauce.', price: '$9', tags: ['VG'] },
            { name: 'Tom Kha Gai Soup', description: 'Fragrant coconut milk soup infused with galangal, lemongrass, kaffir lime & mushrooms.', price: '$13', tags: ['Popular', 'GF'] },
            { name: 'Chicken Satay Skewers', description: 'Grilled marinated chicken skewers served with rich peanut sauce & cucumber relish.', price: '$12', tags: ['GF'] },
          ],
        },
        {
          title: 'Noodles & Curries',
          items: [
            { name: 'Pad Thai', description: 'Stir-fried rice noodles with egg, bean sprouts, scallions, tamarind sauce & crushed peanuts.', price: '$17', tags: ['Popular', 'GF'] },
            { name: 'Drunken Noodles (Pad Kee Mao)', description: 'Wide flat rice noodles wok-tossed with Thai basil, bell peppers, chilies & dark soy.', price: '$18', tags: ['Popular', 'Spicy'] },
            { name: 'Massaman Curry', description: 'Velvety peanut-spiced coconut curry with tender potatoes, carrots, onions & cashews.', price: '$19', tags: ['GF'] },
            { name: 'Mango Sticky Rice', description: 'Warm sweet coconut sticky rice paired with ripe sliced golden mango.', price: '$9', tags: ['Popular', 'VG', 'GF'] },
          ],
        },
      ],
    },
    {
      id: 'miguels-baja-grill',
      name: 'Miguel’s Baja Grill',
      type: 'restaurant',
      category: 'Mexican & Southwestern',
      district: 'Downtown Main St',
      address: '51 N Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Lively Baja-style Mexican cantina famous for fish tacos & margaritas',
      summary:
        'A vibrant, energetic Moab staple since 1998 serving bright Baja coastal Mexican cuisine right on the west side of Main Street between W Center St and W 100 N. Kick off dinner with warm chips & salsa, order crispy Baja fish tacos or sizzling fajitas, and pair it with a fresh-lime margarita.',
      highlights: ['Famous Baja Fish Tacos', 'Fresh-Squeezed Margaritas', 'Lively Cantina Vibe', 'Main St Classic Since 1998'],
      x: 876,
      y: 1385,
      sprite: { kind: 'adobe', wall: '#e8a268', roof: '#2a7f8e', accent: '#d9483b', trim: '#5c2d1c', icon: 'taco' },
      menuNote: 'Representative menu. House salsa bar & warm tortilla chips served with table seating.',
      menu: [
        {
          title: 'Cantina Starters',
          items: [
            { name: 'Baja Guacamole & Chips', description: 'Chunky Hass avocados smashed to order with lime, jalapeño, tomato & cilantro.', price: '$11', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Chile Con Queso', description: 'Velvety melted jack & cheddar cheese dip with roasted green chiles & pico.', price: '$10', tags: ['V', 'GF'] },
            { name: 'Baja Shrimp Ceviche', description: 'Citrus-cured shrimp tossed with mango, cucumber, red onion & avocado.', price: '$15', tags: ['GF'] },
          ],
        },
        {
          title: 'Tacos & Baja Specialties',
          items: [
            { name: 'Miguel’s Famous Baja Fish Tacos', description: 'Beer-battered crispy cod, shredded cabbage, pico de gallo & creamy Baja white sauce + rice & beans.', price: '$19', tags: ['Popular'] },
            { name: 'Carnitas Chimichanga', description: 'Slow-braised pork shoulder wrapped in a crisp golden tortilla, topped with green chili & sour cream.', price: '$20' },
            { name: 'Sizzling Canyon Fajitas', description: 'Skillet of flame-grilled steak or chicken, peppers & onions with warm tortillas & guacamole.', price: '$24', tags: ['Popular'] },
            { name: 'Chile Relleno Plate', description: 'Fire-roasted poblano stuffed with Monterey Jack, lightly battered & topped with ranchero sauce.', price: '$18', tags: ['V'] },
          ],
        },
        {
          title: 'Margaritas & Sweets',
          items: [
            { name: 'Moab Sunset Margarita', description: '100% blue agave reposado, fresh lime, agave nectar & prickly pear float.', price: '$13', tags: ['Popular'] },
            { name: 'Warm Cinnamon Sopapillas', description: 'Puffy fried dough pastries dusted with cinnamon sugar & local clover honey.', price: '$8', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'the-spoke-on-center',
      name: 'The Spoke on Center',
      type: 'restaurant',
      category: 'Burgers & Diner',
      district: 'Downtown Main St',
      address: '5 N Main St, Moab, UT 84532',
      hours: 'Daily 11:00 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Bicycle-themed downtown hub for artisan burgers, patio brews & soft-serve',
      summary:
        'Anchored right at the iconic northwest corner of Main and W Center Street, The Spoke on Center celebrates Moab’s mountain-biking culture with a bustling dog-friendly covered patio, handcrafted daily burgers, crispy Moab Sprouts, local beers, and thick soft-serve shakes.',
      highlights: ['NW Corner of Main & Center', 'Dog-Friendly Covered Patio', 'Handcrafted Daily Burgers', 'Soft-Serve & Shakes'],
      x: 876,
      y: 1490,
      sprite: { kind: 'diner', wall: '#d9534f', roof: '#343a40', accent: '#f2c14e', trim: '#fff4df', icon: 'burger' },
      menuNote: 'Representative menu. Gluten-free buns and plant-based Impossible patties available.',
      menu: [
        {
          title: 'Shareables & Trail Starters',
          items: [
            { name: 'Moab Sprouts', description: 'Flash-fried Brussels sprouts tossed with smoky bacon, roasted garlic & sweet onions.', price: '$13', tags: ['Popular', 'GF'] },
            { name: 'Buffalo Loaded Fries', description: 'Crisp skin-on fries drizzled with buffalo sauce, blue cheese crumbles & scallions.', price: '$12', tags: ['V', 'Spicy'] },
            { name: 'Macaroni Poppers', description: 'Golden panko-crusted smoked gouda mac & cheese bites with chipotle ranch.', price: '$12', tags: ['V'] },
          ],
        },
        {
          title: 'Handcrafted Burgers & Sandwiches',
          items: [
            { name: 'Build Your Own Spoke Burger', description: 'Fresh hand-pressed beef patty with your choice of artisan cheese, toppings & fries.', price: '$16', tags: ['Popular'] },
            { name: 'The Hot Bird Sandwich', description: 'Crispy spicy buttermilk chicken breast, pickles, slaw & honey-chili glaze.', price: '$17', tags: ['Popular', 'Spicy'] },
            { name: 'Berkshire Pulled Pork', description: 'Slow-roasted tender pork tossed in smoky house BBQ sauce with creamy coleslaw.', price: '$16' },
            { name: 'Porcupine Rim Bacon Burger', description: 'Aged cheddar, thick-cut applewood bacon, crispy onion strings & Spoke burger sauce.', price: '$18', tags: ['Popular'] },
          ],
        },
        {
          title: 'Soft-Serve & Shakes',
          items: [
            { name: 'Oreo Cookie Blast Shake', description: 'Rich vanilla soft-serve spun thick with crushed Oreo cookies & whipped cream.', price: '$8', tags: ['Popular', 'V'] },
            { name: 'Swirl Soft-Serve Cone', description: 'Classic chocolate-vanilla swirl served high in a crisp waffle cone.', price: '$5.50', tags: ['V'] },
          ],
        },
      ],
    },

    // ================= SOUTH OF CENTER ST (WEST = EVEN, EAST = ODD) =================
    {
      id: 'pasta-jays',
      name: 'Pasta Jay’s',
      type: 'restaurant',
      category: 'Pizza & Italian',
      district: 'Downtown Main St',
      address: '4 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 10:00 PM',
      priceTier: '$$',
      tagline: 'Bustling corner Italian classic famed for enormous pasta plates & warm bread',
      summary:
        'Right at the bustling southwest corner of Main & W Center Street, Pasta Jay’s brings old-school red-sauce Italian energy to desert travelers hungry for serious carb-loading. Expect steaming baskets of garlic bread, massive plates of house lasagna and fettuccine, and lively patio tables.',
      highlights: ['SW Corner of Main & Center', 'Huge Carb-Loading Portions', 'Family-Owned Tradition', 'Full Cocktail Bar'],
      x: 874,
      y: 1624,
      sprite: { kind: 'brick', wall: '#d67856', roof: '#2f6e49', accent: '#f7e5c3', trim: '#542619', icon: 'pasta' },
      menuNote: 'Representative menu. Gluten-free pasta available on request.',
      menu: [
        {
          title: 'Antipasti & Salads',
          items: [
            { name: 'Jay’s Mozzarella Marinara', description: 'Baked fresh mozzarella bubbling in signature marinara with warm rustic garlic bread.', price: '$13', tags: ['Popular', 'V'] },
            { name: 'Fried Ravioli', description: 'Golden breaded cheese ravioli served with warm basil tomato dipping sauce.', price: '$12', tags: ['V'] },
            { name: 'Classic Caesar Salad', description: 'Crisp romaine, shaved Parmigiano, house garlic croutons & tangy Caesar dressing.', price: '$11' },
          ],
        },
        {
          title: 'Signature Pastas & Classics',
          items: [
            { name: 'Jay’s Homemade Lasagna', description: 'Towering slice of ricotta, seasoned beef, sausage, marinara & bubbling mozzarella.', price: '$23', tags: ['Popular'] },
            { name: 'Spaghetti & Giant Meatballs', description: 'Al dente spaghetti buried under slow-simmered marinara & two tender meatballs.', price: '$21', tags: ['Popular'] },
            { name: 'Fettuccine Alfredo con Pollo', description: 'Rich butter-parmesan cream sauce tossed with fettuccine & chargrilled chicken breast.', price: '$23' },
            { name: 'Chicken Parmigiana', description: 'Crispy hand-breaded chicken breast baked with marinara & mozzarella over linguine.', price: '$24' },
          ],
        },
        {
          title: 'Dolci',
          items: [
            { name: 'Sicilian Cannoli', description: 'Crisp pastry shell piped with sweet chocolate-chip ricotta cream.', price: '$8', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'peace-tree-cafe',
      name: 'Gloria’s (Peace Tree)',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '20 S Main St, Moab, UT 84532',
      hours: 'Daily 7:30 AM – 8:00 PM',
      priceTier: '$$',
      tagline: 'Sunny west-Main garden cafe with fresh juices, smoothies, bowls & brunch',
      summary:
        'A leafy oasis on the west side of S Main Street just south of Pasta Jay’s (formerly Peace Tree Cafe, now Gloria’s Corner Café) with colorful umbrellas, cold-pressed juices, vibrant salads, and crowd-pleasing comfort fare.',
      highlights: ['West Side of S Main St', 'Fresh Cold-Pressed Juices', 'Shaded Courtyard Patio', 'Vegan & Omnivore Friendly'],
      x: 874,
      y: 1704,
      sprite: { kind: 'cottage', wall: '#b8d8a8', roof: '#4e7a48', accent: '#f4b942', trim: '#3b4d2b', icon: 'leaf' },
      menuNote: 'Representative menu. Fresh juices pressed to order throughout the day.',
      menu: [
        {
          title: 'Fresh Juices & Smoothies',
          items: [
            { name: 'Desert Sunrise Juice', description: 'Fresh-pressed carrot, orange, ginger & turmeric root.', price: '$8.50', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Green Goddess Juice', description: 'Cucumber, celery, kale, green apple & fresh lemon.', price: '$8.50', tags: ['VG', 'GF'] },
            { name: 'Peace Berry Smoothie', description: 'Acai, strawberry, banana, spinach & almond milk.', price: '$9.00', tags: ['VG', 'GF'] },
          ],
        },
        {
          title: 'Bowls, Wraps & Grill',
          items: [
            { name: 'Peace Tree Buddha Bowl', description: 'Warm brown rice, roasted veggies, avocado, edamame, sesame tofu & ginger-miso glaze.', price: '$16', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Moab Veggie Club', description: 'Hummus, avocado, sprouts, cucumber, roasted red pepper & provolone on multigrain.', price: '$14', tags: ['V'] },
            { name: 'Utah Bison Burger', description: 'Lean grass-fed bison patty, pepper jack, green chili aioli & sweet potato fries.', price: '$19', tags: ['Popular'] },
          ],
        },
      ],
    },
    {
      id: 'red-rock-bakery',
      name: 'Red Rock Bakery & Cafe',
      type: 'restaurant',
      category: 'Cafes & Breakfast',
      district: 'Downtown Main St',
      address: '74 S Main St, Moab, UT 84532',
      hours: 'Daily 6:30 AM – 3:00 PM',
      priceTier: '$',
      tagline: 'Beloved downtown Moab scratch bakery for warm bagels, cinnamon rolls & coffee',
      summary:
        'A true Moab morning institution on the west side of S Main Street (immediately north of Zax Restaurant). Locals and adventure crews pack in early for toasted parmesan bagel sandwiches like the famous Howards and Bob’s, giant swirled cinnamon rolls, fresh muffins, hearty lunch melts, and iced espresso with frozen coffee cubes.',
      highlights: ['West Side of S Main St', 'Famous Bagel Sandwiches', 'Giant Glazed Cinnamon Rolls', 'Scratch Bakery & Espresso'],
      x: 874,
      y: 1784,
      sprite: { kind: 'cafe', wall: '#e8a87c', roof: '#9c3624', accent: '#f7d07a', trim: '#4b2316', icon: 'muffin' },
      menuNote: 'Representative menu. Fresh bagels, cookies & sweet bread loaves baked daily.',
      menu: [
        {
          title: 'Signature Bagel Sandwiches',
          items: [
            { name: 'Howards', description: 'Toasted parmesan bagel with savory sausage, egg, pepper jack, onion, tomato & jalapeño cream cheese.', price: '$12.00', tags: ['Popular', 'Spicy'] },
            { name: 'Bob’s Bagel', description: 'Toasted parmesan bagel stacked with crispy bacon, creamy avocado, lettuce, tomato, onion & cream cheese.', price: '$12.00', tags: ['Popular'] },
            { name: 'Lox Bagel', description: 'Toasted everything bagel with cream cheese, cold-smoked salmon, capers, tomato & red onion.', price: '$14.00', tags: ['Popular'] },
            { name: 'RRB Bagel', description: 'Toasted bagel with fluffy egg, melted cheese, garden vegetable cream cheese & fresh tomato.', price: '$9.00', tags: ['V'] },
            { name: 'Meg’s Veggie', description: 'Toasted bagel with egg, cheese, crisp garden veggies & signature veggie cream cheese.', price: '$12.00', tags: ['V'] },
            { name: 'Basic B. / Dirt Bag', description: 'Classic toasted egg & cheese bagel, or vegan avocado, roasted peppers, red onion & sriracha.', price: '$7.00', tags: ['V'] },
          ],
        },
        {
          title: 'Baked Goods, Lunch & Drinks',
          items: [
            { name: 'Giant Cinnamon Roll', description: 'Soft, warm swirled house pastry topped with rich sweet vanilla glaze.', price: '$6.00', tags: ['Popular', 'V'] },
            { name: 'Daily Scratch Muffin / Sweet Breads', description: 'Fresh-baked morning muffins ($4) and banana nut, lemon blueberry, or pumpkin loaves.', price: '$4.00+', tags: ['V'] },
            { name: 'RRB Club / Reuben / Avo Club Melt', description: 'Hearty toasted deli sandwiches served with soup or salad combo options.', price: '$12.50', tags: ['Popular'] },
            { name: 'Moab Espresso Latte & Fruit Smoothies', description: 'Fresh local espresso (iced drinks served with frozen coffee cubes!) & whole-fruit smoothies.', price: '$5.25', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'zax-restaurant',
      name: 'Zax Restaurant & Watering Hole',
      type: 'restaurant',
      category: 'Pizza & Italian',
      district: 'Downtown Main St',
      address: '96 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'High-energy Moab mainstay for wood-fired pizzas, burgers & giant salad bar',
      summary:
        'Anchored at the northwest corner of S Main Street & W 100 South (just south of Red Rock Bakery), Zax is a longtime Moab institution where families, river guides, and off-roaders gather for crispy brick-oven pizzas, towering burgers, a legendary soup-and-salad bar, and cold drafts in the adjoining watering hole.',
      highlights: ['NW Corner of S Main & W 100 S', 'Brick-Oven Pizza', 'Famous Soup & Salad Bar', 'Lively Watering Hole Bar'],
      x: 874,
      y: 1862,
      sprite: { kind: 'pub', wall: '#b86843', roof: '#4b2d22', accent: '#f0b429', trim: '#381e14', icon: 'pizza' },
      menuNote: 'Representative menu. All-you-can-eat fresh soup & salad bar available daily.',
      menu: [
        {
          title: 'Watering Hole Starters',
          items: [
            { name: 'Zax Soup & Salad Bar', description: 'Over 40 fresh toppings, crisp greens, pasta salads & two hot daily soups.', price: '$15', tags: ['Popular', 'V'] },
            { name: 'Garlic Cheese Breadsticks', description: 'Brick-oven baked dough brushed with garlic butter & melted mozzarella + marinara.', price: '$11', tags: ['V'] },
            { name: 'Fried Calamari Strips', description: 'Lightly breaded tender squid served with lemon & zesty remoulade.', price: '$14' },
          ],
        },
        {
          title: 'Brick-Oven Pizzas & Grill',
          items: [
            { name: 'Slickrock Supreme Pizza (12")', description: 'Pepperoni, Italian sausage, mushrooms, bell peppers, black olives & mozzarella.', price: '$21', tags: ['Popular'] },
            { name: 'Canyon BBQ Chicken Pizza (12")', description: 'Tangy BBQ sauce, grilled chicken, red onion, smoked gouda & fresh cilantro.', price: '$20', tags: ['Popular'] },
            { name: 'Zax Mountain Burger', description: 'Half-pound charbroiled burger, smoked bacon, cheddar, lettuce & fries.', price: '$17' },
            { name: 'Utah Fish & Chips', description: 'Golden battered cod with seasoned fries & house coleslaw.', price: '$18' },
          ],
        },
      ],
    },
    {
      id: 'spitfire-smokehouse',
      name: 'Spitfire Smokehouse + Taps',
      type: 'restaurant',
      category: 'BBQ & Smokehouse',
      district: 'Center St & 100 W',
      address: '2 S 100 W, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:00 PM',
      priceTier: '$$',
      tagline: 'Low-and-slow Texas-style brisket, tri-tip & local craft taps off Center St',
      summary:
        'Follow the oak-and-hickory woodsmoke to the southwest corner of W Center Street and S 100 West! Spitfire Smokehouse smokes brisket, tri-tip, and St. Louis ribs overnight until fork-tender, pairing generous platters with cast-iron jalapeño cornbread and rotating Utah craft taps.',
      highlights: ['SW Corner of W Center & S 100 W', 'Oak-Smoked Brisket & Tri-Tip', 'Rotating Utah Craft Taps', 'Shaded Patio Seating'],
      x: 285,
      y: 1632,
      sprite: { kind: 'smokehouse', wall: '#7f4f32', roof: '#3d251b', accent: '#e06d3b', trim: '#291710', icon: 'bbq' },
      menuNote: 'Representative BBQ menu. Smoked meats served daily until sold out.',
      menu: [
        {
          title: 'Smokehouse Platters',
          items: [
            { name: 'Texas Sliced Brisket Plate', description: 'Half-pound pepper-crusted beef brisket smoked 14 hours, pickles, onions, cornbread & 2 sides.', price: '$24', tags: ['Popular', 'GF'] },
            { name: 'Spitfire Two-Meat Combo', description: 'Choose any two: brisket, pulled pork, smoked tri-tip, jalapeño cheddar sausage, or ribs + 2 sides.', price: '$27', tags: ['Popular'] },
            { name: 'Half Rack St. Louis Ribs', description: 'Dry-rubbed pork ribs glazed with tangy bourbon BBQ sauce & 2 scratch sides.', price: '$25', tags: ['GF'] },
          ],
        },
        {
          title: 'Sandwiches & Scratch Sides',
          items: [
            { name: 'Smoked Tri-Tip French Dip', description: 'Thinly sliced oak-smoked tri-tip, provolone & caramelized onions on a toasted hoagie + au jus.', price: '$18', tags: ['Popular'] },
            { name: 'Pulled Pork Stack', description: 'Hickory-smoked pork shoulder topped with crisp apple slaw on a warm brioche bun.', price: '$16' },
            { name: 'Smoked Gouda Mac & Cheese', description: 'Creamy three-cheese elbow macaroni baked with crispy breadcrumb topping.', price: '$6.50', tags: ['V'] },
            { name: 'Honey Jalapeño Cornbread', description: 'Warm cast-iron skillet cornbread served with whipped honey butter.', price: '$5', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'desert-bistro',
      name: 'Desert Bistro',
      type: 'restaurant',
      category: 'Fine Dining & Grill',
      district: 'Center St & 100 W',
      address: '36 S 100 W, Moab, UT 84532',
      hours: 'Tue – Sun 5:00 PM – 9:30 PM (Seasonal Mar – Dec)',
      priceTier: '$$$',
      tagline: 'Moab’s flagship fine-dining garden bistro with Southwestern flair',
      summary:
        'Set in an intimate historic cottage with a twinkling garden patio on the west side of S 100 West (between W Center St and Mill Creek), Desert Bistro is Moab’s premier special-occasion restaurant. Chef Karl Kelley’s adventurous Southwestern-international menu showcases wild game, hand-made pastas, seared scallops, and an acclaimed wine cellar.',
      highlights: ['West Side of S 100 W', 'Moab’s Premier Fine Dining', 'Romantic Garden Patio', 'Book Reservations Early'],
      x: 285,
      y: 1755,
      sprite: { kind: 'lodge', wall: '#e6c8a8', roof: '#5a352a', accent: '#769c65', trim: '#3b2119', icon: 'wine' },
      menuNote: 'Representative seasonal dinner menu. Typically open March through December.',
      menu: [
        {
          title: 'Artisan Starters',
          items: [
            { name: 'Bacon-Wrapped Stuffed Dates', description: 'Medjool dates filled with creamy chèvre, wrapped in smoky bacon & pomegranate molasses.', price: '$16', tags: ['Popular', 'GF'] },
            { name: 'Bison Empanadas', description: 'Flaky turnovers filled with spiced Utah bison, rich Bistro molé & grilled mango salsa.', price: '$18', tags: ['Popular'] },
            { name: 'Pumpkin Mascarpone Ravioli', description: 'Hand-folded pasta finished with maple brown butter, crispy sage & toasted piñon nuts.', price: '$17', tags: ['V'] },
            { name: 'Seared Sea Scallops', description: 'Caramelized diver scallops over lemon-adobo beurre blanc & sweet corn purée.', price: '$21', tags: ['GF'] },
          ],
        },
        {
          title: 'Main Courses',
          items: [
            { name: 'Gorgonzola & Piñon Beef Tenderloin', description: 'Center-cut filet crusted with toasted pine nuts & creamy gorgonzola, port demi-glace.', price: '$49', tags: ['Popular', 'GF'] },
            { name: 'Crispy Duck Confit', description: 'Slow-cooked duck leg with blackberry-chipotle reduction & Yukon gold mash.', price: '$42', tags: ['GF'] },
            { name: 'Rattlesnake-Spiced Elk Medallions', description: 'Seared Rocky Mountain elk with roasted root vegetables & huckleberry jus.', price: '$48', tags: ['Popular', 'GF'] },
            { name: 'Fresh Market Fish', description: 'Nightly flown-in wild fish prepared with seasonal Southwestern accompaniments.', price: '$40', tags: ['GF'] },
          ],
        },
      ],
    },
    {
      id: 'sabaku-sushi',
      name: 'Sabaku Sushi',
      type: 'restaurant',
      category: 'Asian & Sushi',
      district: 'Center St & 100 W',
      address: '90 E Center St, Moab, UT 84532',
      hours: 'Tue – Sat 5:00 PM – 9:30 PM',
      priceTier: '$$$',
      tagline: 'Moab’s beloved desert sushi bar with inventive rolls & celiac-safe kitchen',
      summary:
        'A surprise oasis of fresh fish on the south side of East Center Street (west of 100 E), Sabaku Sushi pairs creative Southwestern-meets-Japanese specialty rolls with warm sakes and cocktails. Over 90% of the menu can be prepared gluten-free, plus an impressive dedicated vegan sushi selection.',
      highlights: ['90%+ Gluten-Free Friendly', 'Dedicated Vegan Sushi Menu', 'Celiac-Safe Tempura Fryer', 'Reservations Recommended'],
      x: 1102,
      y: 1632,
      sprite: { kind: 'asian', wall: '#dce0d9', roof: '#2d4759', accent: '#d9534f', trim: '#292929', icon: 'sushi' },
      menuNote: 'Representative dinner menu. Gluten-free tamari & rice-flour tempura available across most rolls.',
      menu: [
        {
          title: 'Small Plates & Starters',
          items: [
            { name: 'Garlic Chili Edamame', description: 'Steamed soy pods wok-seared with toasted sesame, garlic & red chili flakes.', price: '$8', tags: ['VG', 'GF', 'Spicy'] },
            { name: 'Sabaku Vegan Ceviche', description: 'Hearts of palm, mango, avocado, cucumber & cilantro in bright yuzu-lime citrus.', price: '$13', tags: ['Popular', 'VG', 'GF'] },
            { name: 'Hamachi Carpaccio', description: 'Thinly sliced yellowtail with jalapeño, micro-cilantro & ponzu citrus.', price: '$18', tags: ['GF'] },
          ],
        },
        {
          title: 'Specialty Desert Rolls',
          items: [
            { name: 'Moab Roll', description: 'Tempura shrimp & avocado topped with spicy tuna, crispy shallots & sweet unagi glaze.', price: '$19', tags: ['Popular', 'Spicy'] },
            { name: 'Delicate Arch Roll', description: 'Fresh salmon, mango & cucumber topped with seared albacore & citrus-miso drizzle.', price: '$18', tags: ['Popular', 'GF'] },
            { name: 'Red Rock Surf & Turf Roll', description: 'Tempura lobster & asparagus crowned with seared Wagyu beef & truffle-ponzu.', price: '$23' },
            { name: 'Canyon Green Roll (Vegan)', description: 'Tempura sweet potato & cucumber wrapped in avocado with roasted sesame sauce.', price: '$15', tags: ['VG', 'GF'] },
          ],
        },
        {
          title: 'Nigiri & Sashimi',
          items: [
            { name: 'Chef’s Sashimi Flight (9 pcs)', description: 'Daily selection of sustainable salmon, bluefin tuna & yellowtail.', price: '$26', tags: ['GF'] },
          ],
        },
      ],
    },
    {
      id: 'singha-thai',
      name: 'Singha Thai Cuisine',
      type: 'restaurant',
      category: 'Asian & Sushi',
      district: 'Center St & 100 W',
      address: '92 E Center St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Warm Center Street spot for authentic Thai curries, noodle bowls & Thai tea',
      summary:
        'Right along charming East Center Street beside Sabaku Sushi (just west of 100 E), Singha Thai serves steaming bowls of fragrant Panang curry, smoky Pad See Ew, and crisp papaya salad in an intimate, relaxed dining room. Don’t skip the creamy iced Thai tea after a dusty desert afternoon.',
      highlights: ['Authentic Center St Gem', 'Silky Panang & Green Curries', 'Great Takeout Spot', 'Iced Thai Tea'],
      x: 1180,
      y: 1632,
      sprite: { kind: 'asian', wall: '#f2dfb8', roof: '#7a2f3b', accent: '#f2b84b', trim: '#4a1c24', icon: 'noodle' },
      menuNote: 'Representative menu. Most dishes easily adapted vegetarian, vegan, or gluten-free.',
      menu: [
        {
          title: 'Appetizers & Salads',
          items: [
            { name: 'Fresh Summer Rolls', description: 'Rice paper rolls filled with herbs, vermicelli, lettuce & shrimp or tofu + peanut sauce.', price: '$9.50', tags: ['GF'] },
            { name: 'Som Tum (Papaya Salad)', description: 'Shredded green papaya pounded with lime, chilies, green beans, tomatoes & peanuts.', price: '$13', tags: ['Spicy', 'GF'] },
            { name: 'Cream Cheese Wontons', description: 'Crisp golden pastries filled with herbed cream cheese & sweet chili dip.', price: '$9', tags: ['V'] },
          ],
        },
        {
          title: 'Curries & Wok Favorites',
          items: [
            { name: 'Panang Curry', description: 'Rich nutty red curry simmered with coconut cream, kaffir lime leaves & bell pepper.', price: '$18', tags: ['Popular', 'GF'] },
            { name: 'Pad See Ew', description: 'Charred wide rice noodles with Chinese broccoli, egg & savory sweet black soy.', price: '$17', tags: ['Popular'] },
            { name: 'Green Curry', description: 'Vibrant green chili coconut curry with bamboo shoots, eggplant & sweet Thai basil.', price: '$18', tags: ['GF', 'Spicy'] },
            { name: 'Sweet Thai Iced Tea', description: 'Spiced black tea poured over ice and crowned with silky condensed milk.', price: '$5', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: '98-center',
      name: '98 Center Moab',
      type: 'restaurant',
      category: 'Asian & Sushi',
      district: 'Center St & 100 W',
      address: '98 E Center St, Moab, UT 84532',
      hours: 'Wed – Sun 11:30 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Hip Vietnamese fusion lounge serving house-simmered pho, banh mi & craft cocktails',
      summary:
        'Anchored at the southwest corner of E Center Street & 100 East (across from the Moab Museum), 98 Center is one of Moab’s coolest dining rooms—mixing rich 24-hour Vietnamese pho broths, crisp banh mi baguettes, inventive Philly cheesesteaks, and bold craft cocktails.',
      highlights: ['SW Corner of E Center & 100 E', 'House-Simmered Pho', 'Creative Banh Mi & Nachos', 'Standout Vegan Options'],
      x: 1255,
      y: 1632,
      sprite: { kind: 'modern', wall: '#d6e3dc', roof: '#2d5a4c', accent: '#e76f51', trim: '#1d362e', icon: 'bowl' },
      menuNote: 'Representative menu. Gluten-free rice noodles & Konjac noodles available for all pho bowls.',
      menu: [
        {
          title: 'Small Plates & Fusion Starters',
          items: [
            { name: 'Banh Mi Nachos', description: 'Crisp wonton chips topped with pulled pork or tofu, pickled daikon, jalapeños & spicy mayo.', price: '$15', tags: ['Popular'] },
            { name: 'Kimchi Deviled Eggs', description: 'House-pickled eggs topped with zippy fermented kimchi & toasted sesame.', price: '$9', tags: ['GF'] },
            { name: 'Crispy Pork Belly Plate', description: 'Caramelized five-spice Kurobuta pork belly with pickled slaw & chili-lime dip.', price: '$15' },
          ],
        },
        {
          title: 'Signature Pho Bowls',
          items: [
            { name: 'Wagyu Beef Pho', description: 'Aromatic slow-simmered beef broth, tender Wagyu sirloin, chuck roast, rice noodles & fresh herbs.', price: '$20', tags: ['Popular', 'GF'] },
            { name: 'Kurobuta Pork Pho', description: 'Savory broth with braised pulled pork, jammy soft-boiled egg, scallions & bean sprouts.', price: '$19', tags: ['Popular'] },
            { name: 'Organic Chicken Pho', description: 'Clean ginger-herb broth, shredded organic chicken & earthy shiitake mushrooms.', price: '$18', tags: ['GF'] },
            { name: 'Portobello Vegan Pho', description: 'Deeply roasted vegan umami broth, seared portobello, organic tofu & fresh Thai basil.', price: '$18', tags: ['VG', 'GF'] },
          ],
        },
        {
          title: 'Banh Mi & Sandwiches',
          items: [
            { name: 'Classic Pork Banh Mi', description: 'Crusty toasted baguette, house pâté, braised pork, pickled carrots & daikon, cucumber & cilantro.', price: '$16', tags: ['Popular'] },
            { name: 'Cheffy’s Hometown Philly', description: 'Shaved ribeye (or vegan roasted mushroom), caramelized onions & melted provolone.', price: '$17' },
          ],
        },
      ],
    },

    // ================= SOUTH MAIN & MILL CREEK =================
    {
      id: 'moab-diner',
      name: 'Moab Diner',
      type: 'restaurant',
      category: 'Burgers & Diner',
      district: 'South Main',
      address: '189 S Main St, Moab, UT 84532',
      hours: 'Daily 6:30 AM – 9:00 PM',
      priceTier: '$',
      tagline: 'Retro 1960s roadside diner for all-day breakfast, green chili & thick shakes',
      summary:
        'With glowing neon, vinyl booths, and sizzling flattop grills on the east side of S Main Street just north of E 200 S, Moab Diner is pure classic American road-trip nostalgia. Fuel up with giant buttermilk pancakes and green chili skillets at dawn, or swing back at night for burgers, pie, and old-fashioned ice cream shakes.',
      highlights: ['East Side of S Main (Near E 200 S)', 'Retro Neon Landmark', 'Famous Green Chili Breakfast', 'Old-Fashioned Soda Fountain'],
      x: 1048,
      y: 2148,
      sprite: { kind: 'diner', wall: '#f3ebd8', roof: '#2a9d8f', accent: '#e63946', trim: '#2b2d42', icon: 'shake' },
      menuNote: 'Representative all-day diner menu. Green chili is a local must-try!',
      menu: [
        {
          title: 'Famous Diner Breakfasts',
          items: [
            { name: 'Moab Diner Green Chili Plate', description: 'Two eggs any style, hash browns & warm tortilla smothered in signature pork green chili.', price: '$14.50', tags: ['Popular', 'Spicy'] },
            { name: 'Chicken Fried Steak & Eggs', description: 'Crispy hand-breaded steak with country pepper gravy, two eggs, hash browns & toast.', price: '$16.50', tags: ['Popular'] },
            { name: 'Short Stack Buttermilk Pancakes', description: 'Two plate-sized golden pancakes with whipped butter & maple syrup.', price: '$9.50', tags: ['V'] },
          ],
        },
        {
          title: 'Burgers, Plates & Fountain',
          items: [
            { name: 'Green Chili Cheeseburger', description: 'Charbroiled patty topped with melted Swiss, roasted green chiles & crisp fries.', price: '$14.50', tags: ['Popular'] },
            { name: 'Classic Reuben Sandwich', description: 'Lean corned beef, Swiss, sauerkraut & Thousand Island grilled on marbled rye.', price: '$14.00' },
            { name: 'Hand-Dipped Milkshake / Malt', description: 'Real hard-pack ice cream spun thick—chocolate, strawberry, huckleberry, or Oreo.', price: '$7.25', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'fiesta-mexicana',
      name: 'Fiesta Mexicana',
      type: 'restaurant',
      category: 'Mexican & Southwestern',
      district: 'South Main',
      address: '202 S Main St, Moab, UT 84532',
      hours: 'Daily 11:00 AM – 9:30 PM',
      priceTier: '$$',
      tagline: 'Festive family-run Mexican restaurant with giant margaritas & sizzling platters',
      summary:
        'A vibrant, welcoming family favorite at the southwest corner of S Main Street & W 200 South known for blazing-fast service, generous combination plates, rich mole sauces, and giant frosty margaritas.',
      highlights: ['SW Corner of S Main & W 200 S', 'Fast, Friendly Family Service', 'Giant Frosty Margaritas', 'Great for Big Groups'],
      x: 874,
      y: 2262,
      sprite: { kind: 'adobe', wall: '#f2b866', roof: '#c84b31', accent: '#2a9d8f', trim: '#5c2b16', icon: 'taco' },
      menuNote: 'Representative menu. Warm chips and house-made red salsa served complimentary.',
      menu: [
        {
          title: 'Appetizers',
          items: [
            { name: 'Queso Fundido', description: 'Melted chihuahua cheese baked with savory chorizo & warm flour tortillas.', price: '$12', tags: ['Popular'] },
            { name: 'Fiesta Super Nachos', description: 'Crisp chips piled with seasoned beef or chicken, refried beans, melted cheese, guac & crema.', price: '$14' },
          ],
        },
        {
          title: 'House Specialties',
          items: [
            { name: 'Carne Asada Plate', description: 'Flame-grilled skirt steak served with green onions, guacamole, rice, beans & warm tortillas.', price: '$23', tags: ['Popular', 'GF'] },
            { name: 'Pollo en Mole', description: 'Tender chicken breast simmered in rich sweet-and-spicy chocolate-chile poblano mole.', price: '$20', tags: ['Popular'] },
            { name: 'Street Tacos Trio', description: 'Three double corn tortillas with carne asada, al pastor, or carnitas, cilantro & lime.', price: '$17', tags: ['GF'] },
            { name: 'Enchiladas Suizas', description: 'Three shredded chicken enchiladas smothered in tangy tomatillo green sauce & Monterey Jack.', price: '$18', tags: ['GF'] },
          ],
        },
        {
          title: 'Drinks & Desserts',
          items: [
            { name: 'Fiesta Jumbo Margarita', description: 'Classic lime, mango, or strawberry served on the rocks or frozen with salted rim.', price: '$13', tags: ['Popular'] },
            { name: 'Crispy Churros & Ice Cream', description: 'Warm cinnamon-sugar churros paired with vanilla ice cream & caramel drizzle.', price: '$8', tags: ['V'] },
          ],
        },
      ],
    },
    {
      id: 'milts-stop-and-eat',
      name: 'Milt’s Stop & Eat',
      type: 'restaurant',
      category: 'Burgers & Diner',
      district: 'Mill Creek',
      address: '356 S Mill Creek Dr, Moab, UT 84532',
      hours: 'Daily 11:00 AM – 8:00 PM (Seasonal)',
      priceTier: '$',
      tagline: 'Moab’s oldest restaurant (est. 1954) — grass-fed burgers, tots & legendary shakes',
      summary:
        'Perched on the northeast corner of Fourth East Street and S Mill Creek Drive right beside the cottonwoods of Mill Creek since 1954, Milt’s Stop & Eat is Moab’s most beloved culinary time capsule. Every burger is hand-pattied from local grass-fed beef and best enjoyed with crispy tater tots and a hand-spun milkshake.',
      highlights: ['NE Corner of 400 E & Mill Creek Dr', 'Moab’s Oldest Spot (Since 1954)', 'Local Grass-Fed Beef Burgers', 'Legendary Hand-Spun Shakes'],
      x: 1748,
      y: 2312,
      sprite: { kind: 'shack', wall: '#f6ebd0', roof: '#c43e2f', accent: '#f2b84b', trim: '#4b2316', icon: 'burger' },
      menuNote: 'Representative menu. Vegetarian black-bean patties & gluten-free buns available!',
      menu: [
        {
          title: 'Iconic Grass-Fed Burgers',
          items: [
            { name: 'Classic Milt’s Cheeseburger', description: 'Hand-pattied local grass-fed beef, sharp American cheese, lettuce, onion, pickle & house sauce.', price: '$11.50', tags: ['Popular'] },
            { name: 'Santa Fe Cheeseburger', description: 'Topped with roasted green chiles, melted cheddar, crisp lettuce, tomato & smoky chipotle sauce.', price: '$13.50', tags: ['Popular', 'Spicy'] },
            { name: 'Cowboy-Jalapeño Burger', description: 'Melted cheddar, spicy jalapeños, crispy golden onion ring & classic Utah fry sauce.', price: '$13.50', tags: ['Spicy'] },
            { name: 'Blue-Moon-Bacon Burger', description: 'Tangy blue cheese crumbles, thick crispy bacon, lettuce, tomato & mayo.', price: '$14.00' },
            { name: 'Utah Elk Cheeseburger', description: 'Savory lean Rocky Mountain elk patty seared juicy with cheddar & classic fixings.', price: '$15.50' },
          ],
        },
        {
          title: 'Melts, Sides & Famous Shakes',
          items: [
            { name: 'Sourdough Patty Melt', description: 'Seared beef patty, grilled sweet onions, mushrooms & melted Swiss on toasted sourdough.', price: '$13.50' },
            { name: 'Chipotle-Green Chili Fries', description: 'Golden fries or crispy tater tots loaded with green chili, cheddar & chipotle drizzle.', price: '$8.50', tags: ['Popular', 'V'] },
            { name: 'Hand-Spun Soft-Serve Shake', description: 'Thick retro shakes—fresh banana, chocolate malt, huckleberry, peanut butter fudge, or Oreo.', price: '$6.75', tags: ['Popular', 'V'] },
          ],
        },
      ],
    },
    {
      id: 'moab-brewery',
      name: 'The Moab Brewery',
      type: 'restaurant',
      category: 'Brewery & Pub',
      district: 'South Main',
      address: '686 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 10:00 PM',
      priceTier: '$$',
      tagline: 'Moab’s original microbrewery pouring Dead Horse Ale & hearty pub classics',
      summary:
        'A massive, high-energy gathering place on the west side of South Main (US-191, just north of Dogwood Ave) and Moab’s only microbrewery since 1996. Sip house-brewed Dead Horse Amber Ale or Johnny’s IPA alongside towering Brewhouse Burgers, Rocket Bike Lager fish & chips, and giant soft pretzels.',
      highlights: ['West Side of South Main', 'Moab’s Only Microbrewery', 'House-Brewed Craft Beers', 'On-Site Beer Package Shop'],
      x: 1062,
      y: 2696,
      sprite: { kind: 'brewery', wall: '#b87643', roof: '#4e2f1e', accent: '#e5a93c', trim: '#2d180e', icon: 'beer' },
      menuNote: 'Representative brewery menu. Ask about seasonal small-batch taps & house-made root beer.',
      menu: [
        {
          title: 'Brewery Starters',
          items: [
            { name: 'Rocket Bike Lager Pretzel', description: 'Giant warm Bavarian pretzel baked with house lager, served with beer cheese & pub mustard.', price: '$13', tags: ['Popular', 'V'] },
            { name: 'Jalapeño Beer Fries', description: 'Crisp dusted jalapeño strips served with velvety house beer-cheese dipping soup.', price: '$12', tags: ['V', 'Spicy'] },
            { name: 'Pulled Pork Nachos', description: 'Mountain of tortilla chips layered with braised pork, beer queso, jalapeños & pico.', price: '$16' },
          ],
        },
        {
          title: 'Brewery Burgers & Entrees',
          items: [
            { name: 'Moab Monster Burger', description: 'Half-pound burger piled with bacon, mushrooms, cheddar, BBQ sauce, onion ring & Dead Horse aioli.', price: '$19', tags: ['Popular'] },
            { name: 'Brewhouse Green Chili Burger', description: 'Hatch green chiles, applewood bacon, Monterey Jack & Dead Horse Ale aioli + fries.', price: '$18', tags: ['Popular', 'Spicy'] },
            { name: 'Rocket Bike Fish & Chips', description: 'Crisp lager-battered cod fillets with seasoned fries, tartar sauce & slaw.', price: '$20' },
            { name: 'Johnny’s IPA Beer Can Chicken', description: 'Half roasted herb chicken infused with hoppy IPA, served with garlic mash & veggies.', price: '$23' },
          ],
        },
        {
          title: 'Flagship House Brews',
          items: [
            { name: 'Dead Horse Amber Ale (Pint)', description: 'Balanced English-style amber mild ale with toasted caramel malt & smooth finish.', price: '$7', tags: ['Popular'] },
            { name: 'Johnny’s American IPA (Pint)', description: 'Bright citrus & pine hop aroma crafted for dusty post-ride refreshment.', price: '$7', tags: ['Popular'] },
            { name: 'Desert Sunset House Root Beer', description: 'Craft-brewed non-alcoholic vanilla-sassafras root beer on draft.', price: '$5', tags: ['VG'] },
          ],
        },
      ],
    },
    {
      id: 'the-blu-pig',
      name: 'The Blu Pig',
      type: 'restaurant',
      category: 'BBQ & Smokehouse',
      district: 'South Main',
      address: '811 S Main St, Moab, UT 84532',
      hours: 'Daily 11:30 AM – 10:00 PM',
      priceTier: '$$',
      tagline: 'Award-winning slow-smoked BBQ, live nightly blues & craft whiskey bar',
      summary:
        'Where smoky Southern barbecue meets live blues music on the east side of South Main (US-191, across from Dogwood Ave). The Blu Pig slow-smokes baby back ribs, brisket, and pulled pork over hickory and pecan wood, serving them with jalapeño hushpuppies, whiskey cocktails, and foot-stomping live bands.',
      highlights: ['East Side of South Main', 'Live Blues Music Nightly', 'Award-Winning Ribs & Brisket', 'Dog-Friendly Patio'],
      x: 1268,
      y: 2748,
      sprite: { kind: 'smokehouse', wall: '#4f6d8a', roof: '#33231c', accent: '#f0a242', trim: '#1d2d3d', icon: 'bbq' },
      menuNote: 'Representative menu. Live blues musicians typically perform most evenings during peak season.',
      menu: [
        {
          title: 'Blues Starters',
          items: [
            { name: 'Smoked Wing Basket', description: 'Hickory-smoked jumbo wings finished crisp on the grill with signature dry rub or BBQ.', price: '$15', tags: ['Popular', 'GF'] },
            { name: 'Fried Green Tomatoes', description: 'Cornmeal-crusted green tomato slices topped with pimento cheese & remoulade.', price: '$12', tags: ['V'] },
            { name: 'Brisket Burnt Ends', description: 'Caramelized smoky brisket point cubes glazed in sweet-heat espresso BBQ sauce.', price: '$16', tags: ['Popular'] },
          ],
        },
        {
          title: 'Pitmaster Plates & Sandwiches',
          items: [
            { name: 'Blu Pig Baby Back Ribs (Half Rack)', description: 'Fall-off-the-bone pecan-smoked pork ribs served with Texas toast & two homemade sides.', price: '$26', tags: ['Popular', 'GF'] },
            { name: 'The Blues Trio Platter', description: 'Sliced brisket, pulled pork & quarter rack of ribs with coleslaw, baked beans & cornbread.', price: '$30', tags: ['Popular'] },
            { name: 'The Carolina Pig Sandwich', description: 'Heaping mound of pulled pork crowned with tangy vinegar slaw on a toasted bun.', price: '$16' },
            { name: 'Banana Pudding Jar', description: 'Layers of vanilla custard, fresh bananas, Nilla wafers & torched meringue.', price: '$8', tags: ['V'] },
          ],
        },
      ],
    },
  ];
})(window.MoabMap);
