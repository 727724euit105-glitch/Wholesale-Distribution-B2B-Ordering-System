import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/orderItems");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/orderItems/${id}`);
    return response.data;
};

const getByOrder = async (orderId) => {
    const response = await axiosClient.get(
        `/orderItems/order/${orderId}`
    );
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/orderItems", data);
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(
        `/orderItems/${id}`,
        data
    );
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(
        `/orderItems/${id}`
    );
    return response.data;
};

const orderItemApi = {
    getAll,
    getById,
    getByOrder,
    create,
    update,
    remove,
};

export default orderItemApi;