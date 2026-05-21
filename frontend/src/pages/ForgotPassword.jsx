import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import { apiClient } from "../api/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await apiClient.post("/auth/forgot-password", { email });
      setStatus("success");
      setMessage(res.data.msg || "Check your email for a reset link.");
      setTimeout(() => {
        navigate("/reset-password");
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
            <CardTitle className="text-2xl">Reset password</CardTitle>
            <CardDescription>Enter your email address and we'll send you a recovery link.</CardDescription>
          </CardHeader>
          <CardContent>
            {status === "success" ? (
              <div className="p-4 text-center space-y-4">
                <div className="text-emerald-500 bg-emerald-50 p-3 rounded-md border border-emerald-200">
                  {message}
                </div>
                <p className="text-sm text-slate-500">
                  Redirecting you to enter your token...
                </p>
                <Button variant="outline" className="w-full" onClick={() => navigate("/reset-password")}>
                  Enter Token Now
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {status === "error" && (
                  <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md border border-red-200">
                    {message}
                  </div>
                )}
                <Input
                  id="email"
                  type="email"
                  label="Email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button type="submit" className="w-full" isLoading={status === "loading"}>
                  Send recovery link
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
