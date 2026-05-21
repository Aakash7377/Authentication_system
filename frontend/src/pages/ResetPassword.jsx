import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { apiClient } from "../api/client";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const urlToken = searchParams.get("token");
  const [manualToken, setManualToken] = useState("");
  const token = urlToken || manualToken;
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing reset token.");
      return;
    }

    if (password.length < 8) {
      setStatus("error");
      setMessage("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await apiClient.post("/auth/reset-password", { token, new_password: password });
      setStatus("success");
      setMessage(res.data.msg || "Password reset successful.");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data?.detail || "An error occurred");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden bg-white dark:bg-black">
      <ThemeToggle />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        <Card>
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl">New Password</CardTitle>
            <CardDescription>Enter your new password below.</CardDescription>
          </CardHeader>
          <CardContent>
            {status === "success" ? (
              <div className="p-4 text-center space-y-4">
                <div className="text-emerald-500 bg-emerald-50 p-3 rounded-md border border-emerald-200">
                  {message}
                </div>
                <p className="text-sm text-slate-500">Redirecting to login...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {status === "error" && (
                  <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-200">
                    {message}
                  </div>
                )}
                {!urlToken && (
                  <Input
                    id="token"
                    type="text"
                    label="Reset Token (Pasted from Email)"
                    placeholder="eyJhbGciOi..."
                    value={manualToken}
                    onChange={(e) => setManualToken(e.target.value)}
                    required
                  />
                )}
                <div className="space-y-1">
                  <Input
                    id="password"
                    type="password"
                    label="New Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={!token}
                    required
                  />
                  {password && (
                    <div className="flex items-center space-x-1 mt-2">
                      <div className={`h-1.5 w-full rounded-full ${password.length > 7 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                      <div className={`h-1.5 w-full rounded-full ${password.length > 7 && /[A-Z]/.test(password) && /[0-9]/.test(password) ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                      <div className={`h-1.5 w-full rounded-full ${password.length > 10 && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password) ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
                    </div>
                  )}
                  <p className="text-xs text-slate-500 mt-1">Must be at least 8 characters long.</p>
                </div>
                <Input
                  id="confirmPassword"
                  type="password"
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={!token}
                  required
                />
                <Button type="submit" className="w-full" isLoading={status === "loading"} disabled={!token}>
                  Reset password
                </Button>
              </form>
            )}
          </CardContent>
          <CardFooter className="flex justify-center">
            <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
              Back to login
            </Link>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
