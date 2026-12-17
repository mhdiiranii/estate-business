import axios, { AxiosInstance } from "axios";
import { RegisterUser } from "../models/types/user";
import { PropertyFilters } from "../models/types/properti";

// FIX: Singleton pattern - create axios instance once, reuse across calls
let axiosInstance: AxiosInstance | null = null;

function getAxiosInstance(): AxiosInstance {
  if (!axiosInstance) {
    axiosInstance = axios.create({
      baseURL: "/api/",
      headers: { "Content-Type": "application/json" },
      // Add timeout to prevent hanging requests
      timeout: 10000,
    });

    // Add response interceptor for consistent error handling
    axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        // Normalize error response
        const message = error.response?.data?.message || error.message || "An error occurred";
        return Promise.reject(new Error(message));
      }
    );
  }
  return axiosInstance;
}

const ApiClient = () => {
  const client = getAxiosInstance();

  const getProperti = (page: number, limit: number | null, search?: string, filters?: PropertyFilters) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.append("search", search);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, String(value));
        }
      });
    }
    return client.get(`properti?${params.toString()}`);
  };

  const getCompanies = (page: number, limit: number | null) =>
    client.get(`companies?page=${page}&limit=${limit}`);

  const register = (data: RegisterUser) =>
    client.post(`auth/register`, data);

  const filtersItem = () =>
    client.get(`properti/filter-items`);

  return {
    getProperti,
    register,
    getCompanies,
    filtersItem,
  };
};

export default ApiClient;