package com.maisie.app.data

object MaisieRepository {

    val onboardingSlides = listOf(
        OnboardingSlide(
            eyebrow = "HI, I'M MAISIE",
            title = "Good style,\ngood mood",
            body = "My daily looks, slow travel and the little things that make an ordinary day feel lovely.",
            palette = EditorialPalette(0xFF4A372B, 0xFF8C6B54, 0xFFC7AD93, 0xFFE8D5BF, "sun")
        ),
        OnboardingSlide(
            eyebrow = "TRAVEL WITH ME",
            title = "Places I keep\ngoing back to",
            body = "Journal notes, vlogs and the cafés, beaches and hotels I would send a friend to.",
            palette = EditorialPalette(0xFF284757, 0xFF6B8A94, 0xFFD9B68E, 0xFFF5E6D3, "arch")
        ),
        OnboardingSlide(
            eyebrow = "SHOP MY FAVOURITES",
            title = "Wear the look\nin a tap",
            body = "Every outfit comes with its pieces, and everything I recommend I've bought and worn myself.",
            palette = EditorialPalette(0xFF3E2D24, 0xFF9C7252, 0xFFDCC4AD, 0xFFFBF7F1, "sparkle")
        )
    )

    val products = listOf(
        ProductItem(
            id = "riviera-sunglasses",
            brand = "SOLENNE",
            name = "Riviera Sunglasses",
            category = "Accessories",
            priceUsd = 49.00,
            rating = 4.8,
            reviewCount = 312,
            isNew = false,
            colors = listOf("Black" to 0xFF1F1A17, "Tortoise" to 0xFF7B4A2A),
            quote = "The shape I pack for every single trip. Lightweight enough to forget you're wearing them, structured enough to pull a simple tee together.",
            details = listOf(
                "Acetate frame",
                "UV400 lenses",
                "Comes with a linen pouch"
            ),
            palette = EditorialPalette(0xFF8A7562, 0xFFC4B09A, 0xFFE9DDCD, 0xFF2A1F19, "glasses")
        ),
        ProductItem(
            id = "cognac-top-handle",
            brand = "ATELIER VEY",
            name = "Cognac Top Handle",
            category = "Bags",
            priceUsd = 89.00,
            rating = 4.9,
            reviewCount = 184,
            isNew = false,
            colors = listOf("Cognac" to 0xFF8E512D, "Espresso" to 0xFF32231B),
            quote = "Fits my phone, compact film camera, lip balm, and keys without ever losing its crisp silhouette.",
            details = listOf(
                "Smooth vegetable-tanned leather",
                "Removable crossbody strap",
                "Magnetic concealed clasp"
            ),
            palette = EditorialPalette(0xFF6B3E26, 0xFFA46A44, 0xFFD8B79B, 0xFF2A1F19, "bag")
        ),
        ProductItem(
            id = "ambre-soleil",
            brand = "MAISON LUMEN",
            name = "Ambre Soleil",
            category = "Fragrance",
            priceUsd = 59.00,
            rating = 4.9,
            reviewCount = 428,
            isNew = false,
            colors = listOf("50ml" to 0xFFB07A45, "100ml" to 0xFF8F5E2F),
            quote = "Warm bergamot, fig leaf, and a dry-down of soft sandalwood. Smells like lingering late-afternoon sun on linen.",
            details = listOf(
                "Eau de parfum concentration",
                "Notes of amber, bergamot & cedar",
                "Refillable heavy glass bottle"
            ),
            palette = EditorialPalette(0xFF9C6937, 0xFFD0A270, 0xFFF1E3CF, 0xFF3D2818, "bottle")
        ),
        ProductItem(
            id = "everyday-glow-set",
            brand = "PETAL & CLAY",
            name = "Everyday Glow Set",
            category = "Beauty",
            priceUsd = 39.00,
            rating = 4.7,
            reviewCount = 215,
            isNew = false,
            colors = listOf("Warm Nude" to 0xFFC58A6C, "Soft Rose" to 0xFFC8878E),
            quote = "My five-minute morning face in one pouch—just enough dew and warmth to look rested after a long flight.",
            details = listOf(
                "Cream blush & balm duo",
                "Tinted illuminating drops",
                "Travel-ready linen zip pouch"
            ),
            palette = EditorialPalette(0xFFBC8A76, 0xFFDDB6A4, 0xFFF4E4DA, 0xFF5A372B, "beauty")
        ),
        ProductItem(
            id = "chunky-gold-hoops",
            brand = "SOLENNE",
            name = "Chunky Gold Hoops",
            category = "Accessories",
            priceUsd = 34.00,
            rating = 4.8,
            reviewCount = 149,
            isNew = true,
            colors = listOf("18k Vermeil" to 0xFFD0A85B, "Silver" to 0xFFC4C2BE),
            quote = "The easiest way to elevate a crisp white shirt and denim. Hollow inside so they never tug on your ears.",
            details = listOf(
                "18k gold vermeil over sterling",
                "Featherlight hollow construction",
                "Hypoallergenic hinge clasp"
            ),
            palette = EditorialPalette(0xFFA08048, 0xFFD7BC87, 0xFFF3E9D4, 0xFF3E2D14, "hoops")
        ),
        ProductItem(
            id = "caramel-silk-scarf",
            brand = "ATELIER VEY",
            name = "Caramel Silk Scarf",
            category = "Accessories",
            priceUsd = 45.00,
            rating = 4.8,
            reviewCount = 96,
            isNew = false,
            colors = listOf("Caramel" to 0xFFB07A45, "Cream" to 0xFFE8DAC6),
            quote = "Tie it around a ponytail, knot it on your bag handle, or wear it neckerchief-style with a trench coat.",
            details = listOf(
                "100% mulberry silk twill",
                "Hand-rolled edges",
                "55 × 55 cm square"
            ),
            palette = EditorialPalette(0xFF8C5A33, 0xFFC49263, 0xFFEBDBC4, 0xFF332014, "scarf")
        ),
        ProductItem(
            id = "terracotta-nude-lipstick",
            brand = "PETAL & CLAY",
            name = "Terracotta Nude Lipstick",
            category = "Beauty",
            priceUsd = 22.00,
            rating = 4.7,
            reviewCount = 264,
            isNew = true,
            colors = listOf("Terracotta" to 0xFFA6523F, "Chai" to 0xFF9C695A),
            quote = "A soft blurred matte that actually feels like a balm. I keep one in every coat pocket.",
            details = listOf(
                "Enriched with shea & jojoba oil",
                "Soft-focus satin matte finish",
                "Refillable brass-tone bullet"
            ),
            palette = EditorialPalette(0xFF9A4D3B, 0xFFCC806D, 0xFFF0D4C9, 0xFF471F17, "lipstick")
        ),
        ProductItem(
            id = "riviera-straw-hat",
            brand = "SOLENNE",
            name = "Riviera Straw Hat",
            category = "Accessories",
            priceUsd = 42.00,
            rating = 4.6,
            reviewCount = 118,
            isNew = false,
            colors = listOf("Natural" to 0xFFD9C39F, "Espresso Ribbon" to 0xFF2A1F19),
            quote = "Packable enough to tuck into a carry-on, and it springs right back into shape by the pool.",
            details = listOf(
                "Hand-woven raffia straw",
                "Inner cotton sizing ribbon",
                "UPF 50+ sun protection"
            ),
            palette = EditorialPalette(0xFFB59A73, 0xFFDCC7A4, 0xFFF3E9D9, 0xFF4E3B22, "hat")
        ),
        ProductItem(
            id = "woven-leather-slides",
            brand = "CASA MIRA",
            name = "Woven Leather Slides",
            category = "Shoes",
            priceUsd = 68.00,
            rating = 4.8,
            reviewCount = 203,
            isNew = false,
            colors = listOf("Saddle" to 0xFF8C5A37, "Ivory" to 0xFFEBE2D5),
            quote = "Zero break-in time. I walked six miles across Lisbon in these and still reached for them the next morning.",
            details = listOf(
                "Braided lambskin upper",
                "Cushioned memory-foam footbed",
                "Flexible leather outsole"
            ),
            palette = EditorialPalette(0xFF7B563A, 0xFFB89272, 0xFFE5D4C1, 0xFF2F2015, "shoes")
        ),
        ProductItem(
            id = "daily-glow-serum",
            brand = "PETAL & CLAY",
            name = "Daily Glow Serum",
            category = "Beauty",
            priceUsd = 36.00,
            rating = 4.9,
            reviewCount = 341,
            isNew = false,
            colors = listOf("30ml" to 0xFFD6B486),
            quote = "Pressed under SPF every single morning. Gives that subtle glass-skin sheen without feeling heavy.",
            details = listOf(
                "Niacinamide & vitamin C blend",
                "Fragrance-free & dermatologist tested",
                "Vegan botanical squalane"
            ),
            palette = EditorialPalette(0xFFB99A74, 0xFFDFCAA8, 0xFFF6EFE2, 0xFF4B3A26, "serum")
        )
    )

