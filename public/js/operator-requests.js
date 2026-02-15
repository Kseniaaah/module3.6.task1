const filterForm = document.getElementById("filterForm");
const searchInput = document.getElementById("search");
const sortBySelect = document.getElementById("sortBy");
const pageInput = document.getElementById("filterPage");
let timerId;

function submitFilters() {
    pageInput.value = "1";
    filterForm.submit();
}

searchInput.addEventListener("input", () => {
    clearTimeout(timerId);
    timerId = setTimeout(submitFilters, 400);
});

searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") {
        return;
    }

    event.preventDefault();
    clearTimeout(timerId);
    submitFilters();
});

sortBySelect.addEventListener("change", submitFilters);
