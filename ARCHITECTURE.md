
# Twiggy Genie – Architecture

## Project Overview
Twiggy Genie is an AI-powered food ordering application that helps users discover restaurants, view menus, manage carts, place simulated orders, and track order status.

## Architecture

The project has three main parts:

1. **Frontend:** React and TypeScript application deployed on Vercel.
2. **Backend:** Python FastAPI application deployed on Render.
3. **Dataset:** JSON files containing restaurant, dish, and intent information.

## Application Flow

User → Web Chat → FastAPI Backend → Restaurant and Dish Data

User → Cart → Order Preview → Place Order → Order Tracking

## API Endpoints

- GET /api/restaurants
- GET /api/restaurants/{id}/menu
- GET /api/me
- POST /api/cart/items
- GET /api/cart
- POST /api/orders/preview
- POST /api/orders/place
- GET /api/orders/{id}

## Data Storage

Restaurant, dish, and intent information is loaded from JSON files. User tokens, carts, and simulated orders are maintained in backend memory.

## Deployment

- Frontend: Vercel
- Backend: Render
- Backend API documentation: https://twiggy-genie-7py9.onrender.com/docs

## Limitations

Orders are simulated. The application does not process real payments or send orders to actual restaurants.
