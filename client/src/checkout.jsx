import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "./context/CartContext";
import { supabase } from "./supabase";

function Checkout() {
  const { cartItems, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  // Calculate total with quantity
  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert("Cart yawe irimo ubusa.");
      return;
    }

    setLoading(true);

    try {
      // Get logged in user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("Banza winjire muri account.");
        setLoading(false);
        return;
      }

      // Create order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert([
          {
            user_id: user.id,
            customer_name: customerName,
            phone: phone,
            address: address,
            total: total,
            status: "Pending",
          },
        ])
        .select()
        .single();

      if (orderError) {
        alert(orderError.message);
        setLoading(false);
        return;
      }

      // Create order items
      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        product_name: item.name,
        price: Number(item.price),
        quantity: item.quantity || 1,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        alert(itemsError.message);
        setLoading(false);
        return;
      }

      clearCart();

      alert("✅ Order yawe yakiriwe neza!");

      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Habaye ikibazo.");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8">
        🛍️ Checkout
      </h1>

      <form onSubmit={handleCheckout}>
        <input
          type="text"
          placeholder="Amazina yawe"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="w-full border rounded p-3 mb-4"
          required
        />

        <input
          type="text"
          placeholder="Telefone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full border rounded p-3 mb-4"
          required
        />

        <textarea
          placeholder="Aderesi"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full border rounded p-3 mb-4"
          rows="4"
          required
        />

        <div className="bg-gray-100 rounded p-5 mb-5">
          <h2 className="text-2xl font-bold">
            Total: {total} RWF
          </h2>

          <p className="text-gray-600 mt-2">
            Ibicuruzwa: {cartItems.length}
          </p>

          <hr className="my-4" />

          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex justify-between py-2"
            >
              <span>
                {item.name} × {item.quantity || 1}
              </span>

              <span>
                {Number(item.price) * (item.quantity || 1)} RWF
              </span>
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700"
        >
          {loading ? "Processing..." : "✅ Confirm Order"}
        </button>
      </form>
    </div>
  );
}

export default Checkout;