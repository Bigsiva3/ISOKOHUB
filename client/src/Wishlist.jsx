import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  async function fetchWishlist() {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("wishlist")
      .select(`
        id,
        product_id,
        products (
          id,
          name,
          price,
          image_url,
          description,
          category
        )
      `)
      .eq("user_id", user.id);

    if (error) {
      console.log(error);
    } else {
      setWishlist(data || []);
    }

    setLoading(false);
  }

  async function removeWishlist(id) {
    const { error } = await supabase
      .from("wishlist")
      .delete()
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchWishlist();
  }  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-8">
        <h2 className="text-3xl font-bold">
          Loading...
        </h2>
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div className="max-w-6xl mx-auto p-8">

        <h1 className="text-4xl font-bold mb-8">
          ❤️ My Wishlist
        </h1>

        <div className="bg-white shadow rounded-xl p-8 text-center">

          <h2 className="text-2xl font-bold">
            Wishlist yawe iracyari ubusa
          </h2>

          <p className="text-gray-500 mt-3">
            Ongeramo ibicuruzwa ukunda.
          </p>

          <Link to="/products">
            <button className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
              Reba Ibicuruzwa
            </button>
          </Link>

        </div>

      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">

      <h1 className="text-4xl font-bold mb-8">
        ❤️ My Wishlist
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">

        {wishlist.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-lg overflow-hidden"
          >

            <img
              src={item.products.image_url}
              alt={item.products.name}
              className="w-full h-60 object-cover"
            />

            <div className="p-4">

              <span className="text-blue-600 text-sm font-bold">
                {item.products.category}
              </span>

              <h2 className="text-xl font-bold mt-2">
                {item.products.name}
              </h2>

              <p className="text-green-600 text-2xl font-bold">
                {item.products.price} RWF
              </p>

              <p className="text-gray-600 mt-3 line-clamp-2">
                {item.products.description}
              </p>              <div className="flex gap-3 mt-5">

                <Link
                  to={`/product/${item.products.id}`}
                  className="flex-1"
                >
                  <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                    👁 Reba
                  </button>
                </Link>

                <button
                  onClick={() => removeWishlist(item.id)}
                  className="bg-red-600 text-white px-4 rounded-lg hover:bg-red-700"
                >
                  ❌
                </button>

              </div>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Wishlist;