    val looks = listOf(
        LookItem(
            id = "seaside-linen",
            title = "Seaside Linen",
            category = "Travel",
            season = "Summer",
            date = "December 12, 2026",
            likes = "12.8K likes",
            stylingNote = "Nothing feels more effortless than crisp oatmeal linen over swimwear. I knotted the silk scarf on my top-handle bag and finished with oversized tortoise frames for a long lunch by the water.",
            productIds = listOf("riviera-sunglasses", "riviera-straw-hat", "woven-leather-slides"),
            palette = EditorialPalette(0xFF4E6570, 0xFF9EB0B5, 0xFFE9DFD1, 0xFF24343B, "coast"),
            heightRatio = 1.32f
        ),
        LookItem(
            id = "cafe-knit",
            title = "Café Knit",
            category = "Everyday",
            season = "Winter",
            date = "December 6, 2026",
            likes = "9.4K likes",
            stylingNote = "A slouchy espresso knit tucked loosely into cream trousers is my cold-weather uniform. Add chunky gold hoops and a swipe of terracotta nude to keep it polished.",
            productIds = listOf("chunky-gold-hoops", "terracotta-nude-lipstick", "ambre-soleil"),
            palette = EditorialPalette(0xFF4C3A2E, 0xFF8C705B, 0xFFE2D3C2, 0xFF2A1F19, "knit"),
            heightRatio = 1.05f
        ),
        LookItem(
            id = "camel-suit",
            title = "Camel Suit",
            category = "Work",
            season = "Spring",
            date = "November 28, 2026",
            likes = "11.1K likes",
            stylingNote = "Tailoring doesn't have to feel stiff. I size up one in the blazer so the sleeves push back easily, paired with a structured cognac bag.",
            productIds = listOf("cognac-top-handle", "chunky-gold-hoops", "daily-glow-serum"),
            palette = EditorialPalette(0xFF7B5C41, 0xFFB89675, 0xFFEBDCCB, 0xFF322316, "tailor"),
            heightRatio = 1.18f
        ),
        LookItem(
            id = "city-trench",
            title = "City Trench",
            category = "Everyday",
            season = "Autumn",
            date = "November 19, 2026",
            likes = "10.3K likes",
            stylingNote = "Classic gabardine trench, straight denim, and a silk scarf peeking out at the collar. Ready for rainy market mornings and espresso runs.",
            productIds = listOf("caramel-silk-scarf", "cognac-top-handle", "riviera-sunglasses"),
            palette = EditorialPalette(0xFF5D4C3E, 0xFF9C8976, 0xFFE6D9C9, 0xFF261D17, "trench"),
            heightRatio = 1.30f
        ),
        LookItem(
            id = "golden-hour-slip",
            title = "Golden Hour Slip",
            category = "Evening",
            season = "Summer",
            date = "November 11, 2026",
            likes = "15.2K likes",
            stylingNote = "Bias-cut champagne silk catches every bit of evening light. Minimalist slides, a warm spritz of Ambre Soleil, and you're out the door in ten minutes.",
            productIds = listOf("ambre-soleil", "chunky-gold-hoops", "everyday-glow-set"),
            palette = EditorialPalette(0xFF8C6239, 0xFFC79B68, 0xFFF2E2C9, 0xFF3E2613, "evening"),
            heightRatio = 1.12f
        ),
        LookItem(
            id = "market-day",
            title = "Market Day",
            category = "Travel",
            season = "Summer",
            date = "November 2, 2026",
            likes = "8.7K likes",
            stylingNote = "Woven leather slides, a straw hat, and breathable cotton poplin make strolling through flower stalls and bakeries feel like a vacation.",
            productIds = listOf("riviera-straw-hat", "woven-leather-slides", "caramel-silk-scarf"),
            palette = EditorialPalette(0xFF6B7255, 0xFFB0B191, 0xFFECE5D5, 0xFF2D331E, "market"),
            heightRatio = 1.24f
        )
    )

