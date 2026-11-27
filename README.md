# Recipe Finder

**Recipe Finder** is a responsive web application that helps users discover recipes from around the world. Users can search for dishes or ingredients, explore recipes by category and cuisine, save their favorite meals, and discover new dishes through a random recipe generator.

Built using HTML, CSS, JavaScript, and jQuery, the application integrates with TheMealDB API to retrieve recipe information dynamically.

## Live Demo

**Try the application here:** [Recipe Finder – Live Demo](https://shri-ram-n.github.io/Recipe-Finder/)

## Features

### 1. Recipe Search
- Search recipes by dish name.
- Find recipes using individual ingredients.
- Explore popular search suggestions.
- View dynamically fetched search results.

### 2. Recipe Filtering
- Filter recipes by food category.
- Explore recipes based on cuisine.
- Combine category and cuisine filters.
- Browse available recipe collections.

### 3. Recipe Details
- View detailed recipe information.
- Explore ingredient lists and measurements.
- Read step-by-step cooking instructions.
- View recipe images and cuisine information.

### 4. Favorites Management
- Save recipes to your favorites collection.
- Remove recipes from favorites.
- Persist saved recipes using browser Local Storage.
- Access your saved recipes across page reloads.

### 5. Random Recipe Generator
- Discover a randomly selected recipe.
- Explore ingredients and cooking instructions.
- Generate another recipe whenever you want.

### 6. Theme Customization
- Switch between light and dark themes.
- Dynamic theme styling using CSS variables.
- Consistent visual experience across application sections.

### 7. Responsive Design
- Optimized layouts for desktop, tablet, and mobile devices.
- Mobile-friendly navigation.
- Responsive recipe cards and detail views.
- Adaptive search and filtering components.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, responsive layouts, and themes |
| JavaScript | Application logic and API integration |
| jQuery | DOM manipulation and event handling |
| TheMealDB API | Recipe data and information |
| Local Storage | Persistent favorites management |

## API Integration

This project uses the [TheMealDB API](https://www.themealdb.com/api.php) to retrieve recipe information.

The application uses the following API endpoints:

| Endpoint | Purpose |
|---|---|
| `search.php?s=` | Search recipes by name |
| `filter.php?i=` | Search recipes by ingredient |
| `filter.php?c=` | Filter recipes by category |
| `filter.php?a=` | Filter recipes by cuisine |
| `lookup.php?i=` | Retrieve detailed recipe information |
| `random.php` | Retrieve a random recipe |
| `categories.php` | Retrieve available recipe categories |

**API Base URL:**

`https://www.themealdb.com/api/json/v1/1/`

## Project Structure

```text
Recipe-Finder/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### Prerequisites

- A modern web browser.
- Visual Studio Code or any code editor.
- Live Server extension (recommended).

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Shri-ram-N/Recipe-Finder.git
```

**2. Navigate to the project directory**

```bash
cd Recipe-Finder
```

**3. Open the project**

Open the project folder in Visual Studio Code.

**4. Run the application**

Launch `index.html` using the Live Server extension.

The application will open in your default browser.

## Browser Storage

The application uses the browser's Local Storage to maintain the user's favorite recipes.

| Storage Key | Description |
|---|---|
| `favoriteRecipes` | Stores the IDs of saved recipes |

Favorites remain available after refreshing or reopening the application in the same browser.

## Author

**Shri Ram N**

GitHub: [@Shri-ram-N](https://github.com/Shri-ram-N)

---

**Recipe Finder** — Discover recipes, explore cuisines, and find inspiration for your next meal.
