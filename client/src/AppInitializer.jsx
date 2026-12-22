import { useEffect, useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { authAPI } from "./services/api";
import { addAuth } from "./store/slices/authSlice";
import { addUser } from "./store/slices/userSlice";
import LoadingSpinner from "./components/common/LoadingSpinner";
import { ErrorState } from "./components/ui";

export default function AppInitializer({ children }) {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [networkError, setNetworkError] = useState(false);

  const initAuth = useCallback(async () => {
    setLoading(true);
    setNetworkError(false);
    try {
      const res = await authAPI.me();
      dispatch(addAuth(Boolean(res.data?.authenticated)));
      dispatch(addUser(res.data?.user || null));
    } catch (error) {
      if (error.response?.status === 401) {
        dispatch(addAuth(false));
        dispatch(addUser(null));
      } else {
        dispatch(addAuth(false));
        dispatch(addUser(null));
        setNetworkError(true);
      }
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  if (loading) {
    return <LoadingSpinner fullScreen label="Initializing E-Tech..." />;
  }

  if (networkError) {
    return (
      <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: "1.5rem" }}>
        <ErrorState
          title="Unable to reach the server"
          description="The API server is taking too long to respond or is currently unavailable. Please retry in a moment."
          onRetry={initAuth}
        />
      </div>
    );
  }

  return children;
}
