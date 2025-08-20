import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { api, AuthService } from '../services/api.service';

// Define the shape of our authentication context
interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  logout: () => void;
  register: (username: string, email: string, password: string, confirmPassword: string, firstName?: string, lastName?: string) => Promise<boolean>;
  refreshAuthToken: () => Promise<boolean>;
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  error: null,
  login: async () => false,
  logout: () => {},
  register: async () => false,
  refreshAuthToken: async () => false,
});

// Custom hook for using the auth context
export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

// Storage keys
const TOKEN_STORAGE_KEY = 'token';
const REFRESH_TOKEN_STORAGE_KEY = 'refreshToken';

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Helper to choose between localStorage and sessionStorage based on remember me preference
  const getStorage = (rememberMe: boolean) => {
    return rememberMe ? localStorage : sessionStorage;
  };

  // Function to refresh the token
  const refreshAuthToken = async (): Promise<boolean> => {
    // Try localStorage first, then sessionStorage
    const refreshToken = 
      localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY) || 
      sessionStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);
    
    if (!refreshToken) {
      return false;
    }
    
    try {
      const response = await api.post('/api/token/refresh/', { refresh: refreshToken });
      const { access } = response.data;
      
      // Store the new access token in the same storage that had the refresh token
      if (localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY)) {
        localStorage.setItem(TOKEN_STORAGE_KEY, access);
      } else {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, access);
      }
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  };

  // Check if we have a token when the component mounts
  useEffect(() => {
    // Use AbortController to handle cleanup of pending requests
    const abortController = new AbortController();
    const signal = abortController.signal;
    let isMounted = true;

    const checkAuth = async () => {
      // Check both storage locations
      const token = 
        localStorage.getItem(TOKEN_STORAGE_KEY) || 
        sessionStorage.getItem(TOKEN_STORAGE_KEY);
      
      if (!token) {
        if (isMounted) {
          setIsAuthenticated(false);
          setIsLoading(false);
        }
        return;
      }

      try {
        // Validate the token by making a request to a user info endpoint
        // Pass the signal to allow cancellation
        await api.get('/api/teams/', { signal });
        
        if (isMounted) {
          setIsAuthenticated(true);
        }
      } catch (error: any) {
        // Ignore errors from aborted requests
        if (error.name === 'AbortError' || !isMounted) {
          return;
        }
        
        // Only invalidate if it's an authentication error (e.g., 401)
        if (error.response && error.response.status === 401) {
          console.error('Auth validation failed (401): Token likely expired or invalid.', error);
          
          // Try to refresh the token
          const refreshSuccessful = await refreshAuthToken();
          
          if (refreshSuccessful && isMounted) {
            // If refresh was successful, try the original request again
            try {
              await api.get('/api/teams/', { signal });
              setIsAuthenticated(true);
              setIsLoading(false);
              return;
            } catch (retryError: any) {
              // Ignore if the component unmounted during retry
              if (retryError.name === 'AbortError' || !isMounted) {
                return;
              }
              console.error('Auth validation still failed after token refresh:', retryError);
            }
          }
          
          // If we get here, refresh failed or retry request failed
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
          sessionStorage.removeItem(TOKEN_STORAGE_KEY);
          sessionStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
          
          if (isMounted) {
            setIsAuthenticated(false);
            setError('Your session has expired. Please login again.');
          }
        } else {
          // Log other errors but don't necessarily invalidate the session
          console.error('Auth validation check encountered an error (not 401):', error);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    checkAuth();

    // Cleanup function
    return () => {
      isMounted = false;
      abortController.abort();
    };
  }, []);

  // Registration function
  const register = async (
    username: string, 
    email: string, 
    password: string, 
    confirmPassword: string, 
    firstName: string = '', 
    lastName: string = ''
  ): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('Attempting to register user:', { username, email });
      
      // First, try to get a CSRF token from the server
      try {
        // Get the CSRF token by making a GET request to the registration page or any other page
        const csrfResponse = await api.get('/api/csrf-token/');
        const csrfToken = csrfResponse.data.csrfToken;
        
        console.log('Obtained CSRF token for registration');
        
        // Include the CSRF token in the headers
        const response = await api.post('/api/register/', {
          username,
          email,
          password,
          password2: confirmPassword,
          first_name: firstName,
          last_name: lastName
        }, {
          headers: {
            'X-CSRFToken': csrfToken
          }
        });
        
        console.log('Registration successful:', response.data);
        return await login(username, password);
      } catch (csrfError) {
        console.error('Failed to get CSRF token:', csrfError);
        
        // If getting a CSRF token fails, try the standard endpoints without it
        // Try the standard Django REST Framework user creation endpoint
        const response = await api.post('/api/users/', {
          username,
          email,
          password
        });
        
        console.log('Registration successful:', response.data);
        return await login(username, password);
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      console.error('Error response data:', error.response?.data);
      console.error('Error status:', error.response?.status);
      
      // Extract the readable error message from HTML if it's an HTML response
      if (error.response && typeof error.response.data === 'string' && error.response.data.includes('<!DOCTYPE html>')) {
        const errorMatch = error.response.data.match(/<p>Reason given for failure:<\/p>\s*<pre>\s*(.*?)\s*<\/pre>/s);
        if (errorMatch && errorMatch[1]) {
          setError(`CSRF Error: ${errorMatch[1]}`);
        } else {
          setError('Server returned an HTML error page. This likely means the server is not properly configured for API requests.');
        }
        return false;
      }
      
      if (error.response) {
        // Handle various registration errors
        if (error.response.data.username) {
          setError(`Username error: ${error.response.data.username}`);
        } else if (error.response.data.email) {
          setError(`Email error: ${error.response.data.email}`);
        } else if (error.response.data.password) {
          setError(`Password error: ${error.response.data.password}`);
        } else if (error.response.data.password1) {
          setError(`Password error: ${error.response.data.password1}`);
        } else if (error.response.data.non_field_errors) {
          setError(error.response.data.non_field_errors[0]);
        } else if (error.response.data.detail) {
          // DRF often returns errors in a 'detail' field
          setError(`Error: ${error.response.data.detail}`);
        } else {
          // Show more specific error information
          setError(`Registration failed: ${JSON.stringify(error.response.data) || error.message}`);
        }
      } else if (error.request) {
        // Request was made but no response received
        setError('No response from server. Please check your connection and try again.');
      } else {
        setError(`Registration error: ${error.message}`);
      }
      
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Login function
  const login = async (username: string, password: string, rememberMe: boolean = false): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Replace with your actual login endpoint
      const response = await api.post('/api/token/', { username, password });
      
      const { access, refresh } = response.data;
      
      // Choose storage based on remember me preference
      const storage = getStorage(rememberMe);
      
      // Store tokens
      storage.setItem(TOKEN_STORAGE_KEY, access);
      storage.setItem(REFRESH_TOKEN_STORAGE_KEY, refresh);
      
      // Set the default Authorization header for subsequent requests
      api.defaults.headers.common['Authorization'] = `Bearer ${access}`;
      
      setIsAuthenticated(true);
      return true;
    } catch (error: any) {
      console.error('Login failed:', error);
      
      if (error.response) {
        if (error.response.status === 401) {
          setError('Invalid username or password');
        } else if (error.response.data && error.response.data.detail) {
          setError(error.response.data.detail);
        } else {
          setError('Login failed. Please try again.');
        }
      } else if (error.request) {
        setError('No response from server. Please check your connection and try again.');
      } else {
        setError(`Login error: ${error.message}`);
      }
      
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    // Clear both localStorage and sessionStorage to be safe
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
    
    // Remove the Authorization header
    delete api.defaults.headers.common['Authorization'];
    
    setIsAuthenticated(false);
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        error,
        login,
        logout,
        register,
        refreshAuthToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Keep AuthContext and useAuth as named exports where defined
// export { AuthContext, useAuth }; // Remove this explicit re-export 