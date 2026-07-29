import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabase";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchOrder();
  }, []);

  async function fetchOrder() {
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .single();

    if (orderError) {
      console.log(orderError);
      return;
    }

    setOrder(orderData);

    const { data: itemData, error: itemError } = await supabase
      .from("order_items")
      .select("*")
      .eq("order_id", id);

    if (itemError) {
      console.log(itemError);
      return;
    }

    setItems(itemData || []);
  }

  function printInvoice() {
    window.print();
  }

  if (!order) {
    return (
      <div className="p-10">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">

      <div className="flex justify-between items-center mb-8">

        <Link
          to="/admin"
          className="bg-gray-600 text-white px-5 py-2 rounded hover:bg-gray-700"
        >
          ⬅ Back
        </Link>

        <button
          onClick={printInvoice}
          className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700"
        >
          🖨 Print Invoice
        </button>

      </div>

      <div className="bg-white shadow rounded-xl p-8">

        <h1 className="text-4xl font-bold mb-6">
          📦 Order #{order.id}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">

          <div>

            <p>
              <strong>Customer:</strong>
              <br />
              {order.customer_name}
            </p>

            <p className="mt-3">
              <strong>Phone:</strong>
              <br />
              {order.phone}
            </p>

            <p className="mt-3">
              <strong>Address:</strong>
              <br />
              {order.address}
            </p>

          </div>

          <div>

            <p>
              <strong>Status:</strong>
              <br />
              {order.status}
            </p>

            <p className="mt-3">
              <strong>Date:</strong>
              <br />
              {new Date(order.created_at).toLocaleString()}
            </p>

            <p className="mt-3">
              <strong>Total:</strong>
              <br />
              {order.total} RWF
            </p>

          </div>

        </div>

        <h2 className="text-2xl font-bold mb-4">
          Products
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full border border-gray-300">

            <thead className="bg-gray-100">

              <tr>

                <th className="border p-3">#</th>

                <th className="border p-3">
                  Product
                </th>

                <th className="border p-3">
                  Quantity
                </th>

                <th className="border p-3">
                  Price
                </th>

                <th className="border p-3">
                  Subtotal
                </th>

              </tr>

            </thead>

            <tbody>

              {items.map((item, index) => (

                <tr key={item.id}>

                  <td className="border p-3">
                    {index + 1}
                  </td>

                  <td className="border p-3">
                    {item.product_name}
                  </td>

                  <td className="border p-3">
                    {item.quantity}
                  </td>

                  <td className="border p-3">
                    {item.price} RWF
                  </td>

                  <td className="border p-3">
                    {item.price * item.quantity} RWF
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

        <div className="text-right mt-8">

          <h2 className="text-3xl font-bold text-green-700">
            Total: {order.total} RWF
          </h2>

        </div>

      </div>

    </div>
  );
}

export default OrderDetails;