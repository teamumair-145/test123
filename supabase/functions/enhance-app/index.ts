import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface FeatureConfig {
  key: string;
  name: string;
  description: string;
  icon: string;
  fields: Array<{
    key: string;
    label: string;
    type: "text" | "number" | "select" | "date" | "textarea" | "boolean" | "color";
    options?: string[];
    placeholder?: string;
    required?: boolean;
  }>;
  columns: Array<{ key: string; label: string }>;
  color: string;
  initialData?: Record<string, unknown>[];
}

const FEATURE_TEMPLATES: FeatureConfig[] = [
  {
    key: "vip_guests",
    name: "VIP Guests",
    description: "Track and manage your VIP guests with special perks and arrangements",
    icon: "Crown",
    color: "#d4a017",
    fields: [
      { key: "name", label: "Guest Name", type: "text", required: true, placeholder: "Full name" },
      { key: "relation", label: "Relation", type: "text", placeholder: "e.g. Family, Celebrity" },
      { key: "special_requirements", label: "Special Requirements", type: "textarea", placeholder: "Dietary, accessibility, etc." },
      { key: "accommodation", label: "Accommodation", type: "text", placeholder: "Hotel / Room number" },
      { key: "transport_arranged", label: "Transport Arranged", type: "boolean" },
      { key: "gift_received", label: "Gift Received", type: "boolean" },
      { key: "vip_level", label: "VIP Level", type: "select", options: ["Gold", "Silver", "Platinum", "Diamond"] },
    ],
    columns: [
      { key: "name", label: "Name" },
      { key: "relation", label: "Relation" },
      { key: "vip_level", label: "VIP Level" },
      { key: "accommodation", label: "Accommodation" },
      { key: "transport_arranged", label: "Transport" },
    ],
  },
  {
    key: "seating_chart",
    name: "Seating Chart",
    description: "Organize guests into tables and manage seating arrangements",
    icon: "LayoutGrid",
    color: "#2a9d8f",
    fields: [
      { key: "table_name", label: "Table Name / Number", type: "text", required: true, placeholder: "e.g. Table 1 or Rose Table" },
      { key: "capacity", label: "Capacity", type: "number", placeholder: "Max seats" },
      { key: "location", label: "Location in Venue", type: "text", placeholder: "e.g. Near stage, Left wing" },
      { key: "theme", label: "Table Theme / Decoration", type: "text", placeholder: "Floral, Minimalist..." },
      { key: "reserved_for", label: "Reserved For", type: "text", placeholder: "Family, Friends, Colleagues..." },
      { key: "notes", label: "Notes", type: "textarea", placeholder: "Any special notes" },
    ],
    columns: [
      { key: "table_name", label: "Table" },
      { key: "capacity", label: "Capacity" },
      { key: "location", label: "Location" },
      { key: "reserved_for", label: "Reserved For" },
    ],
  },
  {
    key: "honeymoon",
    name: "Honeymoon Planner",
    description: "Plan your dream honeymoon trip with destinations and itinerary",
    icon: "Plane",
    color: "#e76f51",
    fields: [
      { key: "destination", label: "Destination", type: "text", required: true, placeholder: "City / Country" },
      { key: "departure_date", label: "Departure Date", type: "date" },
      { key: "return_date", label: "Return Date", type: "date" },
      { key: "hotel", label: "Hotel / Resort", type: "text", placeholder: "Hotel name" },
      { key: "booking_status", label: "Booking Status", type: "select", options: ["Planning", "Booked", "Confirmed", "Cancelled"] },
      { key: "budget", label: "Budget (₹)", type: "number", placeholder: "Total budget" },
      { key: "activities", label: "Planned Activities", type: "textarea", placeholder: "Sightseeing, adventure, spa..." },
      { key: "travel_documents", label: "Travel Docs Ready", type: "boolean" },
    ],
    columns: [
      { key: "destination", label: "Destination" },
      { key: "departure_date", label: "Departure" },
      { key: "return_date", label: "Return" },
      { key: "hotel", label: "Hotel" },
      { key: "booking_status", label: "Status" },
    ],
  },
  {
    key: "mehndi_ceremony",
    name: "Mehndi Ceremony",
    description: "Manage mehndi ceremony details, artists, and guest list",
    icon: "Palette",
    color: "#f4a261",
    fields: [
      { key: "guest_name", label: "Guest Name", type: "text", required: true, placeholder: "Full name" },
      { key: "design_preference", label: "Design Preference", type: "select", options: ["Traditional", "Modern", "Bridal Full", "Simple", "Arabic", "Indo-Arabic"] },
      { key: "artist_assigned", label: "Artist Assigned", type: "text", placeholder: "Artist name" },
      { key: "slot_time", label: "Time Slot", type: "text", placeholder: "e.g. 2:00 PM" },
      { key: "completed", label: "Mehndi Done", type: "boolean" },
      { key: "notes", label: "Notes", type: "textarea", placeholder: "Special requests" },
    ],
    columns: [
      { key: "guest_name", label: "Guest" },
      { key: "design_preference", label: "Design" },
      { key: "artist_assigned", label: "Artist" },
      { key: "slot_time", label: "Slot" },
      { key: "completed", label: "Done" },
    ],
  },
  {
    key: "wedding_photos",
    name: "Photo Shot List",
    description: "Create and track your wedding photography shot list",
    icon: "Camera",
    color: "#457b9d",
    fields: [
      { key: "shot_description", label: "Shot Description", type: "text", required: true, placeholder: "e.g. Bride & Groom first look" },
      { key: "people_involved", label: "People Involved", type: "text", placeholder: "Bride, Groom, Parents..." },
      { key: "location", label: "Location / Setting", type: "text", placeholder: "Garden, Hall, Rooftop..." },
      { key: "priority", label: "Priority", type: "select", options: ["Must Have", "Important", "Nice to Have"] },
      { key: "timing", label: "Timing", type: "text", placeholder: "e.g. Before ceremony" },
      { key: "captured", label: "Captured", type: "boolean" },
    ],
    columns: [
      { key: "shot_description", label: "Shot" },
      { key: "people_involved", label: "People" },
      { key: "priority", label: "Priority" },
      { key: "timing", label: "Timing" },
      { key: "captured", label: "Done" },
    ],
  },
  {
    key: "gift_registry",
    name: "Gift Registry",
    description: "Track wedding gifts and send thank you notes",
    icon: "Gift",
    color: "#c9184a",
    fields: [
      { key: "gift_name", label: "Gift Name", type: "text", required: true, placeholder: "Describe the gift" },
      { key: "given_by", label: "Given By", type: "text", required: true, placeholder: "Giver's name" },
      { key: "gift_type", label: "Gift Type", type: "select", options: ["Cash", "Jewelry", "Household", "Electronics", "Voucher", "Other"] },
      { key: "value", label: "Approx. Value (₹)", type: "number", placeholder: "Estimated value" },
      { key: "thank_you_sent", label: "Thank You Sent", type: "boolean" },
      { key: "notes", label: "Notes", type: "textarea", placeholder: "Any notes" },
    ],
    columns: [
      { key: "gift_name", label: "Gift" },
      { key: "given_by", label: "Given By" },
      { key: "gift_type", label: "Type" },
      { key: "value", label: "Value (₹)" },
      { key: "thank_you_sent", label: "Thank You" },
    ],
  },
  {
    key: "ceremony_timeline",
    name: "Ceremony Timeline",
    description: "Plan the minute-by-minute schedule for the wedding day",
    icon: "Clock",
    color: "#6d6875",
    fields: [
      { key: "event_name", label: "Event / Activity", type: "text", required: true, placeholder: "e.g. Baraat arrival" },
      { key: "start_time", label: "Start Time", type: "text", required: true, placeholder: "e.g. 6:00 PM" },
      { key: "end_time", label: "End Time", type: "text", placeholder: "e.g. 6:30 PM" },
      { key: "location", label: "Location", type: "text", placeholder: "Venue section" },
      { key: "responsible_person", label: "Responsible Person", type: "text", placeholder: "Who is managing this" },
      { key: "status", label: "Status", type: "select", options: ["Planned", "In Progress", "Completed", "Delayed"] },
      { key: "notes", label: "Notes", type: "textarea", placeholder: "Details or instructions" },
    ],
    columns: [
      { key: "event_name", label: "Event" },
      { key: "start_time", label: "Start" },
      { key: "end_time", label: "End" },
      { key: "responsible_person", label: "Manager" },
      { key: "status", label: "Status" },
    ],
  },
  {
    key: "dress_outfits",
    name: "Outfits & Attire",
    description: "Track outfits for different ceremonies and family members",
    icon: "Shirt",
    color: "#b5838d",
    fields: [
      { key: "person_name", label: "Person", type: "text", required: true, placeholder: "Who is this for" },
      { key: "ceremony", label: "Ceremony", type: "select", options: ["Engagement", "Mehndi", "Sangeet", "Nikah/Wedding", "Reception", "Other"] },
      { key: "outfit_description", label: "Outfit Description", type: "text", placeholder: "Lehenga, Sherwani, Saree..." },
      { key: "color", label: "Color / Theme", type: "text", placeholder: "e.g. Red & Gold" },
      { key: "designer", label: "Designer / Brand", type: "text", placeholder: "Designer or shop name" },
      { key: "fitting_done", label: "Fitting Done", type: "boolean" },
      { key: "collected", label: "Collected", type: "boolean" },
      { key: "cost", label: "Cost (₹)", type: "number", placeholder: "Total cost" },
    ],
    columns: [
      { key: "person_name", label: "Person" },
      { key: "ceremony", label: "Ceremony" },
      { key: "outfit_description", label: "Outfit" },
      { key: "designer", label: "Designer" },
      { key: "fitting_done", label: "Fitting" },
      { key: "collected", label: "Collected" },
    ],
  },
  {
    key: "music_playlist",
    name: "Music & Playlist",
    description: "Curate music playlists for each ceremony and event",
    icon: "Music",
    color: "#1d3557",
    fields: [
      { key: "song_title", label: "Song Title", type: "text", required: true, placeholder: "Song name" },
      { key: "artist", label: "Artist", type: "text", placeholder: "Singer / Band" },
      { key: "ceremony", label: "Ceremony", type: "select", options: ["Baraat", "Mehndi", "Sangeet", "Wedding", "Reception", "First Dance", "Other"] },
      { key: "timing", label: "When to Play", type: "text", placeholder: "e.g. Entry, During dinner" },
      { key: "genre", label: "Genre", type: "select", options: ["Bollywood", "Classical", "Sufi", "Punjabi", "Western", "Ghazal", "Other"] },
      { key: "approved", label: "Approved", type: "boolean" },
    ],
    columns: [
      { key: "song_title", label: "Song" },
      { key: "artist", label: "Artist" },
      { key: "ceremony", label: "Ceremony" },
      { key: "timing", label: "When" },
      { key: "genre", label: "Genre" },
    ],
  },
  {
    key: "rsvp_tracker",
    name: "RSVP Tracker",
    description: "Track invitations sent and responses received",
    icon: "Mail",
    color: "#06d6a0",
    fields: [
      { key: "guest_name", label: "Guest Name", type: "text", required: true, placeholder: "Full name" },
      { key: "invitation_sent", label: "Invitation Sent", type: "boolean" },
      { key: "sent_date", label: "Sent Date", type: "date" },
      { key: "response_status", label: "Response", type: "select", options: ["Awaiting", "Accepted", "Declined", "Maybe"] },
      { key: "plus_one", label: "Plus One", type: "boolean" },
      { key: "dietary", label: "Dietary Restriction", type: "text", placeholder: "Veg, Vegan, Halal, etc." },
      { key: "contact", label: "Contact Number", type: "text", placeholder: "Phone number" },
    ],
    columns: [
      { key: "guest_name", label: "Guest" },
      { key: "invitation_sent", label: "Invite Sent" },
      { key: "response_status", label: "Response" },
      { key: "plus_one", label: "+1" },
      { key: "dietary", label: "Dietary" },
    ],
  },
];

