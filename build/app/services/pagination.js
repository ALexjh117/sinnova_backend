export function resolvePage(page, perPage) {
    return {
        page: page && page > 0 ? page : 1,
        perPage: Math.min(perPage && perPage > 0 ? perPage : 20, 100),
    };
}
//# sourceMappingURL=pagination.js.map