import axiosClient from "./axiosClient";

// E-Invoice

const getAllEInvoices = async () => {
    const response = await axiosClient.get("/e-invoices");
    return response.data;
};

const getEInvoiceById = async (id) => {
    const response = await axiosClient.get(`/e-invoices/${id}`);
    return response.data;
};

const getEInvoiceByInvoice = async (invoiceId) => {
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

// E-Way Bill

const getEWayBillById = async (id) => {
    const response = await axiosClient.get(
        `/e-way-bills/${id}`
    );

    return response.data;
};

const getEWayBillByEInvoice = async (eInvoiceId) => {
    const response = await axiosClient.get(
        `/e-way-bills/e-invoice/${eInvoiceId}`
    );

    return response.data;
};

const generateEWayBill = async (eInvoiceId, data) => {
    const response = await axiosClient.post(
        `/e-way-bills/e-invoice/${eInvoiceId}`,
        data
    );

    return response.data;
};

const complianceApi = {
    getAllEInvoices,
    getEInvoiceById,
    getEInvoiceByInvoice,
    generateIRN,
    cancelIRN,
    getEWayBillById,
    getEWayBillByEInvoice,
    generateEWayBill,
};

export default complianceApi;