function matchFeature(prompt: string): FeatureConfig | null {
  const lower = prompt.toLowerCase();

  const matchers: Array<{ keywords: string[]; key: string }> = [
    { keywords: ["vip", "celebrity", "special guest", "vip guest"], key: "vip_guests" },
    { keywords: ["seating", "table", "seat chart", "seating plan", "seating arrangement"], key: "seating_chart" },
    { keywords: ["honeymoon", "trip", "travel", "vacation", "holiday"], key: "honeymoon" },
    { keywords: ["mehndi", "henna", "mehendi"], key: "mehndi_ceremony" },
    { keywords: ["photo", "photography", "shot", "picture", "camera"], key: "wedding_photos" },
    { keywords: ["gift", "present", "registry", "wedding gift"], key: "gift_registry" },
    { keywords: ["timeline", "schedule", "program", "ceremony schedule", "minute by minute"], key: "ceremony_timeline" },
    { keywords: ["dress", "outfit", "attire", "clothing", "lehenga", "sherwani", "wardrobe"], key: "dress_outfits" },
    { keywords: ["music", "song", "playlist", "dj", "band", "sangeet"], key: "music_playlist" },
    { keywords: ["rsvp", "invitation", "invite", "response", "confirm"], key: "rsvp_tracker" },
  ];

  for (const matcher of matchers) {
    if (matcher.keywords.some((kw) => lower.includes(kw))) {
      return FEATURE_TEMPLATES.find((f) => f.key === matcher.key) || null;
    }
  }

  return null;
}

function generateCustomFeature(prompt: string): FeatureConfig {
  const words = prompt
    .replace(/[^a-z0-9\s]/gi, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const keyWords = words.slice(0, 3);
  const featureKey = keyWords.join("_").toLowerCase();
  const featureName = keyWords
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  return {
    key: featureKey,
    name: featureName,
    description: `Custom feature: ${prompt}`,
    icon: "Star",
    color: "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0"),
    fields: [
      { key: "title", label: "Title", type: "text", required: true, placeholder: "Enter title" },
      { key: "description", label: "Description", type: "textarea", placeholder: "Enter details" },
      { key: "status", label: "Status", type: "select", options: ["Pending", "In Progress", "Done"] },
      { key: "date", label: "Date", type: "date" },
      { key: "notes", label: "Notes", type: "textarea", placeholder: "Additional notes" },
    ],
    columns: [
      { key: "title", label: "Title" },
      { key: "description", label: "Description" },
      { key: "status", label: "Status" },
      { key: "date", label: "Date" },
    ],
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { prompt } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({ error: "prompt is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const matched = matchFeature(prompt);
    const feature = matched || generateCustomFeature(prompt);

    return new Response(
      JSON.stringify({ feature, matched: !!matched }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
