import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/e-invoices");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/e-invoices/${id}`);
    return response.data;
};

const getByInvoice = async (invoiceId) => {
    const response = await axiosClient.get(
        `/e-invoices/invoice/${invoiceId}`
    );
    return response.data;
};

const generateIRN = async (invoiceId) => {
    const response = await axiosClient.post(
        `/e-invoices/invoice/${invoiceId}/irn`
    );
    return response.data;
};

const cancelIRN = async (id, reason, remarks) => {
    const response = await axiosClient.put(
        `/e-invoices/${id}/cancel`,
        {
            reason,
            remarks,
        }
    );

    return response.data;
};

const eInvoiceApi = {
    getAll,
    getById,
    getByInvoice,
    generateIRN,
    cancelIRN,
};

export default eInvoiceApi;