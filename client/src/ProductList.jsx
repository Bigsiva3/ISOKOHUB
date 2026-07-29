import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./supabase";

function ProductList() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.log(error);
    } else {
      setProducts(data || []);
    }
  }

  const categories = [
    "All",
    "Telephone",
    "Computer",
    "Imodoka",
    "Moto",
    "Inzu",
    "Ibikoresho byo mu rugo",
    "Imyenda",
    "Ibindi",
  ];

  let filteredProducts = products.filter((product) => {
    const matchSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchSearch && matchCategory;
  });

  if (sortBy === "low") {
    filteredProducts.sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
  }

  if (sortBy === "high") {
    filteredProducts.sort(
      (a, b) => Number(b.price) - Number(a.price)
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">

      <h1 className="text-4xl font-bold text-center mb-8">
        🛍️ Ibicuruzwa Byose
      </h1>

      <div className="grid md:grid-cols-3 gap-4 mb-6">

        <input
          type="text"
          placeholder="🔍 Shaka igicuruzwa..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg p-3"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border rounded-lg p-3"
        >
          {categories.map((cat) => (
            <option key={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border rounded-lg p-3"
        >
          <option value="newest">
            Newest
          </option>

          <option value="low">
            Price: Low → High
          </option>

          <option value="high">
            Price: High → Low
          </option>

        </select>

      </div>

      <p className="mb-6 text-gray-600">
        Habonetse ibicuruzwa:
        <strong> {filteredProducts.length}</strong>
      </p>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold">
            Nta gicuruzwa kibonetse.
          </h2>
        </div>
      ) : (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {filteredProducts.map((product) => (

            <div
              key={product.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition"
            >

              <img
                src={
                  product.image_url ||
                  "https://via.placeholder.com/400x300?text=No+Image"
                }
                alt={product.name}
                className="w-full h-60 object-cover"
              />

              <div className="p-4">

                <span className="text-blue-600 text-sm font-semibold">
                  {product.category}
                </span>

                <h2 className="text-xl font-bold mt-2">
                  {product.name}
                </h2>

                <p className="text-green-600 text-2xl font-bold mt-2">
                  {Number(product.price).toLocaleString()} RWF
                </p>

                <p className="text-gray-600 mt-3 line-clamp-2">
                  {product.description}
                </p>

                <Link to={`/product/${product.id}`}>

                  <button className="mt-5 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">

                    👁 Reba byinshi

                  </button>

                </Link>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default ProductList;
