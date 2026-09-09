import axiosClient from "./axiosClient";

const makePayment = async (data) => {
    const response = await axiosClient.post("/payments", data);
    return response.data;
};

const getAll = async () => {
    const response = await axiosClient.get("/payments");
    return response.data;
};

const getByDealer = async (dealerId) => {
    const response = await axiosClient.get(`/payments/dealer/${dealerId}`);
    return response.data;
};

const paymentApi = {
    makePayment,
    getAll,
    getByDealer,
};

export default paymentApi;