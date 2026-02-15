const Request = require("../models/Request");

function normalizePhone(value) {
    const digits = String(value || "").replace(/\D/g, "");
    let number = "";

    if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) {
        number = digits.slice(1);
    } else if (digits.length === 10) {
        number = digits;
    }

    if (number.length !== 10) {
        return "";
    }

    return `+7 (${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6, 8)}-${number.slice(8, 10)}`;
}

function validateRequestPayload(payload) {
    const fullName = String(payload.fullName || "").trim();
    const rawPhone = String(payload.phone || "").trim();
    const phone = normalizePhone(rawPhone);
    const problem = String(payload.problem || "");

    if (!fullName) {
        return { ok: false, message: "Поле ФИО обязательно" };
    }

    if (fullName.length < 5 || fullName.length > 120) {
        return {
            ok: false,
            message: "ФИО должно быть длиной от 5 до 120 символов",
        };
    }

    if (!rawPhone) {
        return { ok: false, message: "Поле телефона обязательно" };
    }

    if (!phone) {
        return { ok: false, message: "Введите корректный телефон" };
    }

    if (problem.length > 1000) {
        return {
            ok: false,
            message: "Описание проблемы должно быть не длиннее 1000 символов",
        };
    }

    return {
        ok: true,
        data: {
            fullName,
            phone,
            problem,
        },
    };
}

async function createRequest(req, res) {
    const validation = validateRequestPayload(req.body);

    if (!validation.ok) {
        return res.render("form", {
            title: "Запись в клинику",
            message: validation.message,
            isError: true,
            values: {
                fullName: req.body.fullName || "",
                phone: req.body.phone || "",
                problem: req.body.problem || "",
            },
        });
    }

    try {
        await Request.create(validation.data);

        return res.render("form", {
            title: "Запись в клинику",
            message: "Заявка успешно отправлена",
            isError: false,
            values: {
                fullName: "",
                phone: "",
                problem: "",
            },
        });
    } catch (e) {
        return res.render("form", {
            title: "Запись в клинику",
            message: "Не удалось отправить заявку. Попробуйте позже.",
            isError: true,
            values: {
                fullName: req.body.fullName || "",
                phone: req.body.phone || "",
                problem: req.body.problem || "",
            },
        });
    }
}

function getSearch(value) {
    return String(value || "").trim();
}

function getSortBy(value) {
    if (value === "fullName") {
        return "fullName";
    }

    return "createdAt";
}

function getPage(value) {
    let page = Number.parseInt(value, 10) || 1;

    if (page < 1) {
        page = 1;
    }

    return page;
}

function filterRequests(items, search) {
    const searchText = search.toLowerCase();

    if (!searchText) {
        return items;
    }

    return items.filter((item) => {
        const itemText =
            `${item.fullName || ""} ${item.phone || ""} ${item.problem || ""}`.toLowerCase();
        return itemText.includes(searchText);
    });
}

function getPages(total, limit) {
    return Math.max(1, Math.ceil(total / limit));
}

function getPageItems(items, page, limit) {
    const startIndex = (page - 1) * limit;
    return items.slice(startIndex, startIndex + limit);
}

async function renderOperatorRequestsPage(req, res) {
    try {
        const search = getSearch(req.query.search);
        const sortBy = getSortBy(req.query.sortBy);
        const limit = 10;
        let page = getPage(req.query.page);

        const allItems = await Request.find()
            .sort(sortBy === "fullName" ? { fullName: 1 } : { createdAt: -1 })
            .lean();
        const matchedItems = filterRequests(allItems, search);

        const total = matchedItems.length;
        const pages = getPages(total, limit);

        if (page > pages) {
            page = pages;
        }

        const items = getPageItems(matchedItems, page, limit);

        return res.render("operator-requests", {
            title: "Таблица заявок",
            operatorEmail: req.operator.email,
            items,
            total,
            page,
            pages,
            search,
            sortBy,
            error: "",
        });
    } catch (e) {
        return res.render("operator-requests", {
            title: "Таблица заявок",
            operatorEmail: req.operator.email,
            items: [],
            total: 0,
            page: 1,
            pages: 1,
            search: "",
            sortBy: "createdAt",
            error: "Не удалось загрузить заявки",
        });
    }
}

module.exports = {
    createRequest,
    renderOperatorRequestsPage,
};
