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
      // PayPack Payment
      const paymentResponse = await fetch(
        "http://localhost:5000/paypack/cashin",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: total,
            number: phone,
          }),
        }
      );

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        alert(paymentData.error || "Payment Failed");
        setLoading(false);
        return;
      }

      alert("📲 Reba telefoni yawe wemere kwishyura.");

      // Logged User
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert("Banza winjire muri account.");
        setLoading(false);
        return;
      }

      // Save Order
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert([
          {
            user_id: user.id,
            customer_name: customerName,
            phone,
            address,
            total,
            status: "Pending",
            payment_status: "Pending",
            payment_method: "PayPack",
            payment_ref: paymentData.payment.ref,
          },
        ])
        .select()
        .single();

      if (orderError) {
        alert(orderError.message);
        setLoading(false);
        return;
      }

      // Save Order Items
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

      alert(
        "✅ Order yawe yoherejwe. Tegereza kwemeza payment kuri Mobile Money."
      );

      navigate("/");
    } catch (err) {
      console.error(err);
      alert("Habaye ikibazo kuri server.");
    }

    setLoading(false);
  };

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <h1>🛍️ Checkout</h1>

      <form onSubmit={handleCheckout}>
        <input
          type="text"
          placeholder="Amazina yawe"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
          }}
        />

        <input
          type="text"
          placeholder="Telefone (07XXXXXXXX)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
          }}
        />

        <textarea
          placeholder="Aderesi"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          rows={4}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "20px",
          }}
        />

        <div
          style={{
            background: "#f4f4f4",
            padding: "20px",
            borderRadius: "10px",
            marginBottom: "20px",
          }}
        >
          <h2>Total: {total} RWF</h2>

          {cartItems.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "10px",
              }}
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
          style={{
            width: "100%",
            background: "green",
            color: "white",
            padding: "15px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "18px",
          }}
        >
          {loading ? "Processing..." : "💳 Pay with Mobile Money"}
        </button>
      </form>
    </div>
  );
}

export default Checkout;