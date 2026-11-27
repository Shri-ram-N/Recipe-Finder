const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";

let navLinks = document.querySelectorAll(".nav-link");
let homePage = document.querySelector("#homePage");
let favPage = document.querySelector("#favoritesPage");
let randomPage = document.querySelector("#randomPage");
let recipeList = $("#recipeList");
let loading = $("#loading");
let error = $("#error");
let randomRecipeLoaded = false;
let randomRecipeLoading = false;

let searchInput = $("#searchInput");
let searchType = $("#searchType");
let searchBtn = $("#searchBtn");
let currentSearch = "";
let currentSearchType = "dish";
let selectedCategory = "";
let selectedArea = "";
let normalTitle = "Popular Recipes";
let normalDescription = "Discover something delicious";
let favoriteRecipes = JSON.parse(localStorage.getItem("favoriteRecipes")) || [];

$("#darkMode").on("click", () => {
    $("body").addClass("dark-mode");
    $("#darkMode").addClass("active");
    $("#lightMode").removeClass("active");
});

$("#lightMode").on("click", () => {
    $("body").removeClass("dark-mode");
    $("#lightMode").addClass("active");
    $("#darkMode").removeClass("active");
});

function showPage(pageId) {
    homePage.style.display = "none";
    favPage.style.display = "none";
    randomPage.style.display = "none";
    document.getElementById(pageId).style.display = "block";
}

navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();

        navLinks.forEach((item) => {
            item.parentElement.classList.remove("active");
        });

        link.parentElement.classList.add("active");
        $("body").removeClass("show-all");
        updateResultHeading(normalTitle, normalDescription);
        let pageId = link.getAttribute("href").substring(1);
        showPage(pageId);
        if (pageId === "favoritesPage") getFavoriteRecipes();
        if (pageId === "randomPage" && !randomRecipeLoaded) getRandomRecipe();
        if (pageId === "homePage" || pageId === "randomPage") window.scrollTo({ top: 0, behavior: "smooth" });
        window.location.hash = pageId;
    });
});

function updateResultHeading(title, description) {
    if (!$("body").hasClass("show-all")) {
        normalTitle = title;
        normalDescription = description;
    }
    $("#resultTitle").text(title);
    $("#resultDescription").text(description);
}

async function fetchMeals(apiUrl) {
    let response = await fetch(apiUrl);
    if (!response.ok) {
        throw new Error("Failed to fetch recipes. Please try again.");
    }
    let data = await response.json();
    return data.meals || [];
}

function displayRecipes(recipes,targetList = recipeList) {
    targetList.empty();
    if (!recipes.length && targetList.is("#recipeList")) {
        error.text("No recipes found. Try another dish or ingredient.").show();
        return;
    }
    if (targetList.is("#recipeList")) error.hide();

    recipes.forEach((recipe) => {
        let card = $("<div>").addClass("recipe-card");
        let foodImg = $("<div>").addClass("food-img");

        let img = $("<img>").attr({
            src: recipe.strMealThumb,
            alt: recipe.strMeal
        });

        let isFavorite = favoriteRecipes.includes(recipe.idMeal);
        let favBtn = $("<button>").addClass("fav-btn").toggleClass("active",isFavorite).text("♥").data("id",recipe.idMeal);
        foodImg.append(img,favBtn);
        let recipeInfo = $("<div>").addClass("recipe-info");
        let title = $("<h3>").text(recipe.strMeal);
        let category = $("<p>").text(recipe.strCategory || "Recipe");
        let viewBtn = $("<button>").addClass("view-btn").text("View Recipe").attr("data-id",recipe.idMeal).data("recipe",recipe);
        recipeInfo.append(title,category,viewBtn);
        card.append(foodImg,recipeInfo);
        targetList.append(card);
    });
}

async function getRecipes(apiUrl) {
    recipeList.empty();
    error.hide();
    loading.show();

    try {
        let recipes = await fetchMeals(apiUrl);
        displayRecipes(recipes);
    }
    catch (e) {
        error.text(e.message);
        error.show();
    }
    finally {
        loading.hide();
    }
}

