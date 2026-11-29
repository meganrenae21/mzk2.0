export default {
    permalink: async (data) => {
        if (data.pagination.pageNumber === 0) {
            return `/categories/${data.page.fileSlug}.html`
        }
        return `/categories/${data.page.fileSlug}-${data.pagination.pageNumber}.html`;
    }
}