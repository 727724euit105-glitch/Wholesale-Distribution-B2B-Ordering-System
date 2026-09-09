import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/van-trips");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/van-trips/${id}`);
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/van-trips", data);
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(
        `/van-trips/${id}`,
        data
    );

    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(
        `/van-trips/${id}`
    );

    return response.data;
};

const getBySalesperson = async (salespersonId) => {
    const response = await axiosClient.get(
        `/van-trips/salesperson/${salespersonId}`
    );

    return response.data;
};

const getByStatus = async (status) => {
    const response = await axiosClient.get(
        `/van-trips/status/${status}`
    );

    return response.data;
};

const updateStatus = async (id, status) => {
    const response = await axiosClient.put(
        `/van-trips/${id}/status`,
        { status }
    );

    return response.data;
};

const assignBeats = async (id, beatIds) => {
    const response = await axiosClient.put(
        `/van-trips/${id}/beats`,
        { beatIds }
    );

    return response.data;
};

const assignDealers = async (id, dealerIds) => {
    const response = await axiosClient.put(
        `/van-trips/${id}/dealers`,
        { dealerIds }
    );

    return response.data;
};

const vanTripApi = {
    getAll,
    getById,
    create,
    update,
    remove,
    getBySalesperson,
    getByStatus,
    updateStatus,
    assignBeats,
    assignDealers,
};

export default vanTripApi;