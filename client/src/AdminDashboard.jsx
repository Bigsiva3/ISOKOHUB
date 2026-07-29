import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

function AdminDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    setOrders(data || []);
  }

  async function updateStatus(id, status) {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) {
      alert(error.message);
    } else {
      fetchOrders();
    }
  }

  const totalOrders = orders.length;

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total),
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  return (
    <div className="max-w-7xl mx-auto p-8">

      <h1 className="text-4xl font-bold mb-8">
        📊 Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        <div className="bg-blue-600 text-white rounded-xl p-6">
          <h2 className="text-lg">Total Orders</h2>
          <p className="text-4xl font-bold">
            {totalOrders}
          </p>
        </div>

        <div className="bg-green-600 text-white rounded-xl p-6">
          <h2 className="text-lg">Revenue</h2>
          <p className="text-4xl font-bold">
            {totalRevenue} RWF
          </p>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl p-6">
          <h2 className="text-lg">Pending</h2>
          <p className="text-4xl font-bold">
            {pendingOrders}
          </p>
        </div>

      </div>

      <div className="overflow-x-auto">

        <table className="w-full border border-gray-300">

          <thead className="bg-gray-100">

            <tr>

              <th className="border p-3">
                Customer
              </th>

              <th className="border p-3">
                Phone
              </th>

              <th className="border p-3">
                Address
              </th>

              <th className="border p-3">
                Total
              </th>

              <th className="border p-3">
                Date
              </th>

              <th className="border p-3">
                Status
              </th>

              <th className="border p-3">
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {orders.map((order) => (

              <tr key={order.id}>

                <td className="border p-3">
                  {order.customer_name}
                </td>

                <td className="border p-3">
                  {order.phone}
                </td>

                <td className="border p-3">
                  {order.address}
                </td>

                <td className="border p-3">
                  {order.total} RWF
                </td>

                <td className="border p-3">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>

                <td className="border p-3">

                  <select
                    value={order.status}
                    onChange={(e) =>
                      updateStatus(order.id, e.target.value)
                    }
                    className="border rounded p-2"
                  >
                    <option value="Pending">
                      Pending
                    </option>

                    <option value="Confirmed">
                      Confirmed
                    </option>

                    <option value="Shipped">
                      Shipped
                    </option>

                    <option value="Delivered">
                      Delivered
                    </option>

                  </select>

                </td>

                <td className="border p-3">

                  <Link
                    to={`/admin/order/${order.id}`}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    👁 View
                  </Link>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default AdminDashboard;