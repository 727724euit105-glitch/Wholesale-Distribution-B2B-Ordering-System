import axiosClient from "./axiosClient";

const getById = async (id) => {
    const response = await axiosClient.get(`/e-way-bills/${id}`);
    return response.data;
};

const getByEInvoice = async (eInvoiceId) => {
    const response = await axiosClient.get(
        `/e-way-bills/e-invoice/${eInvoiceId}`
    );
    return response.data;
};

const generate = async (eInvoiceId, data) => {
    const response = await axiosClient.post(
        `/e-way-bills/e-invoice/${eInvoiceId}`,
        data
    );
    return response.data;
};

const eWayBillApi = {
    getById,
    getByEInvoice,
    generate,
};

export default eWayBillApi;