async function applyFilters() {
    recipeList.empty();
    error.hide();
    loading.show();

    try {
        let recipes = [];
        let requiresDetails = false;

        if (currentSearch !== "") {
            if (currentSearchType === "dish") {
                let url = `${BASE_URL}search.php?s=${encodeURIComponent(currentSearch)}`;
                recipes = await fetchMeals(url);
            }
            else {
                let url = `${BASE_URL}filter.php?i=${encodeURIComponent(currentSearch)}`;
                recipes = await fetchMeals(url);
                requiresDetails = true;
            }
        }
        else if (selectedCategory || selectedArea) {
            recipes = null;
        }
        else {
            let url = `${BASE_URL}search.php?s=chicken`;
            recipes = await fetchMeals(url);
        }

        let filterRequests = [];

        if (selectedCategory) {
            let url = `${BASE_URL}filter.php?c=${encodeURIComponent(selectedCategory)}`;
            filterRequests.push(fetchMeals(url));
        }

        if (selectedArea) {
            let url = `${BASE_URL}filter.php?a=${encodeURIComponent(selectedArea)}`;
            filterRequests.push(fetchMeals(url));
        }

        if (filterRequests.length > 0) {
            let filterResults = await Promise.all(filterRequests);
            let matchingIds = filterResults.map((result) => {
                return new Set(result.map((meal) => meal.idMeal));
            });

            let commonIds = matchingIds[0];
            matchingIds.slice(1).forEach((idSet) => {
                commonIds = new Set([...commonIds].filter((id) => idSet.has(id)));
            });

            if (recipes === null) {
                recipes = [...commonIds].map((id) => {
                    return { idMeal: id };
                });
                requiresDetails = true;
            }
            else {
                recipes = recipes.filter((meal) => {
                    return commonIds.has(meal.idMeal);
                });
            }
        }

        if (recipes.length > 0 && (requiresDetails || !recipes[0].strMeal)) {
            let detailRequests = recipes.map((meal) => {
                return fetchMeals(`${BASE_URL}lookup.php?i=${meal.idMeal}`);
            });

            let details = await Promise.all(detailRequests);
            recipes = details.map((result) => result[0]).filter(Boolean);
        }

        if (selectedCategory) {
            recipes = recipes.filter((meal) => {
                return meal.strCategory === selectedCategory;
            });
        }

        if (selectedArea) {
            recipes = recipes.filter((meal) => {
                return meal.strArea === selectedArea;
            });
        }

        displayRecipes(recipes);
    }
    catch (e) {
        error.text(e.message);
        error.show();
    }
    finally {
        loading.hide();
    }
}

searchBtn.on("click", () => {
    let searchValue = searchInput.val().trim();

    if (searchValue === "") {
        recipeList.empty();
        error.text("Please enter a recipe or ingredient name.");
        error.show();
        return;
    }

    error.hide();
    currentSearch = searchValue;
    currentSearchType = searchType.val();

    updateResultHeading("Search Results",`Showing recipes for "${searchValue}"`);
    applyFilters();
});

$(".search-suggestions button").on("click", function () {
    let value = $(this).data("search");
    searchInput.val(value);
    searchBtn.click();
});

function ensureRecipeModal() {
    if ($("#recipeModal").length) return;
    $("body").append(`
        <div class="recipe-modal" id="recipeModal">
            <div class="recipe-modal-card">
                <button class="modal-close" type="button"\>x</button>
                <div class="modal-recipe-content">
                    <div class="modal-loading">
                        <span class="loader"></span>
                        <p>Preparing your recipe...</p>
                    </div>
                </div>
            </div>
        </div>
    `);

    $("#recipeModal").on("click",function (e){
        if (e.target === this) closeRecipeModal();
    });

    $("#recipeModal .modal-close").on("click",closeRecipeModal);
}

function closeRecipeModal() {
    $("#recipeModal").removeClass("is-open");
    $("body").removeClass("modal-open");
}

