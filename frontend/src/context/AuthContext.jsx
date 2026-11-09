import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { authService } from '../services/authService.jsx';
import { tokenService } from '../services/tokenService.jsx';
import { setupAxiosInterceptors } from '../utils/axiosConfig.js';

const AUTH_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  AUTHENTICATED: 'authenticated',
  ERROR: 'error'
};

const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  INITIALIZATION_COMPLETE: 'INITIALIZATION_COMPLETE',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_ERROR: 'LOGIN_ERROR',
  LOGOUT: 'LOGOUT',
  RESTORE_SESSION: 'RESTORE_SESSION',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return { ...state, status: AUTH_STATES.LOADING, error: null };
    case AUTH_ACTIONS.INITIALIZATION_COMPLETE:
      return { ...state, status: AUTH_STATES.IDLE };
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        status: AUTH_STATES.AUTHENTICATED,
        user: action.payload.user,
        userType: action.payload.userType,
        userId: action.payload.userId,
        error: null
      };
    case AUTH_ACTIONS.LOGIN_ERROR:
      return {
        status: AUTH_STATES.ERROR,
        user: null,
        userType: null,
        userId: null,
        error: action.payload
      };
    case AUTH_ACTIONS.LOGOUT:
      return {
        status: AUTH_STATES.IDLE,
        user: null,
        userType: null,
        userId: null,
        error: null
      };
    case AUTH_ACTIONS.RESTORE_SESSION:
      return {
        status: AUTH_STATES.AUTHENTICATED,
        user: action.payload.user,
        userType: action.payload.userType,
        userId: action.payload.userId,
        error: null
      };
    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };
    default:
      return state;
  }
}

const initialState = {
  status: AUTH_STATES.LOADING,
  user: null,
  userType: null,
  userId: null,
  error: null
};

const AuthContext = createContext(null);

const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const logout = useCallback(async () => {
    tokenService.clearAll();
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  }, []);

  useEffect(() => {
    setupAxiosInterceptors(logout);
  }, [logout]);

  useEffect(() => {
    if (tokenService.hasValidSession()) {
      const backendData = tokenService.getUserData();
      if (backendData) {
        dispatch({
          type: AUTH_ACTIONS.RESTORE_SESSION,
          payload: {
            user: { backendData },
            userType: backendData.rl || backendData.role,
            userId: backendData.cdt || backendData.user?.id_user
          }
        });
        return;
      }
    }

    dispatch({ type: AUTH_ACTIONS.INITIALIZATION_COMPLETE });
  }, []);

  const login = async (email, password) => {
    dispatch({ type: AUTH_ACTIONS.SET_LOADING });

    try {
      const backendResponse = await authService(email, password);
      if (!backendResponse.status || !backendResponse.access_token) {
        throw new Error(backendResponse.message || 'No se pudo iniciar sesión.');
      }

      tokenService.setToken(backendResponse.access_token);
      tokenService.setUserData(backendResponse);

      dispatch({
        type: AUTH_ACTIONS.LOGIN_SUCCESS,
        payload: {
          user: { backendData: backendResponse },
          userType: backendResponse.rl || backendResponse.role,
          userId: backendResponse.cdt || backendResponse.user?.id_user
        }
      });

      return { success: true };
    } catch (error) {
      tokenService.clearAll();
      dispatch({
        type: AUTH_ACTIONS.LOGIN_ERROR,
        payload: error.message || 'Error durante la autenticación.'
      });
      throw error;
    }
  };

  const clearError = () => dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

  const contextValue = {
    isAuthenticated: state.status === AUTH_STATES.AUTHENTICATED,
    loading: state.status === AUTH_STATES.LOADING,
    user: state.user,
    userType: state.userType,
    userId: state.userId,
    error: state.error,
    backendAuthenticated: state.status === AUTH_STATES.AUTHENTICATED,
    login,
    logout,
    clearError
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const AuthProvider = ({ children }) => (
  <AuthContextProvider>{children}</AuthContextProvider>
);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
};