    val travelPosts = listOf(
        TravelPost(
            id = "amalfi-coast",
            title = "Three slow days on the Amalfi coast",
            location = "Amalfi, Italy",
            date = "DEC 10",
            readTime = "6 min read",
            excerpt = "Lemon groves, cliffside mornings, and the tucked-away trattoria worth climbing 200 stone steps to find.",
            bodyParagraphs = listOf(
                "We arrived just before sunset when the limestone cliffs shifted from pale ivory to warm apricot. Instead of rushing between towns, we picked one terrace overlooking the Tyrrhenian Sea and stayed until the lights flickered on.",
                "Mornings started early before the ferries docked: flaky sfogliatella, strong espresso, and a brisk swim off the flat rocks below our guesthouse while the water was still glassy.",
                "By mid-afternoon, the only real plan was linen trousers, a sunhat, and a shaded table under a canopy of lemon leaves with chilled white wine and simple tomato pasta."
            ),
            tips = listOf(
                "Book the 8:30 AM ferry from Salerno to avoid midday traffic",
                "Bring soft flat slides for the endless cobbled stairs",
                "Reserve sunset dinner in Ravello at least two weeks ahead"
            ),
            palette = EditorialPalette(0xFF2C5B6E, 0xFF7CA0AB, 0xFFEDDCC4, 0xFF1D3A46, "coast")
        ),
        TravelPost(
            id = "paris-corners",
            title = "My favourite corners of Paris",
            location = "Paris, France",
            date = "DEC 2",
            readTime = "5 min read",
            excerpt = "Quiet bookshops in Le Marais, morning pastries on Rue de Bretagne, and my favorite bench along the Seine.",
            bodyParagraphs = listOf(
                "Paris is at its loveliest when you put the map away. My ideal Saturday begins with a cardamom bun and a walk through the covered passages before the afternoon crowds arrive.",
                "Spend an unhurried hour browsing vintage linen shirts and brass candlesticks, then carry a paperback to the Jardin du Palais-Royal while the chestnut trees sway overhead.",
                "At golden hour, cross Pont des Arts toward the Left Bank—the soft honey glow across the facades never stops feeling cinematic."
            ),
            tips = listOf(
                "Grab morning coffee on Rue de Bretagne before 9 AM",
                "Wear broken-in loafers—you'll easily walk 18,000 steps",
                "Golden hour along Quai de la Tournelle is unbeatable"
            ),
            palette = EditorialPalette(0xFF5D4D42, 0xFFA28F80, 0xFFEAE0D4, 0xFF2A1F19, "paris")
        ),
        TravelPost(
            id = "lisbon-foot",
            title = "Lisbon on foot (and by tram)",
            location = "Lisbon, Portugal",
            date = "NOV 24",
            readTime = "7 min read",
            excerpt = "Pastel tiled alleys, custard tarts straight from the oven, and sunlit miradouros overlooking the Tagus.",
            bodyParagraphs = listOf(
                "Lisbon asks you to slow your pace—partly because of its hills, and mostly because every corner frames a tiled facade or bougainvillea cascade worth pausing for.",
                "Take the yellow tram uphill once for the charm, then wander back down through Alfama on foot where laundry flutters overhead and vinyl music drifts out of open windows.",
                "End the day at Miradouro de Santa Luzia with a glass of vinho verde as the rooftops turn terracotta."
            ),
            tips = listOf(
                "Ride Tram 28 before 8 AM for empty window seats",
                "Pick up ceramics in Príncipe Real rather than souvenir lanes",
                "Pack a light knit for breezy evenings near the river"
            ),
            palette = EditorialPalette(0xFF8C5D43, 0xFFC79B7D, 0xFFF0DFCE, 0xFF3E261A, "tram")
        ),
        TravelPost(
            id = "marrakech-riad",
            title = "A quiet riad in Marrakech",
            location = "Marrakech, Morocco",
            date = "NOV 16",
            readTime = "4 min read",
            excerpt = "Mint tea in a shaded courtyard, warm tadelakt walls, and the gentle hum of the medina beyond the cedar door.",
            bodyParagraphs = listOf(
                "Step through an unassuming carved wooden doorway and the bustle of the souks fades into birdsong and the ripple of a central plunge pool lined with orange trees.",
                "Days in the riad follow the sun: breakfast on the rooftop terrace in cool morning air, quiet reading under striped linen parasols at noon, and lantern-lit dinners of slow-cooked tagine."
            ),
            tips = listOf(
                "Ask your riad host to arrange your first walk through the medina",
                "Bring a silk scarf for shade and temple visits",
                "Savor late-afternoon mint tea on the rooftop"
            ),
            palette = EditorialPalette(0xFF8A4733, 0xFFC58268, 0xFFEDD6C4, 0xFF3A1D14, "arch")
        ),
        TravelPost(
            id = "alpine-lake",
            title = "An alpine lake weekend",
            location = "Lake Lucerne, Switzerland",
            date = "NOV 4",
            readTime = "5 min read",
            excerpt = "Crisp mountain air, wooden paddle steamers, and long afternoons reading beside emerald water.",
            bodyParagraphs = listOf(
                "Nothing resets a busy month quite like cold mountain air and quiet water. We packed cashmere layers, a thermos, and zero schedule beyond the morning ferry timetable.",
                "Walk the lakeside promenade early while mist curls above the pines, then warm up inside a timber-beamed bakery with warm apple strudel."
            ),
            tips = listOf(
                "Layer a trench over a chunky knit for shifting lake breezes",
                "Sit on the upper deck for unobstructed peak views",
                "Take the late-afternoon steamer back for alpenglow"
            ),
            palette = EditorialPalette(0xFF364D4A, 0xFF75918D, 0xFFE0E5DF, 0xFF1D2C29, "mountain")
        )
    )

