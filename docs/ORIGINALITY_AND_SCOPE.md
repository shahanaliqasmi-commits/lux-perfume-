# Originality and Project Separation

This Luxe Perfume implementation is a separate domain-specific solution and is not a renamed copy of the Hoteluxe room-booking application.

Distinct design decisions include:

- Fragrance families, perfume notes, concentration, size, intensity, season and occasion modelling.
- Perfume/gift-set inventory rather than room availability.
- Product-order checkout with delivery and promotion rules rather than date-based reservations.
- Server-side fragrance recommendation scoring.
- Customer review moderation and verified-purchase logic.
- Newsletter subscription records and promotion collections.
- Product SKU, slug, stock threshold and inventory-value analytics.
- Gift-set eligibility and discount codes.
- Domain-module server structure under `server/src/modules`.
- Independent React pages, styling, data population, APIs, documentation and test cases.

The two projects share only technologies required by the common assignment brief: React, Node.js, Express, MongoDB, sessions, responsive design, database operations and deployment preparation.
