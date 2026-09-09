import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/invoices");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/invoices/${id}`);
    return response.data;
};

const getByOrder = async (orderId) => {
    const response = await axiosClient.get(
        `/invoices/order/${orderId}`
    );

    return response.data;
};

const generate = async (orderId) => {
    const response = await axiosClient.post(
        `/invoices/order/${orderId}`
    );

    return response.data;
};

const cancel = async (id) => {
    const response = await axiosClient.put(
        `/invoices/${id}/cancel`
    );

    return response.data;
};

const invoiceApi = {
    getAll,
    getById,
    getByOrder,
    generate,
    cancel,
};

export default invoiceApi;