    val vlogs = listOf(
        VlogItem(
            id = "paris-day-in-life",
            title = "A day in my life in Paris",
            subtitle = "Cafés, a vintage find and golden hour on the Seine",
            duration = "12:34",
            views = "318.4K views",
            date = "Dec 12",
            isNewest = true,
            watchProgress = 0.15f,
            palette = EditorialPalette(0xFF4A372B, 0xFF9C7B63, 0xFFE8D8C5, 0xFF241A14, "paris"),
            chapters = listOf(
                "00:00" to "Morning espresso in Le Marais",
                "03:18" to "Vintage linen treasure hunt",
                "07:45" to "Afternoon gallery stroll",
                "10:12" to "Golden hour on the Seine"
            )
        ),
        VlogItem(
            id = "slow-morning-routine",
            title = "My slow morning routine",
            subtitle = "Coffee, skincare and getting dressed",
            duration = "8:32",
            views = "274.1K views",
            date = "Dec 4",
            isNewest = false,
            watchProgress = 0.47f,
            palette = EditorialPalette(0xFF7E6654, 0xFFC0A892, 0xFFF2E9DE, 0xFF2E221B, "sun"),
            chapters = listOf(
                "00:00" to "Opening the linen curtains",
                "02:10" to "Pour-over coffee ritual",
                "04:20" to "Daily Glow Serum & SPF",
                "06:15" to "Putting together today's look"
            )
        ),
        VlogItem(
            id = "pack-with-me-italy",
            title = "Pack with me: 10 days, one bag",
            subtitle = "My capsule wardrobe for Italy",
            duration = "11:28",
            views = "241.7K views",
            date = "Nov 27",
            isNewest = false,
            watchProgress = 0f,
            palette = EditorialPalette(0xFF6B5340, 0xFFB0937B, 0xFFE9DBC8, 0xFF2B2017, "bag"),
            chapters = listOf(
                "00:00" to "The 4-3-2-1 capsule formula",
                "03:50" to "Rolling linen without creases",
                "07:30" to "Beauty minis & fragrance",
                "09:45" to "Final carry-on weigh-in"
            )
        ),
        VlogItem(
            id = "coast-diary-amalfi",
            title = "Coast diary: Amalfi",
            subtitle = "Swims, lemons and a very long lunch",
            duration = "15:03",
            views = "189.3K views",
            date = "Nov 18",
            isNewest = false,
            watchProgress = 0f,
            palette = EditorialPalette(0xFF2B5263, 0xFF7397A3, 0xFFEAD7BE, 0xFF1A333D, "coast"),
            chapters = listOf(
                "00:00" to "Morning ferry arrival",
                "04:15" to "Cliffside swim spot",
                "08:40" to "Lemon orchard walk",
                "12:20" to "Three-hour seaside lunch"
            )
        )
    )


