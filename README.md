# Northstar Support Assistant

## Project Purpose
Northstar Support Assistant is a customer-support chatbot MVP built for Northstar Retail Co. as part of a 5-day industry sprint.

## Problem Being Solved
Northstar's support team spends a large share of its time answering the same repetitive questions  "Where is my order?" and "How do I return this?"  instead of higher-value work. This MVP demonstrates a self-service assistant that can answer both categories immediately, deflecting simple tickets away from human agents.

## Features
- Landing page with a clear call to action and quick-action shortcuts straight into the two supported flows.
- Order Status lookup against 5 sample orders, with a status card (product, status, expected/actual delivery date) and a visual progress rail (Processing → Shipped → Out for Delivery → Delivered).
- Returns & Refunds flow covering: how to return an item, refund timing, return eligibility, and starting a sample return request that generates a demo reference number (e.g. `RET-10001`).
- Simple natural-language understanding — phrases like "Where is my order?", "Track my order", "I want to return something", or "When will I get my refund?" are routed to the right flow. Anything unrecognized gets a graceful fallback with buttons back to the two supported topics.
- Robust error handling for empty input and unknown order numbers — the app never crashes and always offers a way back to the main menu.
- Modern chat UI: message bubbles, timestamps, a typing indicator, smooth auto-scroll, and a Restart Chat control.
- Demo Data Panel — view all sample orders and any return requests created during the current session.
- MVP Readiness page — what works, known limitations, and next steps for a production rollout.
- Fully responsive — usable on desktop, laptop, tablet, and mobile.

## Technology Used
- Plain HTML, CSS, and JavaScript — a single self-contained file, no build step or external backend required.
- Google Fonts (Space Grotesk, Inter, IBM Plex Mono) loaded via CDN.
- All chatbot logic runs client-side against an in-memory mock data layer.

## How to Run the Application
1. Open `northstar-support-assistant.html` in any modern web browser (Chrome, Edge, Safari, Firefox).
2. No installation, server, or build step is required — it runs entirely client-side.

## Sample Order Numbers
| Order Number | Customer | Product | Status |

| NS1001 | John | Wireless Headphones | Processing |
| NS1002 | Sarah | Running Shoes | Shipped |
| NS1003 | David | Laptop Backpack | Delivered |
| NS1004 | Grace | Smart Watch | Out for Delivery |
| NS1005 | James | USB-C Charger | Processing |

Try `NS9999` to see the "order not found" handling.

## MVP Limitations
- Uses sample/mock order data only — nothing is connected to a real order-management system.
- No production authentication, payment, or refund processing.
- No production deployment configuration, and security testing is not yet complete.
- Stock availability is outside the scope of this MVP.
- Return requests and their reference numbers are demo artifacts stored only in the browser session; they reset on refresh.

## Future Improvements
- Connect the application to Northstar's real order-management system.
- Replace mock data with approved production data sources.
- Implement real authentication and authorization.
- Connect approved production return/refund systems.
- Conduct security, privacy, and real customer-support testing.
- Configure production hosting and monitoring.
- Establish an ongoing process for maintaining support information.

## Demo Instructions
1. Open the app and click Start Chat, or use one of the landing-page quick actions.
2. Try Check Order Status with `NS1002` to see a "Shipped" status card, then `NS9999` to see graceful error handling.
3. Try Returns & Refunds → I want to start a return, enter `NS1004`, and confirm the sample request to see a generated `RET-XXXXX` reference.
4. Type a free-text question like "Where is my order?" or "I need a refund" to see the natural-language routing in action.
5. Open the Demo Data Panel (header or footer) to see all sample orders and any return requests created in the session.
6. Open MVP Readiness from the footer to review what works, current limitations, and next steps.

This application is an MVP demonstration for the Northstar Sprint. It uses sample data and is not connected to Northstar's production systems.

created by Edmund Mwanjelle