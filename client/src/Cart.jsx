import { Link } from "react-router-dom";
import { useCart } from "./context/CartContext";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  const total = cartItems.reduce(
    (sum, item) =>
      sum + Number(item.price) * (item.quantity || 1),
    0
  );

  if (cartItems.length === 0) {
    return (
      <div className="max-w-5xl mx-auto p-8">
        <h1 className="text-4xl font-bold mb-8">
          🛒 Shopping Cart
        </h1>

        <div className="bg-white shadow-lg rounded-xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">
            Cart yawe iracyari ubusa
          </h2>

          <p className="text-gray-500 mb-6">
            Ongeramo ibicuruzwa ushaka kugura.
          </p>

          <Link
            to="/products"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            🛍 Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">

      <h1 className="text-4xl font-bold mb-8">
        🛒 Shopping Cart
      </h1>

      {cartItems.map((item) => (

        <div
          key={item.id}
          className="flex flex-col md:flex-row justify-between items-center bg-white shadow rounded-xl p-5 mb-5"
        >

          <div className="flex items-center gap-5">

            <img
              src={item.image_url}
              alt={item.name}
              className="w-28 h-28 object-cover rounded-lg"
            />

            <div>

              <h2 className="text-xl font-bold">
                {item.name}
              </h2>

              <p className="text-green-600 font-bold">
                {item.price} RWF
              </p>

              <p className="text-gray-500">
                Subtotal:
                {" "}
                {Number(item.price) * (item.quantity || 1)}
                {" "}
                RWF
              </p>

            </div>

          </div>

          <div className="flex items-center gap-3 mt-4 md:mt-0">

            <button
              onClick={() => decreaseQuantity(item.id)}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              −
            </button>

            <span className="text-xl font-bold w-10 text-center">
              {item.quantity}
            </span>

            <button
              onClick={() => increaseQuantity(item.id)}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              +
            </button>

            <button
              onClick={() => removeFromCart(item.id)}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              🗑 Remove
            </button>

          </div>

        </div>

      ))}

      <div className="bg-white shadow-xl rounded-xl p-6 mt-8">

        <h2 className="text-3xl font-bold text-green-700">
          Total: {total} RWF
        </h2>

        <Link to="/checkout">

          <button className="mt-5 w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700">

            🛍 Proceed to Checkout

          </button>

        </Link>

      </div>

    </div>
  );
}

export default Cart;