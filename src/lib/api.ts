import axios from "axios";
import { Endpoints } from "../config/endpoints";

export const api = axios.create({
  baseURL: Endpoints.backend_url,
  withCredentials: true,
});
