import axiosClient from "./axiosClient";

const getAll = async (
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "asc"
) => {
    const response = await axiosClient.get("/orders", {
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
    const response = await axiosClient.get(`/orders/${id}`);
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/orders", data);
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(`/orders/${id}`, data);
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(`/orders/${id}`);
    return response.data;
};

const getByStatus = async (status) => {
    const response = await axiosClient.get(`/orders/status/${status}`);
    return response.data;
};

const updateStatus = async (id, status) => {
    const response = await axiosClient.put(`/orders/${id}/status`, {
        status,
    });

    return response.data;
};

const orderApi = {
    getAll,
    getById,
    create,
    update,
    remove,
    getByStatus,
    updateStatus,
};

export default orderApi;