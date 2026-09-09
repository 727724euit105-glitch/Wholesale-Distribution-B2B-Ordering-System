import axiosClient from "./axiosClient";

const getAll = async () => {
    const response = await axiosClient.get("/salespersons");
    return response.data;
};

const getById = async (id) => {
    const response = await axiosClient.get(`/salespersons/${id}`);
    return response.data;
};

const create = async (data) => {
    const response = await axiosClient.post(
        "/salespersons",
        data
    );
    return response.data;
};

const update = async (id, data) => {
    const response = await axiosClient.put(
        `/salespersons/${id}`,
        data
    );
    return response.data;
};

const remove = async (id) => {
    const response = await axiosClient.delete(
        `/salespersons/${id}`
    );
    return response.data;
};

const getByActive = async (active) => {
    const response = await axiosClient.get(
        `/salespersons/active/${active}`
    );
    return response.data;
};

const getActive = async () => {
    const response = await axiosClient.get(
        "/salespersons/active"
    );
    return response.data;
};

const updateStatus = async (id, active) => {
    const response = await axiosClient.put(
        `/salespersons/${id}/status`,
        null,
        {
            params: { active },
        }
    );
    return response.data;
};

const search = async (name) => {
    const response = await axiosClient.get(
        "/salespersons/search",
        {
            params: { name },
        }
    );
    return response.data;
};

const getDashboard = async (id) => {
    const response = await axiosClient.get(
        `/salespersons/${id}/dashboard`
    );
    return response.data;
};

const getAssignedDealers = async (id) => {
    const response = await axiosClient.get(
        `/salespersons/${id}/dealers`
    );
    return response.data;
};

const getTripDashboard = async (id) => {
    const response = await axiosClient.get(
        `/salespersons/${id}/trip-dashboard`
    );
    return response.data;
};

const salespersonApi = {
    getAll,
    getById,
    create,
    update,
    remove,
    getByActive,
    getActive,
    updateStatus,
    search,
    getDashboard,
    getAssignedDealers,
    getTripDashboard,
};

export default salespersonApi;