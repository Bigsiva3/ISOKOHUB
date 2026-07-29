import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "./supabase";

function AdminProtectedRoute({ children, session }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (session) {
      checkAdmin();
    } else {
      setLoading(false);
    }
  }, [session]);

  async function checkAdmin() {
    console.log("Session User ID:", session.user.id);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();

    console.log("PROFILE:", data);
    console.log("ERROR:", error);

    if (error) {
      setLoading(false);
      return;
    }

    if (data?.role === "admin") {
      setIsAdmin(true);
    }

    setLoading(false);
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>Loading...</h2>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h1>⛔ Access Denied</h1>

        <p>You are not authorized to access this page.</p>
      </div>
    );
  }

  return children;
}

export default AdminProtectedRoute;