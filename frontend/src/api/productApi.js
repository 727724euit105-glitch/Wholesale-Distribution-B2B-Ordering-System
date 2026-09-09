import axiosClient from "./axiosClient";

const getAll = async (page = 0, size = 10, sortBy = "id", direction = "asc") => {
    const response = await axiosClient.get("/products", {
        params: {
            page,
            size,
            sortBy,
            direction,
        },
    });

    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/products/${id}`);
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/products", data);
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(`/products/${id}`, data);
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(`/products/${id}`);
    return response.data;
};

const search = async (keyword) => {
    const response = await axiosClient.get("/products/search", {
        params: { keyword },
    });

    return response.data;
};

const searchByName = async (productName) => {
    const response = await axiosClient.get(
        `/products/search/${encodeURIComponent(productName)}`
    );

    return response.data;
};

const getByCategory = async (category) => {
    const response = await axiosClient.get(
        `/products/category/${encodeURIComponent(category)}`
    );

    return response.data;
};

const getByBrand = async (brand) => {
    const response = await axiosClient.get(
        `/products/brand/${encodeURIComponent(brand)}`
    );

    return response.data;
};

const getByPriceRange = async (minPrice, maxPrice) => {
    const response = await axiosClient.get(
        `/products/price/${minPrice}/${maxPrice}`
    );

    return response.data;
};

const getByCategoryAndBrand = async (category, brand) => {
    const response = await axiosClient.get("/products/filter", {
        params: {
            category,
            brand,
        },
    });

    return response.data;
};

const getByCategoryAndPrice = async (
    category,
    minPrice,
    maxPrice
) => {
    const response = await axiosClient.get("/products/filter-price", {
        params: {
            category,
            minPrice,
            maxPrice,
        },
    });

    return response.data;
};

const getCategoryPriceAsc = async (category) => {
    const response = await axiosClient.get(
        `/products/category/${encodeURIComponent(category)}/price-asc`
    );

    return response.data;
};

const getCategoryPriceDesc = async (category) => {
    const response = await axiosClient.get(
        `/products/category/${encodeURIComponent(category)}/price-desc`
    );

    return response.data;
};

const productApi = {
    getAll,
    getById,
    create,
    update,
    remove,
    search,
    searchByName,
    getByCategory,
    getByBrand,
    getByPriceRange,
    getByCategoryAndBrand,
    getByCategoryAndPrice,
    getCategoryPriceAsc,
    getCategoryPriceDesc,
};

export default productApi;