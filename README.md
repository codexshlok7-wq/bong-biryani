# 🍛 Bong Biryani — Full-Stack Web Application

A modern, responsive restaurant web app for **Bong Biryani**, Barasat.

---

## 📁 Project Structure

```
├── backend/
│   ├── server.js              # Express server entry point
│   ├── data/
│   │   ├── menu.json          # Menu seed data
│   │   └── orders.json        # Persisted orders (auto-created)
│   ├── routes/
│   │   ├── menu.js            # GET /api/menu
│   │   └── orders.js          # POST /api/order, GET /api/order/:id
│   └── middleware/
│       └── validate.js        # Order payload validation
├── frontend/
│   ├── index.html             # Homepage
│   ├── menu.html              # Menu + Cart sidebar
│   ├── checkout.html          # Checkout form
│   ├── order-confirm.html     # Order confirmation
│   ├── css/custom.css         # All custom styles
│   └── js/
│       ├── main.js            # Shared utilities (navbar, cart, toast)
│       ├── menu.js            # Menu fetch, cart logic
│       └── checkout.js        # Form validation, order submission
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+ — Download from https://nodejs.org

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
npm start
# OR for development with auto-reload:
npm run dev
```

### 3. Open in browser
```
http://localhost:3000
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/menu` | Fetch all menu items |
| GET | `/api/menu?category=biryani` | Filter by category |
| POST | `/api/order` | Place a new order |
| GET | `/api/order/:id` | Get order by ID |
| GET | `/api/health` | Server health check |

### POST /api/order — Request Body
```json
{
  "customer": {
    "name": "Rahul Banerjee",
    "phone": "9876543210",
    "address": "12 Park Street, Barasat, West Bengal 700124",
    "notes": "Less spice please"
  },
  "items": [
    { "id": "mb001", "name": "Kolkata Mutton Biryani", "price": 220, "quantity": 2 }
  ]
}
```

### POST /api/order — Response
```json
{
  "success": true,
  "message": "Order placed successfully!",
  "orderId": "BB-A1B2C3D4",
  "estimatedTime": "30-45 minutes",
  "total": 492
}
```

---

## 🎨 Design System

| Token | Value | Use |
|-------|-------|-----|
| `--saffron` | `#E65C00` | Primary CTA, accents |
| `--charcoal` | `#1a1a1a` | Main background |
| `--warm-white` | `#FFF8F0` | Primary text |
| `--gold` | `#D4A017` | Badges, highlights |

---

## 📦 Tech Stack

- **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JS
- **Backend:** Node.js, Express.js
- **Database:** Local JSON file (`backend/data/orders.json`)
- **Fonts:** Playfair Display + Inter (Google Fonts)

---

## 💡 Features

- ✅ Stunning homepage with hero, story, hours, CTAs
- ✅ Dynamic menu loaded from API with category filters
- ✅ Add to Cart with quantity controls
- ✅ Slide-in cart sidebar with live pricing (subtotal, GST, delivery)
- ✅ Checkout form with full validation
- ✅ Order placed → stored in JSON → confirmation page with confetti
- ✅ Toast notifications, skeleton loaders, scroll animations
- ✅ Fully responsive (mobile-first)
