export const Endpoints = {
  backend_url: import.meta.env.VITE_BACKEND_URL,
  auth: {
    login: "/auth/employees/login",
    logout: "/auth/employees/logout",
    me: "/employees/me",
  },
  branches: "/branches",
  courses: "/courses",
  groups: "/groups",
  groupTeachers: "/groups/teachers",
};
