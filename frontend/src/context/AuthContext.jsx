import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const token =
        localStorage.getItem("access_token");

      if (!token) {
        setUser(null);
        return null;
      }

      const response = await api.get(
        "/auth/profile"
      );

      setUser(response.data);

      return response.data;
    } catch (error) {
      localStorage.removeItem(
        "access_token"
      );

      setUser(null);

      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = async (email, password) => {
    const response = await api.post(
      "/auth/login",
      {
        email,
        password,
      }
    );

    localStorage.setItem(
      "access_token",
      response.data.access_token
    );

    const profile = await fetchProfile();

    if (!profile) {
      throw new Error(
        "Unable to load user profile"
      );
    }

    return profile;
  };

  const register = async (
    name,
    email,
    password
  ) => {
    const response = await api.post(
      "/auth/register",
      {
        name,
        email,
        password,
      }
    );

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem(
      "access_token"
    );

    setUser(null);

    window.location.href = "/login";
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}