$("#recipeList,#favoriteList").on("click", ".view-btn",async function (){
    ensureRecipeModal();

    let recipeId = $(this).data("id");
    let fallbackRecipe = $(this).data("recipe");
    let modal = $("#recipeModal");

    modal.find(".modal-recipe-content").html(`
        <div class="modal-loading">
            <span class="loader"></span>
            <p>Preparing your recipe...</p>
        </div>
    `);

    modal.addClass("is-open");
    $("body").addClass("modal-open");

    try {
        let recipes = await fetchMeals(`${BASE_URL}lookup.php?i=${recipeId}`);
        if (!recipes.length) {
            throw new Error("No recipe details found.");
        }
        renderRecipeModal(recipes[0]);
    }
    catch (e) {
        modal.find(".modal-recipe-content").html(`
            <div class="modal-error">
                <h3>${$("<div>").text(fallbackRecipe.strMeal).html()}</h3>
                <p>Recipe details are currently unavailable. Please try again later.</p>
            </div>
        `);
    }
});

function renderRecipeModal(recipe) {
    let ingredients = [];
    for (let i=1;i<=20;i++){
        let ingredient = recipe[`strIngredient${i}`];
        let measure = recipe[`strMeasure${i}`];

        if (ingredient && ingredient.trim()) {
            ingredients.push(`${measure || ""} ${ingredient}`.trim());
        }
    }
    let content = $("<div>").addClass("modal-recipe-layout");
    let image = $("<img>").addClass("modal-recipe-image").attr({
        src: recipe.strMealThumb,
        alt: recipe.strMeal
    });

    let body = $("<div>").addClass("modal-recipe-body");
    body.append($("<span>").addClass("modal-recipe-category").text(recipe.strCategory || "Recipe"));
    body.append( $("<h2>").attr("id","modalRecipeTitle").text(recipe.strMeal));
    body.append($("<p>").addClass("modal-recipe-meta").text(`${recipe.strArea || "Cuisine"} · ${recipe.strCategory || "Recipe"}`));
    body.append($("<h3>").text("Ingredients"));
    let list = $("<ul>").addClass("modal-ingredients");
    ingredients.forEach(item => {
        list.append($("<li>").text(item));
    });
    body.append(list, $("<h3>").text("Cooking Instructions"));
    body.append($("<p>").addClass("modal-instructions").text(recipe.strInstructions || "Instructions are unavailable."));
    content.append(image, body);
    $("#recipeModal .modal-recipe-content").empty().append(content);
}

async function getCategory() {
    try {
        let response = await fetch(`${BASE_URL}categories.php`);
        if (!response.ok) {
            throw new Error("Could not load categories.");
        }
        let data = await response.json();
        data.categories.forEach((ele) => {
            $("#category").append(
                $("<option>").val(ele.strCategory).text(ele.strCategory)
            );
        });
    }
    catch (e) {
        console.log(e.message);
    }
}

getCategory();

$("#category").on("change", function () {
    selectedCategory = $(this).val();
    if (selectedCategory === "Seafood") {
        selectedArea = "";
        $("#area").val("");
    }
    updateResultHeading(selectedCategory || "Popular Recipes",selectedCategory? `Explore ${selectedCategory} recipes`: "Discover something delicious");
    applyFilters();
});

$("#area").on("change", function () {
    selectedArea = $(this).val();
    $(".food-btn").removeClass("active");
    $(`.food-btn[data-area="${selectedArea}"]`).addClass("active");
    updateResultHeading(selectedArea || "Popular Recipes",selectedArea? `Explore ${selectedArea} recipes`: "Discover something delicious");
    applyFilters();
});

$(".food-types").on("click", ".food-btn", function () {
    $(".food-btn").removeClass("active");
    $(this).addClass("active");

    let selected = $(this).data("area");

    if (selected === "Seafood") {
        selectedCategory = "Seafood";
        selectedArea = "";

        $("#category").val("Seafood");
        $("#area").val("");
    }
    else {
        selectedCategory = $("#category").val();
        selectedArea = selected;

        $("#area").val(selectedArea);
    }

    if (selected === "") {
        selectedCategory = "";
        selectedArea = "";

        $("#category").val("");
        $("#area").val("");
    }
    updateResultHeading(selectedCategory || selectedArea || "Popular Recipes",selectedCategory || selectedArea? `Explore ${selectedCategory || selectedArea} recipes`: "Discover something delicious");
    applyFilters();
});

