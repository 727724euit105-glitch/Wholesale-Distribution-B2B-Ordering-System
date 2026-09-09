import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/beats");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/beats/${id}`);
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/beats", data);
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(`/beats/${id}`, data);
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(`/beats/${id}`);
    return response.data;
};

const getBySalesperson = async (salespersonId) => {
    const response = await axiosClient.get(
        `/beats/salesperson/${salespersonId}`
    );

    return response.data;
};

const getByStatus = async (status) => {
    const response = await axiosClient.get(
        `/beats/status/${status}`
    );

    return response.data;
};

const getByArea = async (area) => {
    const response = await axiosClient.get("/beats/area", {
        params: { area },
    });

    return response.data;
};

const beatApi = {
    getAll,
    getById,
    create,
    update,
    remove,
    getBySalesperson,
    getByStatus,
    getByArea,
};

export default beatApi;