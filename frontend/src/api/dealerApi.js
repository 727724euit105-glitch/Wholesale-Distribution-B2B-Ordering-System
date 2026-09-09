import axiosClient from "./axiosClient";

const getAll = async (
    page = 0,
    size = 10,
    sortBy = "id",
    direction = "asc"
) => {
    const response = await axiosClient.get("/dealers", {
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
    const response = await axiosClient.get(`/dealers/${id}`);

    return response.data;
};

const getMyDealer = async () => {
    const response = await axiosClient.get("/dealers/me");

    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post("/dealers", data);

    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(`/dealers/${id}`, data);

    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(`/dealers/${id}`);

    return response.data;
};

const search = async (keyword) => {
    const response = await axiosClient.get("/dealers/search", {
        params: {
            keyword,
        },
    });

    return response.data;
};

const getBySalesperson = async (salespersonId) => {
    const response = await axiosClient.get(
        `/dealers/salesperson/${salespersonId}`
    );

    return response.data;
};

const assignSalesperson = async (dealerId, salespersonId) => {
    const response = await axiosClient.put(
        `/dealers/${dealerId}/salesperson`,
        {
            salespersonId,
        }
    );

    return response.data;
};

const dealerApi = {
    getAll,
    getById,
    getMyDealer,
    create,
    update,
    remove,
    search,
    getBySalesperson,
    assignSalesperson,
};

export default dealerApi;