$("#viewAllBtn").on("click", function (e) {
    e.preventDefault();

    $("body").addClass("show-all");
    updateResultHeading("All Recipes","Explore all the recipes currently displayed.");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

$("#backToHome").on("click", function () {
    $("body").removeClass("show-all");

    updateResultHeading(normalTitle, normalDescription);
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

updateResultHeading("Popular Recipes","Discover something delicious");

getRecipes(`${BASE_URL}search.php?s=chicken`);

window.addEventListener("hashchange",()=>{
    let pageId = window.location.hash.substring(1);
    if (pageId === "homePage" || pageId === "favoritesPage" || pageId === "randomPage") {
        showPage(pageId);
        if (pageId === "homePage" || pageId === "randomPage") window.scrollTo({ 
            top: 0, 
            behavior: "smooth" 
        });

        if (pageId === "randomPage" && !randomRecipeLoaded) {
            getRandomRecipe();
        }

        if (pageId === "favoritesPage") {
            getFavoriteRecipes();
        }

        navLinks.forEach((link) => {
            link.parentElement.classList.toggle("active",link.getAttribute("href") === `#${pageId}`);
        });
    }
});

$("#favoriteList").on("click", "#exploreRecipes", function () {
    $(".nav-link").removeClass("active");

    $('.nav-link[href="#homePage"]').addClass("active");
    $("#favoritesPage,#randomPage").hide();
    $("#homePage").show();

    $("body").removeClass("show-all");

    window.location.hash = "homePage";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

function initializeNavigation() {
    let pageId = window.location.hash.substring(1);
    if (!pageId) {
        pageId = "homePage";
        window.location.hash = pageId;
    }

    if (!["homePage", "favoritesPage", "randomPage"].includes(pageId)) {
        pageId = "homePage";
    }

    if (pageId === "favoritesPage") {
        getFavoriteRecipes();
    }
    showPage(pageId);
    if (pageId === "homePage" || pageId === "randomPage") window.scrollTo({ 
        top: 0, 
        behavior: "instant" 
    });

    if (pageId === "randomPage" && !randomRecipeLoaded) {
        getRandomRecipe();
    }

    navLinks.forEach((link) => {
        link.parentElement.classList.toggle("active",link.getAttribute("href") === `#${pageId}`);
    });
}

initializeNavigation();

function showToast(message) {
    let toast = $("#appToast");

    if (!toast.length) {
        toast = $("<div>").attr("id", "appToast").addClass("app-toast").appendTo("body");
    }
    toast.text(message).addClass("show");
    clearTimeout(window.recipeToastTimer);
    window.recipeToastTimer = setTimeout(() => {
        toast.removeClass("show");
    },2400);
}

$("#recipeList,#favoriteList").on("click", ".fav-btn", function () {
    let recipeId = $(this).data("id");

    if (favoriteRecipes.includes(recipeId)) {
        let idx = favoriteRecipes.indexOf(recipeId);
        favoriteRecipes.splice(idx, 1);
        $(this).removeClass("active");
    }
    else {
        favoriteRecipes.push(recipeId);
        $(this).addClass("active");
    }

    localStorage.setItem("favoriteRecipes",JSON.stringify(favoriteRecipes));
    showToast(favoriteRecipes.includes(recipeId)? "Added to your favorites ♥": "Removed from favorites");

    if ($(this).closest("#favoriteList").length) {
        getFavoriteRecipes();
    }
});

async function getFavoriteRecipes() {
    let favoriteList = $("#favoriteList");

    favoriteList.empty();

    if (favoriteRecipes.length === 0) {
        favoriteList.html(`
            <div class="empty-favorites">
                <h3>Your collection is waiting!</h3>
                <p>You haven't saved any recipes yet. Explore delicious meals and save your favorites here.</p>
                <button id="exploreRecipes">Explore Recipes</button>
            </div>
        `);

        return;
    }

    try {
        let requests = favoriteRecipes.map((recipeId) => {
            return fetchMeals(`${BASE_URL}lookup.php?i=${recipeId}`);
        });
        let results = await Promise.all(requests);
        let recipes = results.map((result) => result[0]).filter(Boolean);
        displayRecipes(recipes, favoriteList);
    }
    catch (e) {
        favoriteList.text("Unable to load favorite recipes.");
        console.log(e.message);
    }
}

$("#randomBtn").on("click", function () {
    getRandomRecipe();
});

async function getRandomRecipe() {
    if (randomRecipeLoading) return;
    randomRecipeLoading = true;
    randomRecipeLoaded = false;
    let randomRecipe = $("#randomRecipe");
    randomRecipe.empty();
    randomRecipe.hide();

    try {
        let recipes = await fetchMeals(`${BASE_URL}random.php`);

        if (!recipes || recipes.length === 0) {
            throw new Error("No random recipe found.");
        }

        let recipe = recipes[0];
        randomRecipeLoaded = true;
        let recipeImage = $("<img>").attr("src", recipe.strMealThumb).attr("alt", recipe.strMeal);
        let recipeLeft = $("<div>").addClass("random-left");
        let recipeRight = $("<div>").addClass("random-right");
        let recipeHeader = $("<div>").addClass("random-header");
        let recipeBadge = $("<span>").addClass("random-badge").text(recipe.strCategory);
        let recipeName = $("<h2>").text(recipe.strMeal);
        let recipeMeta = $("<div>").addClass("random-meta");
        let recipeArea = $("<span>").text(recipe.strArea);
        recipeHeader.append(recipeBadge, recipeName, recipeMeta);
        recipeMeta.append(recipeArea);
        recipeLeft.append(recipeImage, recipeHeader);

        let ingredientTitle = $("<h3>").text("Ingredients");
        let ingredientList = $("<ul>").addClass("ingredient-list");

        for (let i=1;i<=20;i++) {
            let ingredient = recipe[`strIngredient${i}`];
            let measure = recipe[`strMeasure${i}`];

            if (ingredient && ingredient.trim() !== "") {
                let item = $("<li>");
                let checkbox = $("<span>").addClass("ingredient-check").text("✓");
                let ingredientText = $("<span>").text(`${measure} ${ingredient}`);
                item.append(checkbox, ingredientText);
                ingredientList.append(item);
            }
        }

        let instructionTitle = $("<h3>").text("Cooking Instructions");
        let instructionList = $("<div>").addClass("instruction-list");

        let steps = recipe.strInstructions.split(/\r?\n/).filter(step => {
            return step.trim() !== "" && !/^step\s*\d+$/i.test(step.trim());
        });

        steps.forEach((step, idx) => {
            let stepItem = $("<div>").addClass("instruction-step");
            let stepNumber = $("<span>").addClass("step-number").text(idx + 1);
            let stepText = $("<p>").text(step);
            stepItem.append(stepNumber, stepText);
            instructionList.append(stepItem);
        });

        recipeRight.append(ingredientTitle,ingredientList,instructionTitle,instructionList);
        randomRecipe.append(recipeLeft, recipeRight);
        randomRecipe.css("display","grid");
    }
    catch (e) {
        randomRecipe.empty();

        let errorMessage = $("<div>").addClass("random-error");
        let errorTitle = $("<h3>").text("Oops! Something went wrong.");

        let errorText = $("<p>").text(
            e.message || "Unable to load a random recipe. Please try again."
        );

        let retryBtn = $("<button>").text("Try Again").on("click", getRandomRecipe);
        errorMessage.append(errorTitle, errorText, retryBtn);
        randomRecipe.append(errorMessage);
        randomRecipe.css("display", "grid");
        console.log(e.message);
    }
    finally {
        randomRecipeLoading = false;
    }
}

getRandomRecipe();