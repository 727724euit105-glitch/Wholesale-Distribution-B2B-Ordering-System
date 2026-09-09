import axiosClient from "./axiosClient";

const login = async (username, password) => {
    const response = await axiosClient.post("/auth/login", {
        username,
        password,
    });

    return response.data;
};

const authApi = {
    login,
};

export default authApi;