import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { apiClient } from "../api/client";


export default function Dashboard() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [successMessage, setSuccessMessage] = useState(location.state?.message || "");
  const [usersList, setUsersList] = useState([]);
  const [fetchingUsers, setFetchingUsers] = useState(true);
  const [fetchError, setFetchError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setFetchingUsers(true);
        const response = await apiClient.get("/auth/users");
        setUsersList(response.data);
      } catch (err) {
        setFetchError(err.response?.data?.detail || "Failed to load registered users");
      } finally {
        setFetchingUsers(false);
      }
    };

    if (isAuthenticated) {
      fetchUsers();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login");
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black p-4 md:p-8">
      <ThemeToggle />
      
      <div className="max-w-4xl mx-auto space-y-8">
        <AnimatePresence>
          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-4 mb-6 text-sm font-medium text-emerald-700 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg border border-emerald-200 dark:border-emerald-800 text-center"
            >
              {successMessage}
            </motion.div>
          )}
        </AnimatePresence>

        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400">Welcome back, {user.name || user.email.split('@')[0]}</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
            <LogOut size={16} />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserIcon className="text-indigo-500" size={20} />
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">Name</p>
                  <p className="text-slate-900">{user.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Email</p>
                  <p className="text-slate-900">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Member Since</p>
                  <p className="text-slate-900">
                    {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Account Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                  <span className="font-medium text-slate-900">
                    {user.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-4 text-sm text-slate-500">
                  Your account is in good standing and all features are accessible.
                </p>
              </CardContent>
            </Card>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8"
          >
            <Card className="w-full">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <UserIcon size={20} className="text-indigo-500" />
                  All Registered Users (PostgreSQL)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {fetchingUsers ? (
                  <div className="flex justify-center p-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                  </div>
                ) : fetchError ? (
                  <div className="text-red-500 text-sm p-3 bg-red-50 rounded border border-red-200">
                    {fetchError}
                  </div>
                ) : usersList.length === 0 ? (
                  <p className="text-sm text-slate-500">No users found.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead>
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase">ID</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Name</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Email</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Joined</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {usersList.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50/50">
                            <td className="px-4 py-2 text-slate-600 font-mono text-xs">{u.id.substring(0, 8)}...</td>
                            <td className="px-4 py-2 text-slate-900 font-medium">{u.name || "N/A"}</td>
                            <td className="px-4 py-2 text-slate-900">{u.email}</td>
                            <td className="px-4 py-2 text-slate-600">{new Date(u.created_at).toLocaleDateString()}</td>
                            <td className="px-4 py-2">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                {u.is_active ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
