import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ redirectPath = '/', allowedUserTypes = [] }) => {
  const { isAuthenticated, loading, userType } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
      }}>
        Cargando...
      </div>
    );
  }

  if (!isAuthenticated || !allowedUserTypes.includes(Number(userType))) {
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />; 
};

export default ProtectedRoute;