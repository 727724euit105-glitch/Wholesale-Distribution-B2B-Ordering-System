import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/inventory");
    return response.data;
};

const getByProduct = async (productId) => {
    const response = await axiosClient.get(
        `/inventory/product/${productId}`
    );

    return response.data;
};

const getByStatus = async (status) => {
    const response = await axiosClient.get(
        `/inventory/status/${status}`
    );

    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/inventory", data);
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(`/inventory/${id}`, data);
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(`/inventory/${id}`);
    return response.data;
};

const inventoryApi = {
    getAll,
    getByProduct,
    getByStatus,
    create,
    update,
    remove,
};

export default inventoryApi;