    val initialFoods = listOf(
        FoodItem(
            id = "bhuna-khichuri",
            name = "Homestyle Bhuna Khichuri",
            category = "Traditional",
            priceTaka = 100,
            prepInfo = "Served hot · 1 bowl",
            description = "Fragrant aromatic rice slow-cooked with roasted moong dal, whole spices, and ghee.",
            palette = EditorialPalette(0xFF7B4A1E, 0xFFC4863A, 0xFFF2DCB8, 0xFF3E220C, "sun")
        ),
        FoodItem(
            id = "crispy-singara",
            name = "Spiced Potato Singara",
            category = "Snacks",
            priceTaka = 50,
            prepInfo = "4 pieces · Freshly fried",
            description = "Golden flaky pastry stuffed with slow-roasted spiced potatoes, peanuts, and herbs.",
            palette = EditorialPalette(0xFF6B3F22, 0xFFB07241, 0xFFEAD0B0, 0xFF2D190C, "arch")
        ),
        FoodItem(
            id = "mishti-doi",
            name = "Clay-Pot Mishti Doi",
            category = "Sweets",
            priceTaka = 100,
            prepInfo = "Chilled · 200g cup",
            description = "Thick caramelized sweet yogurt set overnight in earthen pots for a rich smoky finish.",
            palette = EditorialPalette(0xFF8C5A3C, 0xFFC89B7B, 0xFFF5E6D8, 0xFF3A2214, "bottle")
        ),
        FoodItem(
            id = "chicken-pitha",
            name = "Jhal Patishapta Pitha",
            category = "Traditional",
            priceTaka = 100,
            prepInfo = "3 rolls · House special",
            description = "Delicate savory rice crepes rolled around tender spiced shredded chicken filling.",
            palette = EditorialPalette(0xFF5D4632, 0xFFA48466, 0xFFEBDBC9, 0xFF2A1D13, "market")
        ),
        FoodItem(
            id = "mango-lassi",
            name = "Fresh Mango Lassi",
            category = "Drinks",
            priceTaka = 80,
            prepInfo = "Chilled · 350ml",
            description = "Velvety blended yogurt with ripe mangoes, cardamom hint, and toasted pistachio topping.",
            palette = EditorialPalette(0xFFA66B1F, 0xFFE0A44B, 0xFFF9EAC8, 0xFF472A08, "sun")
        ),
        FoodItem(
            id = "ghee-chomchom",
            name = "Classic Chomchom",
            category = "Sweets",
            priceTaka = 120,
            prepInfo = "4 pieces · Syrup-soaked",
            description = "Soft cottage-cheese sweets gently soaked in cardamom syrup and dusted with mawa.",
            palette = EditorialPalette(0xFF7E4937, 0xFFC48B75, 0xFFF2DDD3, 0xFF361A12, "evening")
        )
    )

