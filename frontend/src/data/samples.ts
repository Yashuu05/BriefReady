import type { Sample } from "../types/findings";

export const SAMPLES: Sample[] = [
  {
    id: "restaurant",
    tab: "Restaurant",
    request: "I need a modern restaurant website with online ordering, ASAP.",
    findings: [
      {
        id: "r-c1",
        category: "confirmed",
        item: "Restaurant website",
        evidence: "restaurant website",
        explanation: "The client explicitly asks for a website for their restaurant.",
      },
      {
        id: "r-c2",
        category: "confirmed",
        item: "Online ordering",
        evidence: "online ordering",
        explanation: "Online ordering is stated directly as a required feature.",
      },
      {
        id: "r-u1",
        category: "unclear",
        item: "Modern design",
        evidence: "modern",
        explanation:
          "\"Modern\" does not define layout, visual tone, or a reference site.",
      },
      {
        id: "r-u2",
        category: "unclear",
        item: "Urgent deadline",
        evidence: "ASAP",
        explanation:
          "No exact delivery date is stated, so expectations can easily differ.",
      },
      {
        id: "r-m1",
        category: "missing",
        item: "Number of pages",
        reason: "Not specified in the request. Confirm which pages are needed.",
      },
      {
        id: "r-m2",
        category: "missing",
        item: "Menu and photos",
        reason: "Not stated who will provide menu text, prices, and food photos.",
      },
      {
        id: "r-m3",
        category: "missing",
        item: "How people pay",
        reason: "Online ordering is requested, but payment handling is not stated.",
      },
    ],
  },
  {
    id: "logo",
    tab: "Logo",
    request: "Logo and business cards within 10 days. Keep it simple.",
    findings: [
      {
        id: "l-c1",
        category: "confirmed",
        item: "Logo design",
        evidence: "Logo",
        explanation: "A logo is explicitly requested as a deliverable.",
      },
      {
        id: "l-c2",
        category: "confirmed",
        item: "Business cards",
        evidence: "business cards",
        explanation: "Business cards are directly listed in the request.",
      },
      {
        id: "l-c3",
        category: "confirmed",
        item: "10-day deadline",
        evidence: "within 10 days",
        explanation: "A specific timeframe is stated in the message.",
      },
      {
        id: "l-u1",
        category: "unclear",
        item: "Simple style",
        evidence: "simple",
        explanation:
          "\"Simple\" can mean minimal typography, a single icon, or limited colors.",
      },
      {
        id: "l-m1",
        category: "missing",
        item: "Brand colors",
        reason: "No preferred colors or existing brand guidelines are mentioned.",
      },
      {
        id: "l-m2",
        category: "missing",
        item: "File formats",
        reason: "Print and web formats needed for delivery are not specified.",
      },
      {
        id: "l-m3",
        category: "missing",
        item: "Card quantity",
        reason: "Not stated whether printing is included or how many cards are needed.",
      },
    ],
  },
  {
    id: "salon",
    tab: "Salon booking",
    request: "Make us a booking page for our salon. It should look premium.",
    findings: [
      {
        id: "s-c1",
        category: "confirmed",
        item: "Booking page",
        evidence: "booking page",
        explanation: "The client directly asks for a page that handles bookings.",
      },
      {
        id: "s-c2",
        category: "confirmed",
        item: "For a salon",
        evidence: "salon",
        explanation: "The business context is explicitly stated.",
      },
      {
        id: "s-u1",
        category: "unclear",
        item: "Premium look",
        evidence: "premium",
        explanation:
          "\"Premium\" is subjective and needs examples, fonts, or color direction.",
      },
      {
        id: "s-m1",
        category: "missing",
        item: "Services and durations",
        reason: "The list of salon services and appointment lengths is not provided.",
      },
      {
        id: "s-m2",
        category: "missing",
        item: "Booking confirmation",
        reason: "Not stated whether bookings confirm automatically or await approval.",
      },
      {
        id: "s-m3",
        category: "missing",
        item: "Deadline",
        reason: "No target launch date or timeline is mentioned.",
      },
    ],
  },
];
