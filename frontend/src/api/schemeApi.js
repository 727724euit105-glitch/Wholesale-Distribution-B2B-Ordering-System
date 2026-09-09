import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/schemes");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/schemes/${id}`);
    return response.data;
};

const getByProduct = async (productId) => {
    const response = await axiosClient.get(`/schemes/product/${productId}`);
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/schemes", data);
    return response.data;
};

const updateStatus = async (id, active) => {
    const response = await axiosClient.put(`/schemes/${id}/status`, {
        active,
    });
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(`/schemes/${id}`);
    return response.data;
};

export default {
    getAll,
    getById,
    getByProduct,
    create,
    updateStatus,
    remove,
};