    val initialOrders = listOf(
        OrderRecord(
            id = "MS-4082",
            date = "Dec 2, 2026",
            status = "Delivered",
            itemsSummary = "Cognac Top Handle · Caramel Silk Scarf",
            totalUsd = 134.00,
            itemCount = 2
        )
    )

    val initialNotifications = listOf(
        AppNotification(
            id = "n1",
            title = "New vlog is live",
            body = ""A day in my life in Paris" is ready to watch—cafés, vintage finds & golden hour.",
            timeAgo = "2h ago",
            isUnread = true,
            routeHint = "vlog:paris-day-in-life"
        ),
        AppNotification(
            id = "n2",
            title = "Back in stock: Ambre Soleil",
            body = "Our bestselling warm amber Eau de Parfum just restocked in 50ml & 100ml.",
            timeAgo = "Yesterday",
            isUnread = true,
            routeHint = "product:ambre-soleil"
        ),
        AppNotification(
            id = "n3",
            title = "Order MS-4082 delivered",
            body = "Left safely at your front door in San Francisco. Enjoy your new pieces!",
            timeAgo = "Dec 2",
            isUnread = false,
            routeHint = "orders"
        )
    )

    val defaultSavedLookIds = setOf("golden-hour-slip")
    val defaultSavedPostIds = setOf("lisbon-foot")
    val defaultSavedProductIds = setOf("ambre-soleil", "chunky-gold-hoops")

    fun productById(id: String): ProductItem? = products.find { it.id == id }
    fun lookById(id: String): LookItem? = looks.find { it.id == id }
    fun postById(id: String): TravelPost? = travelPosts.find { it.id == id }
    fun vlogById(id: String): VlogItem? = vlogs.find { it.id == id }
}
