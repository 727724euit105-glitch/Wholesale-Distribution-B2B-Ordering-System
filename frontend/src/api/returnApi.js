import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/returns");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(
        `/returns/${id}`
    );
    return response.data;
};

const getByOrder = async (orderId) => {
    const response = await axiosClient.get(
        `/returns/order/${orderId}`
    );
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post(
        "/returns",
        data
    );
    return response.data;
};

const approve = async (id) => {
    const response = await axiosClient.put(
        `/returns/${id}/approve`
    );
    return response.data;
};

const reject = async (id) => {
    const response = await axiosClient.put(
        `/returns/${id}/reject`
    );
    return response.data;
};

const complete = async (id) => {
    const response = await axiosClient.put(
        `/returns/${id}/complete`
    );
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(
        `/returns/${id}`
    );
    return response.data;
};

const returnApi = {
    getAll,
    getById,
    getByOrder,
    create,
    approve,
    reject,
    complete,
    remove,
};

export default returnApi;